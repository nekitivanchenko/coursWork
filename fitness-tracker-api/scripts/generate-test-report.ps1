param(
    [switch]$AggregateOnly,
    [switch]$RunAll,
    [switch]$WithVisual,
    [switch]$WithLoad
)

$ErrorActionPreference = "Stop"

if ($AggregateOnly -and $RunAll) {
    throw "Use either -AggregateOnly or -RunAll, not both."
}

$root = Split-Path -Parent $PSScriptRoot
$target = Join-Path $root "target"
$frontend = Join-Path $root "frontend"
$public = Join-Path $frontend "public"
$reportsOut = Join-Path $public "reports"

$surefireDir = Join-Path $target "surefire-reports"
$jacocoCsv = Join-Path $target "site\jacoco\jacoco.csv"
$jacocoHtml = Join-Path $target "site\jacoco"
$gatlingDir = Join-Path $target "gatling"
$jestResultsPath = Join-Path $frontend "coverage\jest-results.json"
$jestCoveragePath = Join-Path $frontend "coverage\coverage-summary.json"
$auditResultsPath = Join-Path $frontend "audit-results.json"
$playwrightJsonPath = Join-Path $frontend "test-results\results.json"
$playwrightLastRunPath = Join-Path $frontend "test-results\.last-run.json"
$playwrightHtml = Join-Path $frontend "playwright-report"
$knownGapsPath = Join-Path $PSScriptRoot "known-gaps.json"
$outPath = Join-Path $public "test-report.json"

function Write-Section([string]$Text) {
    Write-Host ""
    Write-Host "== $Text ==" -ForegroundColor Cyan
}

function Read-TextFile([string]$Path) {
    return [System.IO.File]::ReadAllText($Path, [System.Text.Encoding]::UTF8)
}

function Copy-Report([string]$Source, [string]$Destination) {
    if (-not (Test-Path $Source)) { return $false }
    if (Test-Path $Destination) { Remove-Item $Destination -Recurse -Force }
    $parent = Split-Path $Destination -Parent
    if (-not (Test-Path $parent)) { New-Item -ItemType Directory -Path $parent -Force | Out-Null }
    Copy-Item $Source $Destination -Recurse -Force
    return $true
}

$knownGaps = @()
if (Test-Path $knownGapsPath) {
    foreach ($gap in (Read-TextFile $knownGapsPath | ConvertFrom-Json)) {
        $knownGaps += $gap
    }
}

function Get-GapReason([string]$TestId) {
    $gap = $knownGaps | Where-Object { $TestId -like $_.match } | Select-Object -First 1
    if ($gap) { return [string]$gap.reason }
    return $null
}

function Apply-KnownGaps($Suites) {
    foreach ($suite in $Suites) {
        foreach ($test in $suite.tests) {
            if ($test.status -ne "failed") { continue }
            $reason = Get-GapReason ("{0}.{1}" -f $suite.name, $test.name)
            if ($reason) {
                $test.status = "knownGap"
                $test.reason = $reason
            }
        }
        $suite.status = if (@($suite.tests | Where-Object { $_.status -eq "failed" }).Count -gt 0) { "failed" } else { "passed" }
    }
}

function Get-JUnitSuites {
    $suites = @()
    if (-not (Test-Path $surefireDir)) { return $suites }

    foreach ($file in Get-ChildItem $surefireDir -Filter "TEST-*.xml") {
        [xml]$doc = Read-TextFile $file.FullName
        $suiteNode = $doc.testsuite
        if (-not $suiteNode) { continue }

        $className = [string]$suiteNode.name
        $simpleName = ($className -split "\.")[-1]

        $tests = @()
        foreach ($case in @($suiteNode.testcase)) {
            if (-not $case) { continue }
            $status = "passed"
            $message = ""
            $failure = $case.SelectSingleNode("failure")
            $error = $case.SelectSingleNode("error")
            $skipped = $case.SelectSingleNode("skipped")

            if ($failure) {
                $status = "failed"
                $message = [string]$failure.GetAttribute("message")
            } elseif ($error) {
                $status = "failed"
                $message = [string]$error.GetAttribute("message")
            } elseif ($skipped) {
                $status = "skipped"
            }

            if ($message.Length -gt 1500) { $message = $message.Substring(0, 1500) + "..." }

            $tests += [ordered]@{
                name       = [string]$case.name
                status     = $status
                durationMs = [int]([double]$case.time * 1000)
                message    = $message
            }
        }

        $suites += [ordered]@{
            name      = $simpleName
            className = $className
            status    = "passed"
            tests     = $tests
        }
    }

    Apply-KnownGaps $suites
    return $suites
}

function Get-JUnitTotals($Suites) {
    $tests = @($Suites | ForEach-Object { $_.tests })
    $duration = 0
    foreach ($test in $tests) { $duration += [int]$test["durationMs"] }
    return [ordered]@{
        tests      = $tests.Count
        passed     = @($tests | Where-Object { $_.status -eq "passed" }).Count
        failed     = @($tests | Where-Object { $_.status -eq "failed" }).Count
        knownGaps  = @($tests | Where-Object { $_.status -eq "knownGap" }).Count
        skipped    = @($tests | Where-Object { $_.status -eq "skipped" }).Count
        durationMs = $duration
    }
}

function Get-JavaCoverage {
    $files = @()
    if (-not (Test-Path $jacocoCsv)) { return $files }

    foreach ($row in Import-Csv $jacocoCsv) {
        $lineMissed = [int]$row.LINE_MISSED
        $lineCovered = [int]$row.LINE_COVERED
        $branchMissed = [int]$row.BRANCH_MISSED
        $branchCovered = [int]$row.BRANCH_COVERED
        $lineTotal = $lineMissed + $lineCovered
        $branchTotal = $branchMissed + $branchCovered

        $files += [ordered]@{
            package         = [string]$row.PACKAGE
            name            = [string]$row.CLASS
            linePct         = if ($lineTotal -gt 0) { [math]::Round($lineCovered * 100 / $lineTotal, 2) } else { 0 }
            linesCovered    = $lineCovered
            linesTotal      = $lineTotal
            branchPct       = if ($branchTotal -gt 0) { [math]::Round($branchCovered * 100 / $branchTotal, 2) } else { 0 }
            branchesCovered = $branchCovered
            branchesTotal   = $branchTotal
        }
    }

    return @($files | Sort-Object { $_.linePct })
}

function Get-CoverageTotals($Files) {
    $linesCovered = 0; $linesTotal = 0; $branchesCovered = 0; $branchesTotal = 0
    foreach ($file in $Files) {
        $linesCovered += [int]$file["linesCovered"]
        $linesTotal += [int]$file["linesTotal"]
        $branchesCovered += [int]$file["branchesCovered"]
        $branchesTotal += [int]$file["branchesTotal"]
    }
    return [ordered]@{
        linePct         = if ($linesTotal -gt 0) { [math]::Round($linesCovered * 100 / $linesTotal, 2) } else { 0 }
        linesCovered    = $linesCovered
        linesTotal      = $linesTotal
        branchPct       = if ($branchesTotal -gt 0) { [math]::Round($branchesCovered * 100 / $branchesTotal, 2) } else { 0 }
        branchesCovered = $branchesCovered
        branchesTotal   = $branchesTotal
    }
}

function Get-GatlingCell([string]$Row, [int]$Column) {
    $match = [regex]::Match($Row, ('class="value (?:total|ok|ko) col-{0}">([\d,\.]+)</td>' -f $Column))
    if ($match.Success) {
        return [int][double](($match.Groups[1].Value) -replace ",", "")
    }
    return 0
}

function Get-GatlingRuns {
    $runs = @()
    if (-not (Test-Path $gatlingDir)) { return $runs }

    $seen = @{}
    foreach ($dir in Get-ChildItem $gatlingDir -Directory | Sort-Object Name -Descending) {
        $index = Join-Path $dir.FullName "index.html"
        if (-not (Test-Path $index)) { continue }

        $simulationKey = ($dir.Name -split "-")[0]
        if ($seen.ContainsKey($simulationKey)) { continue }
        $seen[$simulationKey] = $true

        $html = Read-TextFile $index
        $rootMatch = [regex]::Match($html, '(?s)<tr id="ROOT"[^>]*>(.*?)</tr>')
        if (-not $rootMatch.Success) { continue }
        $row = $rootMatch.Groups[1].Value

        $assertions = @()
        $assertSection = [regex]::Match($html, '(?s)<table id="container_assertions".*?</table>')
        if ($assertSection.Success) {
            foreach ($match in [regex]::Matches($assertSection.Value, '(?s)<tr>\s*<td class="error-col-1 (ok|ko) total">\s*(.*?)\s*<span')) {
                $assertions += [ordered]@{
                    name = (($match.Groups[2].Value -replace "<[^>]+>", "").Trim())
                    ok   = ($match.Groups[1].Value -eq "ok")
                }
            }
        }

        $meta = $null
        $metaPath = Join-Path $dir.FullName "load-meta.json"
        if (Test-Path $metaPath) {
            $meta = Read-TextFile $metaPath | ConvertFrom-Json
        }

        $runs += [ordered]@{
            simulation  = if ($meta) { [string]$meta.simulation } else { ($dir.Name -replace "-\d+$", "") }
            stress      = if ($meta) { [bool]$meta.stress } else { $dir.Name -like "*stress*" }
            users       = if ($meta) { [int]$meta.users } else { $null }
            rampSeconds = if ($meta) { [int]$meta.rampSeconds } else { $null }
            requests    = Get-GatlingCell $row 2
            ok          = Get-GatlingCell $row 3
            ko          = Get-GatlingCell $row 4
            meanMs      = Get-GatlingCell $row 13
            p95Ms       = Get-GatlingCell $row 10
            maxMs       = Get-GatlingCell $row 12
            assertions  = $assertions
            reportUrl   = "reports/gatling/$simulationKey/index.html"
        }

        Copy-Report $dir.FullName (Join-Path $reportsOut "gatling\$simulationKey") | Out-Null
    }

    return $runs
}

function Get-JestSuites([string]$Path) {
    $suites = @()
    if (-not (Test-Path $Path)) { return $suites }

    $json = Read-TextFile $Path | ConvertFrom-Json
    foreach ($suite in @($json.testResults)) {
        if (-not $suite) { continue }
        $name = Split-Path -Leaf ([string]$suite.name)
        $tests = @()
        foreach ($assertion in @($suite.assertionResults)) {
            if (-not $assertion) { continue }
            $status = switch ([string]$assertion.status) {
                "passed" { "passed" }
                "failed" { "failed" }
                default { "skipped" }
            }
            $message = ""
            if ($assertion.failureMessages) {
                $message = (@($assertion.failureMessages) -join "`n")
                if ($message.Length -gt 1500) { $message = $message.Substring(0, 1500) + "..." }
            }
            $tests += [ordered]@{
                name       = [string]$assertion.title
                status     = $status
                durationMs = if ($null -ne $assertion.duration) { [int]$assertion.duration } else { 0 }
                message    = $message
            }
        }
        $suites += [ordered]@{
            name   = $name
            status = if (@($tests | Where-Object { $_.status -eq "failed" }).Count -gt 0) { "failed" } else { "passed" }
            tests  = $tests
        }
    }

    Apply-KnownGaps $suites
    return $suites
}

function Get-FrontendCoverage {
    if (-not (Test-Path $jestCoveragePath)) { return $null }
    $json = Read-TextFile $jestCoveragePath | ConvertFrom-Json
    return [ordered]@{
        linePct      = [double]$json.total.lines.pct
        linesCovered = [int]$json.total.lines.covered
        linesTotal   = [int]$json.total.lines.total
        branchPct    = if ($json.total.branches) { [double]$json.total.branches.pct } else { 0 }
    }
}

function Get-PlaywrightSpecs {
    $specs = @()
    if (Test-Path $playwrightJsonPath) {
        $json = Read-TextFile $playwrightJsonPath | ConvertFrom-Json
        $queue = @($json.suites)
        while ($queue.Count -gt 0) {
            $suite = $queue[0]
            $queue = @($queue | Select-Object -Skip 1)
            foreach ($spec in @($suite.specs)) {
                if (-not $spec) { continue }
                foreach ($test in @($spec.tests)) {
                    if (-not $test) { continue }
                    $lastResult = @($test.results) | Select-Object -Last 1
                    $specs += [ordered]@{
                        title   = [string]$spec.title
                        project = [string]$test.projectName
                        status  = if ($lastResult) { [string]$lastResult.status } else { "unknown" }
                    }
                }
            }
            foreach ($child in @($suite.suites)) {
                if ($child) { $queue += $child }
            }
        }
        return $specs
    }

    if (Test-Path $playwrightLastRunPath) {
        $last = Read-TextFile $playwrightLastRunPath | ConvertFrom-Json
        $failed = @($last.failedTests).Count
        $specs += [ordered]@{
            title   = "Last run: $($last.status) ($failed failed)"
            project = "playwright"
            status  = if ($failed -gt 0) { "failed" } else { "passed" }
        }
    }
    return $specs
}

if ($RunAll) {
    Write-Section "Running backend tests (JUnit + JaCoCo)"
    & (Join-Path $root "mvnw.cmd") test "-Dskip.installnodenpm=true" "-Dskip.npm=true" "-Dtest=!FithessTrackerApiApplicationTests"
    & (Join-Path $root "mvnw.cmd") jacoco:report "-Dskip.installnodenpm=true" "-Dskip.npm=true"

    Write-Section "Running frontend unit tests (Jest + coverage)"
    Push-Location $frontend
    try {
        & npx jest --coverage --coverageReporters=json-summary --coverageReporters=text --coverageReporters=json --coverageReporters=lcov --coverageReporters=clover --json --outputFile=coverage/jest-results.json
        & npx jest --config jest.audit.config.cjs --json --outputFile=audit-results.json
        if ($WithVisual) {
            & npx playwright test
        }
    } finally {
        Pop-Location
    }

    if ($WithLoad) {
        Write-Section "Running Gatling load tests"
        & powershell -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot "run-load-tests.ps1")
    }
}

Write-Section "Aggregating reports"

$backendSuites = Get-JUnitSuites
$backendUnit = @($backendSuites | Where-Object { $_.name -notlike "*IntegrationTest" })
$backendIntegration = @($backendSuites | Where-Object { $_.name -like "*IntegrationTest" })

$javaCoverage = Get-JavaCoverage
$javaCoverageTotals = Get-CoverageTotals $javaCoverage
Copy-Report $jacocoHtml (Join-Path $reportsOut "jacoco") | Out-Null

$loadRuns = @(Get-GatlingRuns)

$jestSuites = Get-JestSuites $jestResultsPath
$auditSuites = Get-JestSuites $auditResultsPath
$frontendCoverage = Get-FrontendCoverage
$visualSpecs = @(Get-PlaywrightSpecs)
Copy-Report $playwrightHtml (Join-Path $reportsOut "playwright") | Out-Null

$unitTotals = Get-JUnitTotals $backendUnit
$integrationTotals = Get-JUnitTotals $backendIntegration
$jestTotals = Get-JUnitTotals $jestSuites
$auditTotals = Get-JUnitTotals $auditSuites
$visualTotals = [ordered]@{
    tests     = $visualSpecs.Count
    passed    = @($visualSpecs | Where-Object { $_.status -eq "passed" }).Count
    failed    = @($visualSpecs | Where-Object { $_.status -eq "failed" }).Count
    knownGaps = 0
    skipped   = @($visualSpecs | Where-Object { $_.status -eq "skipped" }).Count
}

$allTotals = @($unitTotals, $integrationTotals, $jestTotals, $auditTotals, $visualTotals)
$totalTests = 0; $totalPassed = 0; $totalFailed = 0; $totalKnownGaps = 0; $totalSkipped = 0
foreach ($entry in $allTotals) {
    $totalTests += [int]$entry["tests"]
    $totalPassed += [int]$entry["passed"]
    $totalFailed += [int]$entry["failed"]
    $totalKnownGaps += [int]$entry["knownGaps"]
    $totalSkipped += [int]$entry["skipped"]
}
$summary = [ordered]@{
    total               = $totalTests
    passed              = $totalPassed
    failed              = $totalFailed
    knownGaps           = $totalKnownGaps
    skipped             = $totalSkipped
    backendCoveragePct  = $javaCoverageTotals.linePct
    frontendCoveragePct = if ($frontendCoverage) { $frontendCoverage.linePct } else { 0 }
}

$primaryLoad = @($loadRuns | Where-Object { -not $_.stress }) | Select-Object -First 1
if (-not $primaryLoad) { $primaryLoad = $loadRuns | Select-Object -First 1 }
$summary.loadP95Ms = if ($primaryLoad) { $primaryLoad.p95Ms } else { $null }
$summary.loadStatus = if (-not $primaryLoad) {
    "none"
} elseif (@($primaryLoad.assertions | Where-Object { -not $_.ok }).Count -gt 0) {
    "violated"
} else {
    "ok"
}

$knownGapEntries = @()
foreach ($suites in @($backendSuites, $jestSuites, $auditSuites)) {
    foreach ($suite in $suites) {
        foreach ($test in $suite.tests) {
            if ($test.status -eq "knownGap") {
                $knownGapEntries += [ordered]@{
                    test   = "{0}.{1}" -f $suite.name, $test.name
                    reason = [string]$test.reason
                }
            }
        }
    }
}

$tabs = @(
    [ordered]@{ id = "overview"; kind = "overview"; labelKey = "tab_overview"; totals = $summary; reportUrl = $null },
    [ordered]@{ id = "backend-unit"; kind = "junit"; labelKey = "tab_backend_unit"; totals = $unitTotals; reportUrl = $null; suites = $backendUnit },
    [ordered]@{ id = "backend-integration"; kind = "junit"; labelKey = "tab_backend_integration"; totals = $integrationTotals; reportUrl = $null; suites = $backendIntegration },
    [ordered]@{ id = "backend-coverage"; kind = "coverage"; labelKey = "tab_backend_coverage"; totals = $javaCoverageTotals; reportUrl = "reports/jacoco/index.html"; files = $javaCoverage },
    [ordered]@{ id = "load"; kind = "load"; labelKey = "tab_load"; totals = [ordered]@{ tests = $loadRuns.Count }; reportUrl = $null; runs = $loadRuns },
    [ordered]@{ id = "frontend-unit"; kind = "jest"; labelKey = "tab_frontend_unit"; totals = $jestTotals; reportUrl = $null; suites = $jestSuites },
    [ordered]@{ id = "frontend-audit"; kind = "jest"; labelKey = "tab_frontend_audit"; totals = $auditTotals; reportUrl = $null; suites = $auditSuites },
    [ordered]@{ id = "visual"; kind = "visual"; labelKey = "tab_visual"; totals = $visualTotals; reportUrl = if (Test-Path (Join-Path $reportsOut "playwright")) { "reports/playwright/index.html" } else { $null }; specs = $visualSpecs }
)

$report = [ordered]@{
    version     = 1
    generatedAt = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ssK")
    summary     = $summary
    knownGaps   = $knownGapEntries
    tabs        = $tabs
}

$json = $report | ConvertTo-Json -Depth 30
[System.IO.File]::WriteAllText($outPath, $json, (New-Object System.Text.UTF8Encoding($false)))

Write-Section "Done"
Write-Host ("Report: {0}" -f $outPath) -ForegroundColor Green
Write-Host ("Tests: {0} total, {1} passed, {2} failed, {3} known gaps, {4} skipped" -f $summary.total, $summary.passed, $summary.failed, $summary.knownGaps, $summary.skipped)
Write-Host ("Coverage: backend {0}% lines, frontend {1}% lines" -f $summary.backendCoveragePct, $summary.frontendCoveragePct)
Write-Host ("Load: p95 {0} ms, status {1}" -f $summary.loadP95Ms, $summary.loadStatus)

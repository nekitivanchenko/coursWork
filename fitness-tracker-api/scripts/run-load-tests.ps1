param(
    [int]$Users = 0,
    [int]$RampSeconds = 0,
    [int]$Port = 8088,
    [switch]$Stress
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$maven = Join-Path $root "mvnw.cmd"
$appLog = Join-Path $env:TEMP "fitness-loadtest-app.log"
$appErrLog = Join-Path $env:TEMP "fitness-loadtest-app.err.log"

if ($Stress) {
    $simulation = "ru.spring.tracking.application.fithesstrackerapi.loadTest.FitnessTrackerStressSimulation"
    if ($Users -le 0) { $Users = 3000 }
    if ($RampSeconds -le 0) { $RampSeconds = 5 }
} else {
    $simulation = "ru.spring.tracking.application.fithesstrackerapi.loadTest.FitnessTrackerLoadSimulation"
    if ($Users -le 0) { $Users = 20 }
    if ($RampSeconds -le 0) { $RampSeconds = 10 }
}

function Stop-Api {
    Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue |
        Select-Object -ExpandProperty OwningProcess -Unique |
        ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue }
}

Stop-Api

Write-Host "Starting API with the 'loadtest' profile (H2) on port $Port..."
$app = Start-Process -FilePath $maven `
    -ArgumentList @(
        "spring-boot:run",
        "-Dspring-boot.run.profiles=loadtest",
        "-Dspring-boot.run.useTestClasspath=true",
        "-Dspring-boot.run.jvmArguments=-Dserver.port=$Port",
        "-Dskip.installnodenpm=true",
        "-Dskip.npm=true"
    ) `
    -WorkingDirectory $root -PassThru -WindowStyle Hidden `
    -RedirectStandardOutput $appLog -RedirectStandardError $appErrLog

$exitCode = 1
try {
    $deadline = (Get-Date).AddMinutes(3)
    $ready = $false
    while ((Get-Date) -lt $deadline) {
        Start-Sleep -Seconds 2
        try {
            Invoke-WebRequest -Uri "http://localhost:$Port/api/v1/users" -UseBasicParsing -TimeoutSec 2 | Out-Null
            $ready = $true
            break
        } catch {
            if ($_.Exception.Response) { $ready = $true; break }
        }
        if ($app.HasExited) { break }
    }
    if (-not $ready) {
        Write-Host "API did not start. Log: $appLog"
        Get-Content $appLog -Tail 60 -ErrorAction SilentlyContinue
        Get-Content $appErrLog -Tail 60 -ErrorAction SilentlyContinue
        exit 1
    }

    Write-Host "API is up. Running Gatling ($Users users, ramp ${RampSeconds}s, stress=$Stress)..."
    $env:LOAD_USERS = "$Users"
    $env:LOAD_RAMP_SECONDS = "$RampSeconds"
    $env:LOAD_BASE_URL = "http://localhost:$Port"

    & $maven gatling:test "-Dskip.installnodenpm=true" "-Dskip.npm=true" `
        "-Dgatling.simulationClass=$simulation"
    $exitCode = $LASTEXITCODE

    $simName = ($simulation -split "\.")[-1]
    $reportDir = Get-ChildItem (Join-Path $root "target\gatling") -Directory -ErrorAction SilentlyContinue |
        Where-Object { $_.Name -like "$($simName.ToLower())-*" } |
        Sort-Object Name -Descending | Select-Object -First 1
    if ($reportDir) {
        $meta = [ordered]@{
            simulation  = $simName
            users       = $Users
            rampSeconds = $RampSeconds
            stress      = [bool]$Stress
            baseUrl     = "http://localhost:$Port"
            finishedAt  = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ssK")
        } | ConvertTo-Json
        [System.IO.File]::WriteAllText((Join-Path $reportDir.FullName "load-meta.json"), $meta, (New-Object System.Text.UTF8Encoding($false)))
    }
}
finally {
    Write-Host "Stopping API..."
    Stop-Api
}

Write-Host "Gatling report: $root\target\gatling"
exit $exitCode

import { useEffect, useMemo, useState } from 'react'
import { useI18n } from '@/i18n/I18nProvider'
import type { TranslationKey } from '@/i18n/translations'
import { PageHeader } from '@/components/ui/PageHeader'
import { Badge } from '@/components/ui/Badge'
import { cn } from '@/utils/cn'
import styles from './TestReportsPage.module.scss'

type TestStatus = 'passed' | 'failed' | 'knownGap' | 'skipped'
type Filter = 'all' | 'failed' | 'gaps' | 'passed'
type Tone = 'volt' | 'amber' | 'danger' | 'neutral'

interface ReportTest {
  name: string
  status: TestStatus
  durationMs?: number
  message?: string
  reason?: string
}

interface ReportSuite {
  name: string
  status: string
  tests: ReportTest[]
}

interface CoverageFile {
  package?: string
  name: string
  linePct: number
  linesCovered: number
  linesTotal: number
  branchPct: number
  branchesCovered: number
  branchesTotal: number
}

interface LoadAssertion {
  name: string
  ok: boolean
}

interface LoadRun {
  simulation: string
  stress: boolean
  users?: number | null
  rampSeconds?: number | null
  requests: number
  ok: number
  ko: number
  meanMs: number
  p95Ms: number
  maxMs: number
  assertions: LoadAssertion[]
  reportUrl?: string
}

interface VisualSpec {
  title: string
  project: string
  status: string
}

interface TabTotals {
  tests?: number
  passed?: number
  failed?: number
  knownGaps?: number
  skipped?: number
  durationMs?: number
  linePct?: number
  linesCovered?: number
  linesTotal?: number
  branchPct?: number
}

interface Summary {
  total: number
  passed: number
  failed: number
  knownGaps: number
  skipped: number
  backendCoveragePct: number
  frontendCoveragePct: number
  loadP95Ms: number | null
  loadStatus: 'ok' | 'violated' | 'none'
}

interface KnownGap {
  test: string
  reason: string
}

interface ReportTab {
  id: string
  kind: 'overview' | 'junit' | 'jest' | 'coverage' | 'load' | 'visual'
  labelKey: string
  totals: TabTotals
  reportUrl?: string | null
  suites?: ReportSuite[]
  files?: CoverageFile[]
  runs?: LoadRun[]
  specs?: VisualSpec[]
}

interface TestReport {
  version: number
  generatedAt: string
  summary: Summary
  knownGaps: KnownGap[]
  tabs: ReportTab[]
}

const STATUS_TONE: Record<TestStatus, Tone> = {
  passed: 'volt',
  failed: 'danger',
  knownGap: 'amber',
  skipped: 'neutral',
}

const STATUS_KEY: Record<TestStatus, TranslationKey> = {
  passed: 'tests_status_passed',
  failed: 'tests_status_failed',
  knownGap: 'tests_status_known_gap',
  skipped: 'tests_status_skipped',
}

const EMPTY_HINT: Record<string, string> = {
  'backend-unit': '.\\mvnw.cmd test',
  'backend-integration': '.\\mvnw.cmd test',
  'backend-coverage': '.\\mvnw.cmd test jacoco:report',
  load: 'scripts/run-load-tests.ps1',
  'frontend-unit': 'npm test -- --coverage --json --outputFile=coverage/jest-results.json',
  'frontend-audit': 'npm run test:audit -- --json --outputFile=audit-results.json',
  visual: 'npm run test:visual',
}

function coverageTone(pct: number): Tone {
  if (pct >= 80) return 'volt'
  if (pct >= 60) return 'amber'
  return 'danger'
}

function tabCount(tab: ReportTab): number {
  if (tab.kind === 'coverage') return tab.files?.length ?? 0
  if (tab.kind === 'load') return tab.runs?.length ?? 0
  if (tab.kind === 'visual') return tab.specs?.length ?? 0
  if (tab.kind === 'overview') return 0
  return tab.totals.tests ?? 0
}

export function TestReportsPage() {
  const { t } = useI18n()
  const [report, setReport] = useState<TestReport | null>(null)
  const [activeTab, setActiveTab] = useState('overview')
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}test-report.json`)
        if (!response.ok) throw new Error('test report data unavailable')
        const data = (await response.json()) as TestReport
        if (cancelled) return
        setReport(data)
      } catch {
        if (!cancelled) setError(t('tests_load_error'))
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()

    return () => {
      cancelled = true
    }
  }, [t])

  const currentTab = useMemo(
    () => report?.tabs.find((tab) => tab.id === activeTab) ?? report?.tabs[0],
    [report, activeTab],
  )

  const selectTab = (id: string) => {
    setActiveTab(id)
    setFilter('all')
    setQuery('')
  }

  if (loading) return <p className={styles.state}>{t('tests_loading')}</p>
  if (error) return <p className={styles.state}>{error}</p>
  if (!report || !currentTab) return <p className={styles.state}>{t('tests_no_data')}</p>

  return (
    <div className={styles.page}>
      <PageHeader
        eyebrow={t('tests_eyebrow')}
        title={t('tests_title')}
        subtitle={t('tests_subtitle')}
      />

      <p className={styles.generatedAt}>
        {t('tests_generated_at')}: {report.generatedAt}
      </p>

      <nav className={styles.tabs} role="tablist" aria-label={t('tests_title')}>
        {report.tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={tab.id === currentTab.id}
            className={cn(styles.tab, tab.id === currentTab.id && styles.tabActive)}
            onClick={() => selectTab(tab.id)}
          >
            {t(tab.labelKey as TranslationKey)}
            {tabCount(tab) > 0 && <span className={styles.tabCount}>{tabCount(tab)}</span>}
          </button>
        ))}
      </nav>

      {currentTab.kind === 'overview' && (
        <OverviewTab report={report} activeTab={currentTab} />
      )}

      {(currentTab.kind === 'junit' || currentTab.kind === 'jest') && (
        <SuitesTab
          tab={currentTab}
          filter={filter}
          query={query}
          onFilter={setFilter}
          onQuery={setQuery}
        />
      )}

      {currentTab.kind === 'coverage' && <CoverageTab tab={currentTab} />}
      {currentTab.kind === 'load' && <LoadTab tab={currentTab} />}
      {currentTab.kind === 'visual' && <VisualTab tab={currentTab} />}
    </div>
  )
}

function OverviewTab({ report, activeTab }: { report: TestReport; activeTab: ReportTab }) {
  const { t } = useI18n()
  const { summary, knownGaps } = report
  const loadTone: Tone =
    summary.loadStatus === 'ok' ? 'volt' : summary.loadStatus === 'violated' ? 'danger' : 'neutral'
  const loadKey: TranslationKey =
    summary.loadStatus === 'ok'
      ? 'tests_load_status_ok'
      : summary.loadStatus === 'violated'
        ? 'tests_load_status_violated'
        : 'tests_load_status_none'

  return (
    <>
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>{t('tests_overall')}</h2>
        <div className={styles.statsGrid}>
          <Stat value={summary.total} label={t('tests_total')} />
          <Stat value={summary.passed} label={t('tests_passed')} tone="volt" />
          <Stat value={summary.failed} label={t('tests_failed')} tone="danger" />
          <Stat value={summary.knownGaps} label={t('tests_known_gaps')} tone="amber" />
          <Stat value={summary.skipped} label={t('tests_skipped')} />
          <Stat
            value={`${summary.backendCoveragePct.toFixed(1)}%`}
            label={t('tests_backend_coverage')}
            tone={coverageTone(summary.backendCoveragePct)}
          />
          <Stat
            value={`${summary.frontendCoveragePct.toFixed(1)}%`}
            label={t('tests_frontend_coverage')}
            tone={coverageTone(summary.frontendCoveragePct)}
          />
          <div className={styles.stat}>
            <span className={styles.statValue}>
              {summary.loadP95Ms === null ? '—' : `${summary.loadP95Ms} ms`}
            </span>
            <span className={styles.statLabel}>{t('tests_load_p95')}</span>
            <Badge tone={loadTone}>{t(loadKey)}</Badge>
          </div>
        </div>
        {activeTab.reportUrl && <ReportLink href={activeTab.reportUrl} />}
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>{t('tests_known_gaps')}</h2>
        {knownGaps.length === 0 ? (
          <p className={styles.state}>{t('tests_known_gaps_empty')}</p>
        ) : (
          <ul className={styles.gapList}>
            {knownGaps.map((gap) => (
              <li key={gap.test} className={styles.gapItem}>
                <code className={styles.gapTest}>{gap.test}</code>
                <span className={styles.gapReason}>{gap.reason}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>{t('tests_legend')}</h2>
        <div className={styles.legend}>
          {(['passed', 'failed', 'knownGap', 'skipped'] as TestStatus[]).map((status) => (
            <div key={status} className={styles.legendItem}>
              <Badge tone={STATUS_TONE[status]}>{t(STATUS_KEY[status])}</Badge>
              <span className={styles.legendText}>{t(`tests_legend_${status}` as TranslationKey)}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}

function SuitesTab({
  tab,
  filter,
  query,
  onFilter,
  onQuery,
}: {
  tab: ReportTab
  filter: Filter
  query: string
  onFilter: (filter: Filter) => void
  onQuery: (query: string) => void
}) {
  const { t } = useI18n()
  const filters: { id: Filter; key: TranslationKey }[] = [
    { id: 'all', key: 'tests_filter_all' },
    { id: 'gaps', key: 'tests_filter_gaps' },
    { id: 'failed', key: 'tests_filter_failed' },
    { id: 'passed', key: 'tests_filter_passed' },
  ]

  const suites = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return (tab.suites ?? [])
      .map((suite) => ({
        ...suite,
        tests: suite.tests.filter((test) => {
          if (filter === 'failed' && test.status !== 'failed') return false
          if (filter === 'gaps' && test.status !== 'knownGap') return false
          if (filter === 'passed' && test.status !== 'passed') return false
          if (normalized && !`${suite.name} ${test.name}`.toLowerCase().includes(normalized)) {
            return false
          }
          return true
        }),
      }))
      .filter((suite) => suite.tests.length > 0)
  }, [tab, filter, query])

  return (
    <section className={styles.section}>
      <div className={styles.toolbar}>
        <div className={styles.chips}>
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              className={cn(styles.chip, filter === item.id && styles.chipActive)}
              onClick={() => onFilter(item.id)}
            >
              {t(item.key)}
            </button>
          ))}
        </div>
        <input
          className={styles.search}
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder={t('tests_search')}
          aria-label={t('tests_search')}
        />
      </div>

      <div className={styles.statsGrid}>
        <Stat value={tab.totals.tests ?? 0} label={t('tests_total')} />
        <Stat value={tab.totals.passed ?? 0} label={t('tests_passed')} tone="volt" />
        <Stat value={tab.totals.failed ?? 0} label={t('tests_failed')} tone="danger" />
        <Stat value={tab.totals.knownGaps ?? 0} label={t('tests_known_gaps')} tone="amber" />
      </div>

      {suites.length === 0 ? (
        <EmptyState tabId={tab.id} />
      ) : (
        <div className={styles.suiteList}>
          {suites.map((suite) => (
            <div key={suite.name} className={styles.suite}>
              <div className={styles.suiteHeader}>
                <span className={styles.suiteName}>{suite.name}</span>
                <Badge tone={suite.status === 'failed' ? 'danger' : 'volt'}>
                  {suite.status === 'failed' ? t('tests_status_failed') : t('tests_status_passed')}
                </Badge>
              </div>
              <ul className={styles.suiteTests}>
                {suite.tests.map((test, index) => (
                  <li key={`${suite.name}-${index}-${test.name}`} className={styles.suiteTest}>
                    <div className={styles.testMain}>
                      <span>{test.name}</span>
                      {typeof test.durationMs === 'number' && (
                        <span className={styles.testDuration}>{test.durationMs} ms</span>
                      )}
                      {test.reason && <span className={styles.testReason}>{test.reason}</span>}
                      {test.message && (
                        <details className={styles.testDetails}>
                          <summary>{t('tests_error_details')}</summary>
                          <pre className={styles.testMessage}>{test.message}</pre>
                        </details>
                      )}
                    </div>
                    <Badge tone={STATUS_TONE[test.status]}>{t(STATUS_KEY[test.status])}</Badge>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

function CoverageTab({ tab }: { tab: ReportTab }) {
  const { t } = useI18n()
  const files = tab.files ?? []
  const linePct = tab.totals.linePct ?? 0

  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{t('tests_overall')}</h2>
      <div className={styles.overallHeader}>
        <span className={styles.overallValue}>{linePct.toFixed(2)}%</span>
        <Badge tone={coverageTone(linePct)}>
          {linePct >= 80 ? t('coverage_good') : linePct >= 60 ? t('coverage_ok') : t('coverage_low')}
        </Badge>
      </div>
      <div
        className={styles.bar}
        role="progressbar"
        aria-valuenow={Math.round(linePct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={t('tests_overall')}
      >
        <div
          className={cn(styles.barFill, styles[`fill-${coverageTone(linePct)}`])}
          style={{ width: `${linePct}%` }}
        />
      </div>
      <p className={styles.overallMeta}>
        {t('tests_coverage_total')} {tab.totals.linesCovered ?? 0}/{tab.totals.linesTotal ?? 0} ·{' '}
        {t('tests_coverage_branches')} {tab.totals.branchPct ?? 0}%
      </p>

      {tab.reportUrl && <ReportLink href={tab.reportUrl} />}

      <h2 className={styles.sectionTitle}>{t('tests_files')}</h2>
      {files.length === 0 ? (
        <EmptyState tabId={tab.id} />
      ) : (
        <div className={styles.fileList}>
          {files.map((file) => (
            <div key={`${file.package}-${file.name}`} className={styles.fileRow}>
              <span className={styles.filePath} title={file.package}>
                {file.name}
              </span>
              <div
                className={styles.bar}
                role="progressbar"
                aria-valuenow={Math.round(file.linePct)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={file.name}
              >
                <div
                  className={cn(styles.barFill, styles[`fill-${coverageTone(file.linePct)}`])}
                  style={{ width: `${file.linePct}%` }}
                />
              </div>
              <span className={styles.filePct}>
                {file.linePct.toFixed(2)}% ({file.linesCovered}/{file.linesTotal})
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

function LoadTab({ tab }: { tab: ReportTab }) {
  const { t } = useI18n()
  const runs = tab.runs ?? []

  if (runs.length === 0) return <EmptyState tabId={tab.id} />

  return (
    <section className={styles.section}>
      {runs.map((run) => {
        const failedAssertions = run.assertions.filter((assertion) => !assertion.ok)
        return (
          <div key={run.simulation} className={styles.loadRun}>
            <div className={styles.loadHeader}>
              <h2 className={styles.sectionTitle}>{run.simulation}</h2>
              <div className={styles.loadBadges}>
                <Badge tone={run.stress ? 'amber' : 'neutral'}>
                  {run.stress ? t('tests_load_stress') : t('tests_load_baseline')}
                </Badge>
                <Badge tone={failedAssertions.length === 0 ? 'volt' : 'danger'}>
                  {failedAssertions.length === 0
                    ? t('tests_load_status_ok')
                    : t('tests_load_status_violated')}
                </Badge>
              </div>
            </div>

            <div className={styles.statsGrid}>
              <Stat value={run.users ?? '—'} label={t('tests_load_users')} />
              <Stat value={run.requests} label={t('tests_load_requests')} />
              <Stat value={run.ok} label={t('tests_load_ok')} tone="volt" />
              <Stat value={run.ko} label={t('tests_load_ko')} tone={run.ko > 0 ? 'danger' : undefined} />
              <Stat value={`${run.meanMs} ms`} label={t('tests_load_mean')} />
              <Stat
                value={`${run.p95Ms} ms`}
                label={t('tests_load_p95')}
                tone={run.p95Ms < 2000 ? 'volt' : 'danger'}
              />
              <Stat value={`${run.maxMs} ms`} label={t('tests_load_max')} />
            </div>

            {run.assertions.length > 0 && (
              <>
                <h3 className={styles.loadAssertionsTitle}>{t('tests_load_assertions')}</h3>
                <ul className={styles.loadAssertions}>
                  {run.assertions.map((assertion) => (
                    <li key={assertion.name} className={styles.loadAssertion}>
                      <span>{assertion.name}</span>
                      <Badge tone={assertion.ok ? 'volt' : 'danger'}>
                        {assertion.ok ? 'OK' : 'KO'}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {run.reportUrl && <ReportLink href={run.reportUrl} />}
          </div>
        )
      })}
    </section>
  )
}

function VisualTab({ tab }: { tab: ReportTab }) {
  const { t } = useI18n()
  const specs = tab.specs ?? []

  return (
    <section className={styles.section}>
      <div className={styles.statsGrid}>
        <Stat value={tab.totals.tests ?? 0} label={t('tests_total')} />
        <Stat value={tab.totals.passed ?? 0} label={t('tests_passed')} tone="volt" />
        <Stat value={tab.totals.failed ?? 0} label={t('tests_failed')} tone="danger" />
      </div>

      {specs.length === 0 ? (
        <EmptyState tabId={tab.id} />
      ) : (
        <div className={styles.suiteList}>
          {specs.map((spec, index) => (
            <div key={`${spec.project}-${index}-${spec.title}`} className={styles.visualRow}>
              <div className={styles.testMain}>
                <span>{spec.title}</span>
                <span className={styles.testDuration}>{spec.project}</span>
              </div>
              <Badge tone={spec.status === 'passed' ? 'volt' : 'danger'}>{spec.status}</Badge>
            </div>
          ))}
        </div>
      )}

      {tab.reportUrl && <ReportLink href={tab.reportUrl} />}
    </section>
  )
}

function Stat({
  value,
  label,
  tone,
}: {
  value: number | string
  label: string
  tone?: Tone
}) {
  return (
    <div className={styles.stat}>
      <span
        className={cn(
          styles.statValue,
          tone === 'volt' && styles.valueVolt,
          tone === 'amber' && styles.valueAmber,
          tone === 'danger' && styles.valueDanger,
        )}
      >
        {value}
      </span>
      <span className={styles.statLabel}>{label}</span>
    </div>
  )
}

function ReportLink({ href }: { href: string }) {
  const { t } = useI18n()
  return (
    <a className={styles.reportLink} href={`${import.meta.env.BASE_URL}${href}`} target="_blank" rel="noreferrer">
      {t('tests_open_report')} →
    </a>
  )
}

function EmptyState({ tabId }: { tabId: string }) {
  const { t } = useI18n()
  const hint = EMPTY_HINT[tabId]
  return (
    <div className={styles.empty}>
      <p className={styles.state}>{t('tests_no_data')}</p>
      {hint && (
        <>
          <p className={styles.state}>{t('tests_no_data_hint')}</p>
          <code className={styles.emptyCommand}>{hint}</code>
        </>
      )}
    </div>
  )
}

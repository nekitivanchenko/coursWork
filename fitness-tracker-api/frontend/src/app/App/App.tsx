import { lazy, Suspense, useEffect } from 'react'
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'
import { AuthProvider } from '@/features/auth/AuthContext'
import { Layout } from '@/components/common/Layout'
import { ProtectedRoute } from '@/components/common/ProtectedRoute'
import { ToastProvider } from '@/components/common/ToastProvider'
import { PageLoader } from '@/components/ui/PageLoader'
import { I18nProvider } from '@/i18n/I18nProvider'
import styles from './App.module.scss'

const LoginPage = lazy(() =>
  import('@/features/auth/LoginPage').then((module) => ({
    default: module.LoginPage,
  })),
)
const DashboardPage = lazy(() =>
  import('@/features/dashboard/DashboardPage').then((module) => ({
    default: module.DashboardPage,
  })),
)
const WorkoutsPage = lazy(() =>
  import('@/features/workouts/WorkoutsPage').then((module) => ({
    default: module.WorkoutsPage,
  })),
)
const MediaPage = lazy(() =>
  import('@/features/media/MediaPage').then((module) => ({
    default: module.MediaPage,
  })),
)
const TestReportsPage = lazy(() =>
  import('@/features/testReports').then((module) => ({
    default: module.TestReportsPage,
  })),
)
const ProfilePage = lazy(() =>
  import('@/features/profile/ProfilePage').then((module) => ({
    default: module.ProfilePage,
  })),
)

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <I18nProvider>
        <ToastProvider>
          <AuthProvider>
            <ScrollToTop />
            <Suspense
              fallback={
                <div className={styles.boot}>
                  <PageLoader />
                </div>
              }
            >
              <Routes>
                <Route path="/" element={<LoginPage />} />
                <Route element={<ProtectedRoute />}>
                  <Route element={<Layout />}>
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="/workouts" element={<WorkoutsPage />} />
                    <Route path="/media" element={<MediaPage />} />
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/tests" element={<TestReportsPage />} />
                  </Route>
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </AuthProvider>
        </ToastProvider>
      </I18nProvider>
    </BrowserRouter>
  )
}

import { Routes, Route, Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useAuthStore } from './store/authStore'
import Layout from './components/common/Layout'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import HomePage from './pages/HomePage'
import ServerPage from './pages/ServerPage'
import ChannelPage from './pages/ChannelPage'
import FriendsPage from './pages/FriendsPage'
import DMPage from './pages/DMPage'
import DashboardPage from './pages/DashboardPage'
import ExplorePage from './pages/ExplorePage'
import AdminPage from './pages/AdminPage'
import LoadingScreen from './components/common/LoadingScreen'
import OnboardingWizard from './components/onboarding/OnboardingWizard'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuthStore()

  if (isLoading) return <LoadingScreen />
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <>{children}</>
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuthStore()

  if (isLoading) return <LoadingScreen />
  if (isAuthenticated) return <Navigate to="/" replace />
  return <>{children}</>
}

export default function App() {
  const { checkAuth, isAuthenticated } = useAuthStore()
  const [showOnboarding, setShowOnboarding] = useState(false)

  useEffect(() => {
    if (isAuthenticated) {
      checkAuth()
    }
  }, [])

  useEffect(() => {
    if (isAuthenticated && !localStorage.getItem('onboarding-complete')) {
      setShowOnboarding(true)
    }
  }, [isAuthenticated])

  return (
    <>
      {showOnboarding && (
        <OnboardingWizard onComplete={() => setShowOnboarding(false)} />
      )}
      <Routes>
        <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<HomePage />} />
          <Route path="servers/:serverId" element={<ServerPage />} />
          <Route path="servers/:serverId/channels/:channelId" element={<ChannelPage />} />
          <Route path="friends" element={<FriendsPage />} />
          <Route path="dm" element={<DMPage />} />
          <Route path="dm/:userId" element={<DMPage />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="explore" element={<ExplorePage />} />
          <Route path="admin" element={<AdminPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

import { useEffect, useState } from 'react'
import { dashboardApi } from '../lib/api'
import { HiChartBar, HiChatAlt2, HiServer, HiUserGroup, HiCalendar } from 'react-icons/hi'

interface UserStats {
  totalMessages: number; messagesToday: number; messagesThisWeek: number;
  serversJoined: number; friendsCount: number;
}

interface AdminStats {
  totalUsers: number; totalServers: number;
}

export default function DashboardPage() {
  const [userStats, setUserStats] = useState<UserStats | null>(null)
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null)

  useEffect(() => {
    dashboardApi.getUserStats().then(({ data }) => setUserStats(data))
    dashboardApi.getAdminStats().then(({ data }) => setAdminStats(data))
  }, [])

  const cards = [
    { label: 'Total Messages', value: userStats?.totalMessages ?? '—', icon: HiChatAlt2, iconColor: 'text-blue-400' },
    { label: 'Messages Today', value: userStats?.messagesToday ?? '—', icon: HiCalendar, iconColor: 'text-green-400' },
    { label: 'This Week', value: userStats?.messagesThisWeek ?? '—', icon: HiChartBar, iconColor: 'text-yellow-400' },
    { label: 'Servers Joined', value: userStats?.serversJoined ?? '—', icon: HiServer, iconColor: 'text-purple-400' },
    { label: 'Friends', value: userStats?.friendsCount ?? '—', icon: HiUserGroup, iconColor: 'text-blue-300' },
  ]

  return (
    <div className="layout-main overflow-y-auto">
      <div className="friends-header">
        <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
          <HiChartBar className="text-white" size={14} />
        </div>
        <span className="font-semibold text-sm">Dashboard</span>
      </div>

      <div className="p-6 max-w-4xl mx-auto w-full">
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Your Stats</h1>
        <p className="auth-subtitle" style={{ marginTop: 4, marginBottom: 24 }}>Overview of your activity</p>

        <div className="dashboard-stats-grid mb-8">
          {cards.map((card) => (
            <div key={card.label} className="card-stats">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl" style={{ background: 'var(--bg-elevated)' }}>
                  <card.icon size={22} className={card.iconColor} />
                </div>
                <div>
                  <p className="card-stats-label">{card.label}</p>
                  <p className="card-stats-value">{card.value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {adminStats && (
          <>
            <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Platform Stats</h2>
            <p className="auth-subtitle" style={{ marginBottom: 16 }}>Overall platform metrics</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="card-stats">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl" style={{ background: 'var(--bg-elevated)' }}>
                    <HiUserGroup size={22} className="text-blue-400" />
                  </div>
                  <div>
                    <p className="card-stats-label">Total Users</p>
                    <p className="card-stats-value">{adminStats.totalUsers}</p>
                  </div>
                </div>
              </div>
              <div className="card-stats">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl" style={{ background: 'var(--bg-elevated)' }}>
                    <HiServer size={22} className="text-orange-400" />
                  </div>
                  <div>
                    <p className="card-stats-label">Total Servers</p>
                    <p className="card-stats-value">{adminStats.totalServers}</p>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

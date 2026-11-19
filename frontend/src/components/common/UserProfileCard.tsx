import { HiCalendar, HiMail, HiX } from 'react-icons/hi'
import { format } from 'date-fns'

interface Props {
  username: string
  displayName: string
  avatarUrl: string | null
  bio: string | null
  email?: string
  createdAt: string
  status: string
  onClose: () => void
}

export default function UserProfileCard({ username, displayName, avatarUrl, bio, email, createdAt, status, onClose }: Props) {
  const statusColors: Record<string, string> = {
    ONLINE: 'bg-green-500',
    IDLE: 'bg-yellow-500',
    DO_NOT_DISTURB: 'bg-red-500',
    OFFLINE: 'bg-gray-500',
  }

  return (
    <div className="profile-card" onClick={onClose}>
      <div className="profile-card-inner" onClick={(e) => e.stopPropagation()}>
        <div className="profile-banner" style={{ background: 'linear-gradient(135deg, rgba(88,101,242,0.3), rgba(88,101,242,0.1))' }}>
          <button className="profile-close" onClick={onClose}>
            <HiX size={20} />
          </button>
        </div>
        <div className="profile-body">
          <div className="profile-avatar-wrapper">
            <img
              src={avatarUrl || `https://ui-avatars.com/api/?name=${username}&background=5865F2&color=fff`}
              alt={username}
              className="profile-avatar"
            />
            <span className={`absolute bottom-1 right-1 w-4 h-4 rounded-full border-3 ${statusColors[status] || 'bg-gray-500'}`} style={{ borderWidth: 3, borderColor: 'var(--bg-surface)' }} />
          </div>
          <h2 className="profile-name">{displayName}</h2>
          <p className="profile-username">@{username}</p>

          {bio && <p className="profile-bio">{bio}</p>}

          <div className="profile-info">
            {email && (
              <div className="profile-info-row">
                <HiMail size={14} />
                <span>{email}</span>
              </div>
            )}
            <div className="profile-info-row">
              <HiCalendar size={14} />
              <span>Joined {format(new Date(createdAt), 'MMMM yyyy')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

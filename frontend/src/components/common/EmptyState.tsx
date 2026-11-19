import { HiInbox, HiSearch, HiChat, HiUserGroup, HiServer, HiMail, HiAnnotation } from 'react-icons/hi'

interface EmptyStateProps {
  type: 'messages' | 'search' | 'channels' | 'friends' | 'servers' | 'dms' | 'notifications' | 'files'
  title?: string
  description?: string
  action?: { label: string; onClick: () => void }
}

const illustrations = {
  messages: {
    icon: HiChat,
    defaultTitle: 'No messages yet',
    defaultDesc: 'Be the first to send a message in this channel.',
    color: 'var(--color-primary)'
  },
  search: {
    icon: HiSearch,
    defaultTitle: 'No results found',
    defaultDesc: 'Try a different search term or filter.',
    color: 'var(--color-primary)'
  },
  channels: {
    icon: HiAnnotation,
    defaultTitle: 'No channels yet',
    defaultDesc: 'Create a channel to organize conversations.',
    color: 'var(--color-secondary)'
  },
  friends: {
    icon: HiUserGroup,
    defaultTitle: 'No friends yet',
    defaultDesc: 'Add friends to start direct messaging.',
    color: 'var(--color-success)'
  },
  servers: {
    icon: HiServer,
    defaultTitle: 'No servers yet',
    defaultDesc: 'Create or join a server to get started.',
    color: 'var(--color-primary)'
  },
  dms: {
    icon: HiMail,
    defaultTitle: 'No conversations',
    defaultDesc: 'Start a direct message with a friend.',
    color: 'var(--color-primary)'
  },
  notifications: {
    icon: HiInbox,
    defaultTitle: 'All caught up',
    defaultDesc: 'No new notifications.',
    color: 'var(--color-warning)'
  },
  files: {
    icon: HiSearch,
    defaultTitle: 'No files shared yet',
    defaultDesc: 'Drag and drop files into the chat to share them.',
    color: 'var(--color-primary)'
  },
}

export default function EmptyState({ type, title, description, action }: EmptyStateProps) {
  const config = illustrations[type] || illustrations.messages
  const Icon = config.icon
  const finalTitle = title || config.defaultTitle
  const finalDesc = description || config.defaultDesc

  return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center max-w-sm">
        <svg width="120" height="120" viewBox="0 0 120 120" fill="none" className="mx-auto mb-6 opacity-60">
          <circle cx="60" cy="60" r="56" stroke={config.color} strokeWidth="2" strokeDasharray="4 4" fill="none" />
          <circle cx="60" cy="60" r="40" fill={config.color} fillOpacity="0.08" />
          <g transform={`translate(${60 - 16}, ${60 - 16})`}>
            <rect x="2" y="2" width="28" height="28" rx="6" stroke={config.color} strokeWidth="1.5" fill="none" />
            <Icon size={20} color={config.color} style={{ position: 'absolute', top: 6, left: 6 }} />
          </g>
        </svg>

        <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-1">{finalTitle}</h3>
        <p className="text-sm text-[var(--text-secondary)] mb-4">{finalDesc}</p>
        {action && (
          <button className="btn btn-primary" onClick={action.onClick}>
            {action.label}
          </button>
        )}
      </div>
    </div>
  )
}

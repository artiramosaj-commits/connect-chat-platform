import { useState, useRef } from 'react'
import { useAuthStore } from '../../store/authStore'
import { userApi } from '../../lib/api'
import toast from 'react-hot-toast'
import { HiUserGroup, HiSearch, HiCheck, HiArrowRight, HiArrowLeft, HiSparkles } from 'react-icons/hi'

interface Props {
  onComplete: () => void
}

export default function OnboardingWizard({ onComplete }: Props) {
  const { user, setUser } = useAuthStore()
  const [step, setStep] = useState(1)
  const [, setDirection] = useState<'next' | 'prev'>('next')
  const [displayName, setDisplayName] = useState(user?.displayName || '')
  const [, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const totalSteps = 5

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setAvatarFile(file)
      const reader = new FileReader()
      reader.onload = (ev) => setAvatarPreview(ev.target?.result as string)
      reader.readAsDataURL(file)
    }
  }

  const handleNext = async () => {
    if (step === 2) {
      try {
        await userApi.updateProfile({ displayName: displayName || user?.username })
        if (user) setUser({ ...user, displayName: displayName || user.username })
      } catch { toast.error('Failed to update profile') }
    }
    setDirection('next')
    if (step < totalSteps) {
      setStep((s) => s + 1)
    }
  }

  const handleBack = () => {
    setDirection('prev')
    if (step > 1) setStep((s) => s - 1)
  }

  const handleFinish = () => {
    localStorage.setItem('onboarding-complete', 'true')
    onComplete()
  }

  const handleSearch = async (q: string) => {
    setSearchQuery(q)
    if (q.trim().length < 2) { setSearchResults([]); return }
    try {
      const { data } = await userApi.search(q)
      setSearchResults(data)
    } catch { setSearchResults([]) }
  }

  const handleSendFriendRequest = async (username: string) => {
    try {
      const { friendApi } = await import('../../lib/api')
      await friendApi.sendRequest(username)
      toast.success('Friend request sent!')
    } catch { toast.error('Failed to send request') }
  }

  return (
    <div className="onboarding-overlay">
      <div className="onboarding-card">
        <div className="onboarding-progress">
          <div
            className="onboarding-progress-bar"
            style={{ width: `${(step / totalSteps) * 100}%` }}
          />
        </div>

        <div className="onboarding-body">
          <div className="onboarding-step-indicator">
            Step {step} of {totalSteps}
          </div>

          <div className="onboarding-slides">
            <div
              className="onboarding-slide-track"
              style={{ transform: `translateX(-${(step - 1) * 100}%)` }}
            >
              {/* Step 1: Welcome */}
              <div className="onboarding-slide text-center">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center mx-auto mb-6 shadow-xl">
                  <HiSparkles size={40} className="text-white" />
                </div>
                <h1 className="auth-title" style={{ marginBottom: 8 }}>Welcome to Connect!</h1>
                <p className="auth-subtitle" style={{ maxWidth: 384, margin: '0 auto' }}>
                  Your all-in-one communication platform. Chat, call, and collaborate with your friends and communities in real-time.
                </p>
              </div>

              {/* Step 2: Profile Setup */}
              <div className="onboarding-slide">
                <h2 className="auth-title text-center" style={{ marginBottom: 24 }}>Set Up Your Profile</h2>
                <div className="flex flex-col items-center gap-4">
                  <div className="relative">
                    <input ref={fileInputRef} type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="w-24 h-24 rounded-2xl border-2 border-dashed flex items-center justify-center overflow-hidden transition-all"
                      style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-color)' }}
                    >
                      {avatarPreview ? (
                        <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-3xl font-bold" style={{ color: 'var(--text-tertiary)' }}>
                          {user?.displayName?.charAt(0)?.toUpperCase() || user?.username?.charAt(0)?.toUpperCase() || '?'}
                        </span>
                      )}
                    </button>
                    <span className="text-xs mt-2 block text-center" style={{ color: 'var(--text-tertiary)' }}>Click to upload avatar</span>
                  </div>
                  <div className="w-full max-w-xs">
                    <label className="text-xs mb-1 block" style={{ color: 'var(--text-tertiary)' }}>Display Name</label>
                    <input
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Your display name"
                      className="input-field"
                    />
                  </div>
                </div>
              </div>

              {/* Step 3: Create or Join */}
              <div className="onboarding-slide">
                <h2 className="auth-title text-center" style={{ marginBottom: 8 }}>Create or Join a Server</h2>
                <p className="auth-subtitle text-center" style={{ marginBottom: 32 }}>Get started by creating your own server or joining an existing one.</p>
                <div className="flex gap-4 justify-center">
                  <button
                    onClick={() => { localStorage.setItem('onboarding-redirect', '/'); handleNext() }}
                    className="flex flex-col items-center gap-3 p-6 rounded-2xl transition-all w-44"
                    style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-color)' }}
                  >
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center">
                      <HiUserGroup size={24} className="text-white" />
                    </div>
                    <span className="font-medium" style={{ color: 'var(--text-primary)' }}>Create a Server</span>
                    <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>Build your community</span>
                  </button>
                  <button
                    onClick={() => { localStorage.setItem('onboarding-redirect', '/'); handleNext() }}
                    className="flex flex-col items-center gap-3 p-6 rounded-2xl transition-all w-44"
                    style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-color)' }}
                  >
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                      <HiArrowRight size={24} className="text-white" />
                    </div>
                    <span className="font-medium" style={{ color: 'var(--text-primary)' }}>Join a Server</span>
                    <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>Enter invite code</span>
                  </button>
                </div>
              </div>

              {/* Step 4: Find Friends */}
              <div className="onboarding-slide">
                <h2 className="auth-title text-center" style={{ marginBottom: 8 }}>Find Friends</h2>
                <p className="auth-subtitle text-center" style={{ marginBottom: 24 }}>Search for friends by username and send them a friend request.</p>
                <div className="max-w-sm mx-auto">
                  <div className="admin-search mb-4">
                    <HiSearch size={16} style={{ color: 'var(--text-tertiary)' }} />
                    <input
                      value={searchQuery}
                      onChange={(e) => handleSearch(e.target.value)}
                      placeholder="Search by username..."
                    />
                  </div>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {searchResults.filter((u) => u.id !== user?.id).map((u: any) => (
                      <div key={u.id} className="friend-item">
                        <div className="flex items-center gap-3">
                          <img src={u.avatarUrl || `https://ui-avatars.com/api/?name=${u.username}&background=7c3aed&color=fff`} className="w-8 h-8 rounded-lg" />
                          <div>
                            <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{u.displayName || u.username}</p>
                            <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{u.username}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleSendFriendRequest(u.username)}
                          className="btn btn-primary btn-sm"
                        >
                          Add Friend
                        </button>
                      </div>
                    ))}
                    {searchQuery.length >= 2 && searchResults.length === 0 && (
                      <p className="text-xs text-center py-4" style={{ color: 'var(--text-tertiary)' }}>No users found</p>
                    )}
                    {searchQuery.length < 2 && (
                      <p className="text-xs text-center py-4" style={{ color: 'var(--text-tertiary)' }}>Type at least 2 characters to search</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Step 5: Done */}
              <div className="onboarding-slide text-center">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center mx-auto mb-6 shadow-xl">
                  <HiCheck size={40} className="text-white" />
                </div>
                <h1 className="auth-title" style={{ marginBottom: 8 }}>You're All Set!</h1>
                <p className="auth-subtitle" style={{ maxWidth: 384, margin: '0 auto 32px' }}>
                  Your profile is ready. Start exploring servers, chatting with friends, and making new connections!
                </p>
              </div>
            </div>
          </div>

          <div className="onboarding-nav">
            <button
              onClick={handleBack}
              disabled={step === 1}
              className="btn btn-ghost"
              style={{ opacity: step === 1 ? 0.3 : 1, cursor: step === 1 ? 'not-allowed' : 'pointer' }}
            >
              <HiArrowLeft size={16} />
              Back
            </button>

            {step < totalSteps ? (
              <button
                onClick={handleNext}
                className="btn btn-primary"
              >
                Next
                <HiArrowRight size={16} />
              </button>
            ) : (
              <button
                onClick={handleFinish}
                className="btn btn-primary"
                style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))' }}
              >
                <HiSparkles size={16} />
                Start using Connect
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LoadingScreen() {
  return (
    <div className="loading-screen">
      <div className="flex flex-col items-center gap-4">
        <div className="loading-dots">
          <span className="loading-dot" />
          <span className="loading-dot" />
          <span className="loading-dot" />
        </div>
        <p className="loading-text">Loading...</p>
      </div>
    </div>
  )
}

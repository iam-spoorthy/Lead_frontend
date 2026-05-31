export function LoadingState({ label = 'Syncing your pipeline...' }: { label?: string }) {
  return (
    <div className="loading-wow">
      <div className="loading-orbit">
        <div className="loading-orbit-ring" />
        <div className="loading-orbit-core" />
      </div>
      <p className="loading-wow-text">{label}</p>
      <div className="loading-dots">
        <span /><span /><span />
      </div>
    </div>
  )
}

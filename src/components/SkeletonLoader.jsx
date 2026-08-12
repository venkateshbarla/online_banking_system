export function SkeletonLoader({ type = "dashboard" }) {
  if (type === "card") {
    return (
      <div className="skeleton-card">
        <div className="skeleton-line header-line" />
        <div className="skeleton-line big-line" />
        <div className="skeleton-line sub-line" />
      </div>
    );
  }

  if (type === "table") {
    return (
      <div className="skeleton-table">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="skeleton-row">
            <div className="skeleton-circle" />
            <div className="skeleton-col flex-2">
              <div className="skeleton-line header-line" />
              <div className="skeleton-line sub-line" />
            </div>
            <div className="skeleton-col flex-1">
              <div className="skeleton-line medium-line" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="skeleton-dashboard-grid">
      <div className="skeleton-hero-card">
        <div className="skeleton-badge" />
        <div className="skeleton-line header-line w-40" />
        <div className="skeleton-line title-line w-60" />
        <div className="skeleton-line sub-line w-80" />
        <div className="skeleton-footer-row">
          <div className="skeleton-pill" />
          <div className="skeleton-pill" />
        </div>
      </div>

      <div className="skeleton-side-cards">
        <div className="skeleton-box">
          <div className="skeleton-line header-line w-50" />
          <div className="skeleton-line title-line w-70" />
        </div>
        <div className="skeleton-box">
          <div className="skeleton-line header-line w-50" />
          <div className="skeleton-line title-line w-70" />
        </div>
      </div>

      <div className="skeleton-section full-width">
        <div className="skeleton-header-bar">
          <div className="skeleton-line header-line w-30" />
          <div className="skeleton-pill w-20" />
        </div>
        <div className="skeleton-table">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton-row">
              <div className="skeleton-circle" />
              <div className="skeleton-col flex-2">
                <div className="skeleton-line header-line" />
                <div className="skeleton-line sub-line" />
              </div>
              <div className="skeleton-col flex-1">
                <div className="skeleton-line medium-line" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function GlobalSpinner({ label = "Loading Nexa Banking Services..." }) {
  return (
    <div className="global-spinner-container">
      <div className="spinner-card">
        <div className="spinner-ring">
          <div />
          <div />
          <div />
          <div />
        </div>
        <div className="spinner-brand">Nexa Digital Bank</div>
        <p className="spinner-label">{label}</p>
      </div>
    </div>
  );
}

export default SkeletonLoader;

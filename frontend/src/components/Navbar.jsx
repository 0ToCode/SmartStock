function Navbar({ title, subtitle, lowStockCount, onMenuClick, onNotificationsClick }) {

    return (

        <header className="sk-topbar">

            <button
                type="button"
                className="sk-icon-btn d-lg-none"
                aria-label="Open navigation menu"
                onClick={onMenuClick}
            >
                <i className="bi bi-list fs-4" aria-hidden="true"></i>
            </button>

            <div className="me-auto min-w-0">
                <h1 className="sk-page-title text-truncate">{title}</h1>
                <p className="sk-page-subtitle d-none d-sm-block text-truncate">{subtitle}</p>
            </div>

            {/* Notification bell: shows the number of low-stock products */}
            <button
                type="button"
                className="sk-icon-btn"
                aria-label={`Low stock alerts: ${lowStockCount}. Open inventory`}
                title="Low stock alerts"
                onClick={onNotificationsClick}
            >
                <i className="bi bi-bell" aria-hidden="true"></i>

                {lowStockCount > 0 && (
                    <span className="badge rounded-pill bg-danger sk-notify-badge">
                        {lowStockCount > 99 ? '99+' : lowStockCount}
                    </span>
                )}
            </button>

            {/* Static profile area (the application has no login yet) */}
            <div className="sk-user">

                <span className="sk-avatar" aria-hidden="true">A</span>

                <div className="d-none d-md-block lh-sm">
                    <div className="fw-semibold small">Admin</div>
                    <small className="text-muted">Administrator</small>
                </div>

            </div>

        </header>

    );

}

export default Navbar;
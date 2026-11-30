function PlaceholderPage({ title, icon }) {

    return (

        <div className="sk-card sk-placeholder">

            <div className="sk-placeholder-icon">
                <i className={`bi ${icon}`} aria-hidden="true"></i>
            </div>

            <h2 className="sk-section-title mb-2">{title}</h2>

            <span className="badge bg-secondary-subtle text-secondary-emphasis mb-3">
                Coming soon
            </span>

            <p className="text-muted mb-0">
                This section is a placeholder and has not been built yet.
            </p>

        </div>

    );

}

export default PlaceholderPage;
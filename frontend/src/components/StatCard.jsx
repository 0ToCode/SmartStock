function StatCard({ title, value, icon, tone = 'blue', loading, unavailable }) {

    return (

        <div className="sk-card sk-stat-card h-100">

            <div className={`sk-stat-icon sk-tone-${tone}`}>
                <i className={`bi ${icon}`} aria-hidden="true"></i>
            </div>

            <div className="min-w-0">

                <p className="sk-stat-label">{title}</p>

                {loading ? (

                    <div className="spinner-border spinner-border-sm text-secondary" role="status">
                        <span className="visually-hidden">Loading {title}</span>
                    </div>

                ) : unavailable ? (

                    <p className="sk-stat-value text-muted">N/A</p>

                ) : (

                    <p className="sk-stat-value">{value}</p>

                )}

            </div>

        </div>

    );

}

export default StatCard;
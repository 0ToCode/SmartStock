
import { useEffect } from 'react';
import { NAV_ITEMS } from '../utils/navigation';

function getApplicationName() {
    try {
        const savedSettings = localStorage.getItem('smartstock-settings');

        if (savedSettings) {
            const settings = JSON.parse(savedSettings);

            if (settings.appName?.trim()) {
                return settings.appName;
            }
        }
    } catch (error) {
        console.error('Unable to load application name:', error);
    }

    return 'SmartStock';
}

function Sidebar({ activePage, isOpen, onNavigate, onClose }) {

    // Read the saved application name
    const appName = getApplicationName();

    // Close the mobile sidebar with the Escape key
    useEffect(() => {

        if (!isOpen) {
            return;
        }

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };

    }, [isOpen, onClose]);

    return (

        <>

            {isOpen && (
                <div
                    className="sk-sidebar-overlay"
                    onClick={onClose}
                    aria-hidden="true"
                ></div>
            )}

            <aside
                className={`sk-sidebar ${isOpen ? 'open' : ''}`}
                aria-label="Main navigation"
            >

                <div className="sk-brand">

                    <span className="sk-brand-icon">
                        <i className="bi bi-box-seam-fill" aria-hidden="true"></i>
                    </span>

                    <div>
                        <div className="sk-brand-name">{appName}</div>
                        <div className="sk-brand-tagline">Inventory System</div>
                    </div>

                    <button
                        type="button"
                        className="sk-sidebar-close d-lg-none"
                        aria-label="Close navigation menu"
                        onClick={onClose}
                    >
                        <i className="bi bi-x-lg" aria-hidden="true"></i>
                    </button>

                </div>

                <nav className="sk-nav">

                    <ul className="list-unstyled mb-0">

                        {NAV_ITEMS.map(item => (

                            <li key={item.id}>

                                <button
                                    type="button"
                                    className={`sk-nav-link ${activePage === item.id ? 'active' : ''}`}
                                    aria-current={activePage === item.id ? 'page' : undefined}
                                    onClick={() => onNavigate(item.id)}
                                >
                                    <i className={`bi ${item.icon}`} aria-hidden="true"></i>
                                    <span>{item.label}</span>

                                    {!item.implemented && (
                                        <span className="sk-soon">Soon</span>
                                    )}
                                </button>

                            </li>

                        ))}

                    </ul>

                </nav>

                <div className="sk-sidebar-footer">
                    {appName} · Inventory &amp; Order Management
                </div>

            </aside>

        </>

    );

}

export default Sidebar;


import { useState } from 'react';

const DEFAULT_SETTINGS = {
    appName: 'SmartStock',
    lowStockThreshold: 5,
    defaultOrderStatus: 'PLACED'
};

function getSavedSettings() {
    try {
        const saved = localStorage.getItem('smartstock-settings');

        if (saved) {
            return {
                ...DEFAULT_SETTINGS,
                ...JSON.parse(saved)
            };
        }
    } catch (error) {
        console.error('Unable to load settings:', error);
    }

    return DEFAULT_SETTINGS;
}

function Settings() {

    const [settings, setSettings] = useState(getSavedSettings);
    const [saved, setSaved] = useState(false);

    const handleChange = (field, value) => {
        setSettings(previous => ({
            ...previous,
            [field]: value
        }));

        setSaved(false);
    };

    const handleSave = (event) => {
        event.preventDefault();

        try {
            const settingsToSave = {
                ...settings,
                lowStockThreshold: Number(settings.lowStockThreshold)
            };

            localStorage.setItem(
                'smartstock-settings',
                JSON.stringify(settingsToSave)
            );

            setSettings(settingsToSave);
            setSaved(true);

        } catch (error) {
            console.error('Unable to save settings:', error);
            alert('Unable to save settings. Please try again.');
        }
    };

    const handleReset = () => {
        localStorage.removeItem('smartstock-settings');
        setSettings(DEFAULT_SETTINGS);
        setSaved(false);
    };

    return (
        <div className="container-fluid">

            {/* Page Heading */}
            <div className="mb-4">
                <h4 className="fw-bold mb-1">Application Settings</h4>
                <p className="text-muted mb-0">
                    Manage your SmartStock application preferences.
                </p>
            </div>

            {/* Success Message */}
            {saved && (
                <div
                    className="alert alert-success d-flex align-items-center shadow-sm mb-4"
                    role="alert"
                    style={{
                        border: '1px solid #198754',
                        fontWeight: '600',
                        padding: '15px 20px'
                    }}
                >
                    <i className="bi bi-check-circle-fill fs-5 me-3"></i>

                    <div>
                        Settings Saved Successfully!
                        <div className="small fw-normal">
                            Your changes have been saved successfully.
                        </div>
                    </div>
                </div>
            )}

            <form onSubmit={handleSave}>

                {/* General Settings */}
                <div className="card border-0 shadow-sm mb-4">
                    <div className="card-body p-4">

                        <div className="d-flex align-items-center mb-3">
                            <i className="bi bi-sliders fs-4 text-primary me-3"></i>

                            <div>
                                <h5 className="fw-bold mb-0">General Settings</h5>
                                <small className="text-muted">
                                    Basic application information
                                </small>
                            </div>
                        </div>

                        <div className="mb-3">
                            <label className="form-label fw-semibold">
                                Application Name
                            </label>

                            <input
                                type="text"
                                className="form-control"
                                value={settings.appName}
                                onChange={(e) =>
                                    handleChange('appName', e.target.value)
                                }
                                required
                            />
                        </div>

                        <div>
                            <label className="form-label fw-semibold">
                                Application Description
                            </label>

                            <input
                                type="text"
                                className="form-control"
                                value="Inventory and Order Management System"
                                readOnly
                            />
                        </div>

                    </div>
                </div>

                {/* Inventory Settings */}
                <div className="card border-0 shadow-sm mb-4">
                    <div className="card-body p-4">

                        <div className="d-flex align-items-center mb-3">
                            <i className="bi bi-box-seam fs-4 text-primary me-3"></i>

                            <div>
                                <h5 className="fw-bold mb-0">Inventory Settings</h5>
                                <small className="text-muted">
                                    Configure inventory alerts
                                </small>
                            </div>
                        </div>

                        <div className="mb-3">
                            <label className="form-label fw-semibold">
                                Low Stock Threshold
                            </label>

                            <input
                                type="number"
                                className="form-control"
                                min="1"
                                value={settings.lowStockThreshold}
                                onChange={(e) =>
                                    handleChange('lowStockThreshold', e.target.value)
                                }
                                required
                            />

                            <small className="text-muted">
                                Products with stock at or below this quantity
                                should be considered low stock.
                            </small>
                        </div>

                    </div>
                </div>

                {/* Order Settings */}
                <div className="card border-0 shadow-sm mb-4">
                    <div className="card-body p-4">

                        <div className="d-flex align-items-center mb-3">
                            <i className="bi bi-cart-check fs-4 text-primary me-3"></i>

                            <div>
                                <h5 className="fw-bold mb-0">Order Settings</h5>
                                <small className="text-muted">
                                    Configure default order preferences
                                </small>
                            </div>
                        </div>

                        <div className="mb-3">
                            <label className="form-label fw-semibold">
                                Default Order Status
                            </label>

                            <select
                                className="form-select"
                                value={settings.defaultOrderStatus}
                                onChange={(e) =>
                                    handleChange('defaultOrderStatus', e.target.value)
                                }
                            >
                                <option value="PLACED">Placed</option>
                                <option value="SHIPPED">Shipped</option>
                                <option value="DELIVERED">Delivered</option>
                                <option value="CANCELLED">Cancelled</option>
                            </select>
                        </div>

                    </div>
                </div>

                {/* About Application */}
                <div className="card border-0 shadow-sm mb-4">
                    <div className="card-body p-4">

                        <div className="d-flex align-items-center mb-3">
                            <i className="bi bi-info-circle fs-4 text-primary me-3"></i>

                            <div>
                                <h5 className="fw-bold mb-0">About Application</h5>
                                <small className="text-muted">
                                    Project information
                                </small>
                            </div>
                        </div>

                        <div className="row g-3">

                            <div className="col-md-6">
                                <small className="text-muted">Application</small>
                                <p className="fw-semibold mb-0">SmartStock</p>
                            </div>

                            <div className="col-md-6">
                                <small className="text-muted">Version</small>
                                <p className="fw-semibold mb-0">1.0.0</p>
                            </div>

                            <div className="col-md-6">
                                <small className="text-muted">Backend</small>
                                <p className="fw-semibold mb-0">Java + Spring Boot</p>
                            </div>

                            <div className="col-md-6">
                                <small className="text-muted">Frontend</small>
                                <p className="fw-semibold mb-0">React + Bootstrap</p>
                            </div>

                            <div className="col-md-6">
                                <small className="text-muted">Database</small>
                                <p className="fw-semibold mb-0">Oracle SQL</p>
                            </div>

                        </div>

                    </div>
                </div>

                {/* Action Buttons */}
                <div className="d-flex flex-wrap gap-2 mb-4">

                    <button
                        type="submit"
                        className="btn btn-primary"
                    >
                        <i className="bi bi-save me-2"></i>
                        Save Settings
                    </button>

                    <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={handleReset}
                    >
                        <i className="bi bi-arrow-counterclockwise me-2"></i>
                        Reset
                    </button>

                </div>

            </form>

        </div>
    );
}

export default Settings;

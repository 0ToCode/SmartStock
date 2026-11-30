
import { useState } from 'react';
import { API_BASE_URL, getErrorMessage } from '../utils/helpers';

function AddCustomer({ onCustomerAdded, onCancel }) {

    const [formData, setFormData] = useState({
        customerName: '',
        email: '',
        phone: '',
        address: ''
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            setError('');
            setSuccess('');

            const response = await fetch(`${API_BASE_URL}/api/customers`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            if (!response.ok) {
                const data = await response.json().catch(() => null);

                throw new Error(
                    data?.message ||
                    data?.error ||
                    'Unable to add customer.'
                );
            }

            setSuccess('Customer added successfully!');

            setFormData({
                customerName: '',
                email: '',
                phone: '',
                address: ''
            });

            if (onCustomerAdded) {
                onCustomerAdded();
            }

        } catch (err) {
            setError(getErrorMessage(err, 'Unable to add customer.'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="sk-card p-3 p-md-4 mb-4">

            <h5 className="mb-4">
                <i className="bi bi-person-plus me-2 text-primary"></i>
                Add New Customer
            </h5>

            {error && (
                <div className="alert alert-danger">{error}</div>
            )}

            {success && (
                <div className="alert alert-success">{success}</div>
            )}

            <form onSubmit={handleSubmit}>

                <div className="row g-3">

                    <div className="col-md-6">
                        <label className="form-label">
                            Customer Name *
                        </label>
                        <input
                            type="text"
                            className="form-control"
                            name="customerName"
                            value={formData.customerName}
                            onChange={handleChange}
                            maxLength={100}
                            placeholder="Enter customer name"
                            required
                        />
                    </div>

                    <div className="col-md-6">
                        <label className="form-label">
                            Email *
                        </label>
                        <input
                            type="email"
                            className="form-control"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            maxLength={150}
                            placeholder="Enter email address"
                            required
                        />
                    </div>

                    <div className="col-md-6">
                        <label className="form-label">
                            Phone Number *
                        </label>
                        <input
                            type="tel"
                            className="form-control"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            pattern="[0-9]{10}"
                            maxLength={10}
                            placeholder="Enter 10-digit phone number"
                            title="Phone number must contain exactly 10 digits"
                            required
                        />
                    </div>

                    <div className="col-md-6">
                        <label className="form-label">
                            Address
                        </label>
                        <input
                            type="text"
                            className="form-control"
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            maxLength={300}
                            placeholder="Enter address (optional)"
                        />
                    </div>

                </div>

                <div className="d-flex gap-2 mt-4">

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading}
                    >
                        {loading ? 'Saving...' : 'Save Customer'}
                    </button>

                    <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={onCancel}
                        disabled={loading}
                    >
                        Cancel
                    </button>

                </div>

            </form>

        </div>
    );
}

export default AddCustomer;

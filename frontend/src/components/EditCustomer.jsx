
import { useState } from 'react';
import { API_BASE_URL, getErrorMessage } from '../utils/helpers';

function EditCustomer({ customer, onCustomerUpdated, onCancel }) {

    const [formData, setFormData] = useState({
        customerName: customer.customerName || '',
        email: customer.email || '',
        phone: customer.phone || '',
        address: customer.address || ''
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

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

            const response = await fetch(
                `${API_BASE_URL}/api/customers/${customer.customerId}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                }
            );

            if (!response.ok) {
                const data = await response.json().catch(() => null);

                throw new Error(
                    data?.message ||
                    data?.error ||
                    'Unable to update customer.'
                );
            }

            if (onCustomerUpdated) {
                onCustomerUpdated();
            }

        } catch (err) {
            setError(
                getErrorMessage(err, 'Unable to update customer.')
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="sk-card p-3 p-md-4 mb-4">

            <h5 className="mb-4">
                <i className="bi bi-pencil-square me-2 text-primary"></i>
                Edit Customer
            </h5>

            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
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
                        />
                    </div>

                </div>

                <div className="d-flex gap-2 mt-4">

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading}
                    >
                        {loading ? 'Updating...' : 'Update Customer'}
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

export default EditCustomer;

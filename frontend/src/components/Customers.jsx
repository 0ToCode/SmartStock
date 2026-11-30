
import { useState } from 'react';
import useCustomers from '../hooks/useCustomers';
import AddCustomer from './AddCustomer';
import EditCustomer from './EditCustomer';
import { API_BASE_URL } from '../utils/helpers';

function Customers() {

    const {
        customers,
        loading,
        error,
        reload
    } = useCustomers();

    const [showAddForm, setShowAddForm] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    // Filter customers by name
    const filteredCustomers = customers.filter(customer =>
        customer.customerName
            .toLowerCase()
            .includes(searchTerm.toLowerCase().trim())
    );

    // Refresh customer list after adding
    const handleCustomerAdded = () => {
        setShowAddForm(false);
        reload();
    };

    // Refresh customer list after updating
    const handleCustomerUpdated = () => {
        setEditingCustomer(null);
        reload();
    };

    // Open edit form
    const handleEdit = (customer) => {
        setShowAddForm(false);
        setEditingCustomer(customer);
    };

    // Delete customer
    const handleDelete = async (customer) => {

        const confirmed = window.confirm(
            `Are you sure you want to delete "${customer.customerName}"?`
        );

        if (!confirmed) return;

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/customers/${customer.customerId}`,
                {
                    method: 'DELETE'
                }
            );

            if (!response.ok) {
                const data = await response.json().catch(() => null);

                throw new Error(
                    data?.message ||
                    data?.error ||
                    'Unable to delete customer.'
                );
            }

            window.alert('Customer deleted successfully!');
            reload();

        } catch (error) {
            window.alert(error.message || 'Something went wrong.');
        }
    };

    return (
        <div className="sk-card p-3 p-md-4">

            {/* Page Header */}
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">

                <div>
                    <h2 className="sk-section-title">
                        <i className="bi bi-people me-2 text-primary"></i>
                        Customers
                    </h2>

                    <p className="sk-section-subtitle">
                        Manage your customers and their information
                    </p>

                    {/* Total Customers Count */}
                    <div className="mt-2">
                        <span className="badge bg-primary px-3 py-2">
                            <i className="bi bi-people me-2"></i>
                            Total Customers: {customers.length}
                        </span>
                    </div>

                    {/* Customer Search */}
                    <div className="mt-3" style={{ maxWidth: '350px' }}>
                        <div className="input-group">

                            <span className="input-group-text">
                                <i className="bi bi-search"></i>
                            </span>

                            <input
                                type="text"
                                className="form-control"
                                placeholder="Search customers by name..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />

                            {searchTerm && (
                                <button
                                    className="btn btn-outline-secondary"
                                    onClick={() => setSearchTerm('')}
                                >
                                    <i className="bi bi-x-lg"></i>
                                </button>
                            )}

                        </div>
                    </div>
                </div>

                <div className="d-flex gap-2 flex-wrap">

                    <button
                        className="btn btn-outline-primary"
                        onClick={reload}
                        disabled={loading}
                    >
                        <i className="bi bi-arrow-clockwise me-2"></i>
                        Refresh
                    </button>

                    <button
                        className="btn btn-primary"
                        onClick={() => {
                            setEditingCustomer(null);
                            setShowAddForm(previous => !previous);
                        }}
                    >
                        <i className="bi bi-person-plus me-2"></i>
                        Add Customer
                    </button>

                </div>

            </div>

            {/* Add Customer Form */}
            {showAddForm && (
                <AddCustomer
                    onCustomerAdded={handleCustomerAdded}
                    onCancel={() => setShowAddForm(false)}
                />
            )}

            {/* Edit Customer Form */}
            {editingCustomer && (
                <EditCustomer
                    customer={editingCustomer}
                    onCustomerUpdated={handleCustomerUpdated}
                    onCancel={() => setEditingCustomer(null)}
                />
            )}

            {/* Loading */}
            {loading ? (

                <div className="text-center py-5">
                    <div className="spinner-border text-primary"></div>
                    <p className="text-muted mt-3">
                        Loading customers...
                    </p>
                </div>

            ) : error ? (

                /* Error */
                <div className="alert alert-danger">
                    {error}

                    <button
                        className="btn btn-sm btn-outline-danger ms-3"
                        onClick={reload}
                    >
                        Retry
                    </button>
                </div>

            ) : customers.length === 0 ? (

                /* Empty State */
                <div className="text-center py-5">
                    <i className="bi bi-people fs-1 text-muted"></i>

                    <h5 className="mt-3">
                        No Customers Found
                    </h5>

                    <p className="text-muted">
                        There are no customers available yet.
                    </p>
                </div>

            ) : filteredCustomers.length === 0 ? (

                /* No Search Results */
                <div className="text-center py-5">
                    <i className="bi bi-search fs-1 text-muted"></i>

                    <h5 className="mt-3">
                        No Matching Customers
                    </h5>

                    <p className="text-muted">
                        Try searching with a different customer name.
                    </p>

                    <button
                        className="btn btn-outline-primary"
                        onClick={() => setSearchTerm('')}
                    >
                        Clear Search
                    </button>
                </div>

            ) : (

                /* Customers Table */
                <div className="table-responsive">

                    <table className="table table-hover align-middle">

                        <thead>
                            <tr>
                                <th>Customer ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Address</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {filteredCustomers.map(customer => (

                                <tr key={customer.customerId}>

                                    <td>{customer.customerId}</td>

                                    <td className="fw-semibold">
                                        {customer.customerName}
                                    </td>

                                    <td>{customer.email}</td>

                                    <td>{customer.phone}</td>

                                    <td>{customer.address || 'N/A'}</td>

                                    <td>
                                        <div className="d-flex gap-2">

                                            <button
                                                className="btn btn-sm btn-outline-primary"
                                                onClick={() => handleEdit(customer)}
                                            >
                                                <i className="bi bi-pencil-square me-1"></i>
                                                Edit
                                            </button>

                                            <button
                                                className="btn btn-sm btn-outline-danger"
                                                onClick={() => handleDelete(customer)}
                                            >
                                                <i className="bi bi-trash me-1"></i>
                                                Delete
                                            </button>

                                        </div>
                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            )}

        </div>
    );
}

export default Customers;

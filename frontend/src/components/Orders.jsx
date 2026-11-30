
import { useState } from 'react';

import useOrders from '../hooks/useOrders';
import useCustomers from '../hooks/useCustomers';
import useProducts from '../hooks/useProducts';

import { API_BASE_URL } from '../utils/helpers';

function Orders() {

    const {
        orders,
        loading,
        error,
        reload
    } = useOrders();

    const {
        customers,
        loading: customersLoading
    } = useCustomers();

    const {
        products,
        loading: productsLoading,
        reload: reloadProducts
    } = useProducts();

    // Create order form states
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [customerId, setCustomerId] = useState('');

    // Multiple product states
    const [orderItems, setOrderItems] = useState([
        { productId: '', quantity: 1 }
    ]);

    // Order creation states
    const [creating, setCreating] = useState(false);
    const [formError, setFormError] = useState('');
    const [formSuccess, setFormSuccess] = useState('');

    // Order details modal state
    const [selectedOrder, setSelectedOrder] = useState(null);

    // Order status management states
    const [selectedStatus, setSelectedStatus] = useState('');
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [statusError, setStatusError] = useState('');
    const [statusSuccess, setStatusSuccess] = useState('');

    // Delete order states
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState('');
    const [orderToDelete, setOrderToDelete] = useState(null);

    // Order search and filter states
    const [searchOrderId, setSearchOrderId] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [customerFilter, setCustomerFilter] = useState('ALL');

    // Available order statuses
    const availableStatuses = [
        'PLACED',
        'SHIPPED',
        'DELIVERED',
        'CANCELLED'
    ];

    // Read default order status from Settings
    const getDefaultOrderStatus = () => {

        try {
            const savedSettings = localStorage.getItem('smartstock-settings');

            if (savedSettings) {
                const settings = JSON.parse(savedSettings);

                if (availableStatuses.includes(settings.defaultOrderStatus)) {
                    return settings.defaultOrderStatus;
                }
            }

        } catch (error) {
            console.error('Unable to read default order status:', error);
        }

        return 'PLACED';
    };

    // Format currency
    const formatCurrency = (amount) => {

        return '₹' + Number(amount || 0).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

    };

    // Get customer name
    const getCustomerName = (id) => {

        const customer = customers.find(
            (c) => Number(c.customerId) === Number(id)
        );

        return customer
            ? customer.customerName
            : `Customer #${id}`;

    };

    // Get unique order statuses
    const orderStatuses = [
        ...new Set(
            orders
                .map((order) => order.status)
                .filter(Boolean)
        )
    ];

    // Filter orders
    const filteredOrders = orders.filter((order) => {

        const matchesOrderId = String(order.orderId)
            .toLowerCase()
            .includes(searchOrderId.trim().toLowerCase());

        const matchesStatus =
            statusFilter === 'ALL' ||
            String(order.status).toUpperCase() === statusFilter.toUpperCase();

        const matchesCustomer =
            customerFilter === 'ALL' ||
            Number(order.customerId) === Number(customerFilter);

        return (
            matchesOrderId &&
            matchesStatus &&
            matchesCustomer
        );

    });

    // Reset all filters
    const handleResetFilters = () => {

        setSearchOrderId('');
        setStatusFilter('ALL');
        setCustomerFilter('ALL');

    };

    // Open order details
    const handleViewOrder = (order) => {

        setSelectedOrder(order);
        setSelectedStatus(order.status || 'PLACED');

        setStatusError('');
        setStatusSuccess('');

    };

    // Add another product row
    const handleAddItem = () => {

        setOrderItems([
            ...orderItems,
            { productId: '', quantity: 1 }
        ]);

        setFormError('');

    };

    // Update product or quantity
    const handleItemChange = (index, field, value) => {

        const updatedItems = [...orderItems];

        updatedItems[index] = {
            ...updatedItems[index],
            [field]: value
        };

        setOrderItems(updatedItems);
        setFormError('');

    };

    // Remove product row
    const handleRemoveItem = (index) => {

        const updatedItems = orderItems.filter(
            (_, itemIndex) => itemIndex !== index
        );

        setOrderItems(updatedItems);
        setFormError('');

    };

    // Calculate estimated order total
    const estimatedTotal = orderItems.reduce((total, item) => {

        const product = products.find(
            (p) => Number(p.productId) === Number(item.productId)
        );

        if (!product) {
            return total;
        }

        return total + (
            Number(product.price || 0) *
            Number(item.quantity || 0)
        );

    }, 0);

    // Create Order Function
    const handleCreateOrder = async () => {

        try {

            setCreating(true);
            setFormError('');
            setFormSuccess('');

            if (!customerId) {
                throw new Error('Please select a customer.');
            }

            if (orderItems.length === 0) {
                throw new Error('Please add at least one product.');
            }

            const hasInvalidItem = orderItems.some((item) => {

                return (
                    !item.productId ||
                    !Number.isInteger(Number(item.quantity)) ||
                    Number(item.quantity) < 1
                );

            });

            if (hasInvalidItem) {
                throw new Error('Please select valid products and quantities.');
            }

            // Prevent selecting the same product twice
            const selectedProductIds = orderItems.map(
                (item) => Number(item.productId)
            );

            if (
                new Set(selectedProductIds).size !==
                selectedProductIds.length
            ) {
                throw new Error('Please select each product only once.');
            }

            // Get saved default order status
            const defaultOrderStatus = getDefaultOrderStatus();

            const response = await fetch(
                `${API_BASE_URL}/api/orders`,
                {
                    method: 'POST',

                    headers: {
                        'Content-Type': 'application/json'
                    },

                    body: JSON.stringify({

                        customerId: Number(customerId),

                        status: defaultOrderStatus,

                        items: orderItems.map((item) => ({
                            productId: Number(item.productId),
                            quantity: Number(item.quantity)
                        }))

                    })
                }
            );

            if (!response.ok) {

                const message = await response.text();

                throw new Error(
                    message || 'Unable to create order.'
                );

            }

            // Reset form
            setCustomerId('');

            setOrderItems([
                { productId: '', quantity: 1 }
            ]);

            // Refresh orders and products
            await Promise.all([
                reload(),
                reloadProducts()
            ]);

            setShowCreateForm(false);

            setFormSuccess('Order created successfully!');

        } catch (err) {

            setFormError(err.message);

        } finally {

            setCreating(false);

        }

    };

    // Update Order Status Function
    const handleUpdateOrderStatus = async () => {

        if (!selectedOrder || !selectedStatus) {
            return;
        }

        if (selectedStatus === selectedOrder.status) {
            return;
        }

        try {

            setUpdatingStatus(true);
            setStatusError('');
            setStatusSuccess('');

            const response = await fetch(
                `${API_BASE_URL}/api/orders/${selectedOrder.orderId}/status?status=${encodeURIComponent(selectedStatus)}`,
                {
                    method: 'PUT'
                }
            );

            if (!response.ok) {

                const message = await response.text();

                throw new Error(
                    message || 'Failed to update order status.'
                );

            }

            const updatedOrder = await response.json();

            setSelectedOrder(updatedOrder);
            setSelectedStatus(updatedOrder.status);

            await Promise.all([
                reload(),
                reloadProducts()
            ]);

            setStatusSuccess('Order status updated successfully!');

        } catch (err) {

            setStatusError(err.message);

        } finally {

            setUpdatingStatus(false);

        }

    };

    // Delete Order Function
    const handleDeleteOrder = async () => {

        if (!orderToDelete) {
            return;
        }

        try {

            setDeleting(true);
            setDeleteError('');

            const response = await fetch(
                `${API_BASE_URL}/api/orders/${orderToDelete.orderId}`,
                {
                    method: 'DELETE'
                }
            );

            if (!response.ok) {

                const message = await response.text();

                throw new Error(
                    message || 'Unable to delete order.'
                );

            }

            setOrderToDelete(null);

            if (
                selectedOrder &&
                selectedOrder.orderId === orderToDelete.orderId
            ) {
                setSelectedOrder(null);
            }

            await Promise.all([
                reload(),
                reloadProducts()
            ]);

        } catch (err) {

            setDeleteError(err.message);

        } finally {

            setDeleting(false);

        }

    };

    return (

        <div className="sk-card p-3 p-md-4">

            {/* Page Header */}
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">

                <div>
                    <h2 className="sk-section-title">
                        <i className="bi bi-receipt me-2 text-primary"></i>
                        Orders
                    </h2>

                    <p className="sk-section-subtitle">
                        Manage customer orders and track sales
                    </p>
                </div>

                <div className="d-flex gap-2 flex-wrap">

                    <button
                        className="btn btn-primary"
                        onClick={() => {
                            setShowCreateForm(!showCreateForm);
                            setFormError('');
                            setFormSuccess('');
                        }}
                    >
                        <i className="bi bi-plus-circle me-2"></i>
                        Create Order
                    </button>

                    <button
                        className="btn btn-outline-primary"
                        onClick={() => {
                            reload();
                            reloadProducts();
                        }}
                        disabled={loading}
                    >
                        <i className="bi bi-arrow-clockwise me-2"></i>
                        Refresh
                    </button>

                </div>

            </div>

            {/* Success Message */}
            {formSuccess && (
                <div className="alert alert-success alert-dismissible fade show">
                    <i className="bi bi-check-circle me-2"></i>
                    {formSuccess}

                    <button
                        type="button"
                        className="btn-close"
                        onClick={() => setFormSuccess('')}
                    ></button>
                </div>
            )}

            {/* Create Order Form */}
            {showCreateForm && (

                <div className="border rounded p-3 p-md-4 mb-4">

                    <h5 className="mb-3">
                        <i className="bi bi-cart-plus me-2"></i>
                        Create New Order
                    </h5>

                    {formError && (
                        <div className="alert alert-danger">
                            {formError}
                        </div>
                    )}

                    {/* Customer Selection */}
                    <div className="mb-4">

                        <label className="form-label fw-semibold">
                            Select Customer
                        </label>

                        <select
                            className="form-select"
                            value={customerId}
                            onChange={(e) => setCustomerId(e.target.value)}
                            disabled={creating || customersLoading}
                        >
                            <option value="">Choose Customer</option>

                            {customers.map((customer) => (
                                <option
                                    key={customer.customerId}
                                    value={customer.customerId}
                                >
                                    {customer.customerName} - {customer.email}
                                </option>
                            ))}
                        </select>

                        {!customersLoading && customers.length === 0 && (
                            <small className="text-danger">
                                No customers available. Please add a customer first.
                            </small>
                        )}

                    </div>

                    {/* Product Selection */}
                    <div className="d-flex justify-content-between align-items-center mb-3">

                        <h6 className="mb-0">Order Products</h6>

                        <button
                            type="button"
                            className="btn btn-sm btn-outline-primary"
                            onClick={handleAddItem}
                            disabled={creating || productsLoading}
                        >
                            <i className="bi bi-plus-circle me-1"></i>
                            Add Product
                        </button>

                    </div>

                    {orderItems.map((item, index) => (

                        <div className="row g-3 align-items-end mb-3" key={index}>

                            <div className="col-md-6">

                                <label className="form-label">
                                    Product {index + 1}
                                </label>

                                <select
                                    className="form-select"
                                    value={item.productId}
                                    onChange={(e) => handleItemChange(
                                        index,
                                        'productId',
                                        e.target.value
                                    )}
                                    disabled={creating || productsLoading}
                                >
                                    <option value="">Choose Product</option>

                                    {products.map((product) => (
                                        <option
                                            key={product.productId}
                                            value={product.productId}
                                            disabled={orderItems.some(
                                                (otherItem, otherIndex) =>
                                                    otherIndex !== index &&
                                                    Number(otherItem.productId) === Number(product.productId) &&
                                                    otherItem.productId !== ''
                                            )}
                                        >
                                            {product.productName}
                                        </option>
                                    ))}
                                </select>

                            </div>

                            <div className="col-md-3">

                                <label className="form-label">Quantity</label>

                                <input
                                    type="number"
                                    className="form-control"
                                    min="1"
                                    step="1"
                                    value={item.quantity}
                                    onChange={(e) => handleItemChange(
                                        index,
                                        'quantity',
                                        e.target.value
                                    )}
                                    disabled={creating}
                                />

                            </div>

                            <div className="col-md-3">

                                <button
                                    type="button"
                                    className="btn btn-outline-danger w-100"
                                    onClick={() => handleRemoveItem(index)}
                                    disabled={creating || orderItems.length === 1}
                                >
                                    <i className="bi bi-trash me-1"></i>
                                    Remove
                                </button>

                            </div>

                        </div>

                    ))}

                    {!productsLoading && products.length === 0 && (
                        <div className="alert alert-warning">
                            No products available. Please add a product first.
                        </div>
                    )}

                    {/* Default Order Status Preview */}
                    <div className="alert alert-info mt-3">
                        <i className="bi bi-info-circle me-2"></i>
                        New order default status: <strong>{getDefaultOrderStatus()}</strong>
                        <div className="small mt-1">
                            You can change this preference in Settings.
                        </div>
                    </div>

                    {/* Estimated Total */}
                    <div className="border rounded p-3 mt-4">

                        <div className="d-flex justify-content-between align-items-center">

                            <span className="fw-semibold">
                                Estimated Order Total
                            </span>

                            <h5 className="text-primary mb-0">
                                {formatCurrency(estimatedTotal)}
                            </h5>

                        </div>

                        <small className="text-muted">
                            Final amount is calculated by the backend.
                        </small>

                    </div>

                    {/* Form Buttons */}
                    <div className="d-flex gap-2 mt-4 flex-wrap">

                        <button
                            className="btn btn-success"
                            onClick={handleCreateOrder}
                            disabled={
                                creating ||
                                !customerId ||
                                productsLoading ||
                                orderItems.length === 0 ||
                                orderItems.some((item) =>
                                    !item.productId ||
                                    !Number.isInteger(Number(item.quantity)) ||
                                    Number(item.quantity) < 1
                                )
                            }
                        >
                            {creating ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2"></span>
                                    Creating...
                                </>
                            ) : (
                                <>
                                    <i className="bi bi-check-circle me-2"></i>
                                    Create Order
                                </>
                            )}
                        </button>

                        <button
                            className="btn btn-outline-secondary"
                            onClick={() => {
                                setShowCreateForm(false);
                                setFormError('');
                            }}
                            disabled={creating}
                        >
                            Cancel
                        </button>

                    </div>

                </div>

            )}

            {/* Customer and Product Statistics */}
            <div className="row g-3 mb-4">

                <div className="col-md-6">
                    <div className="border rounded p-3">
                        <div className="text-muted small">Available Customers</div>
                        <h4 className="mb-0">
                            {customersLoading ? '...' : customers.length}
                        </h4>
                    </div>
                </div>

                <div className="col-md-6">
                    <div className="border rounded p-3">
                        <div className="text-muted small">Available Products</div>
                        <h4 className="mb-0">
                            {productsLoading ? '...' : products.length}
                        </h4>
                    </div>
                </div>

            </div>

            {/* Orders Loading */}
            {loading && (
                <div className="text-center py-5">
                    <div className="spinner-border text-primary"></div>
                    <p className="text-muted mt-3">Loading orders...</p>
                </div>
            )}

            {/* Orders Error */}
            {!loading && error && (
                <div className="alert alert-danger">{error}</div>
            )}

            {/* Empty Orders */}
            {!loading && !error && orders.length === 0 && (
                <div className="text-center py-5">
                    <i className="bi bi-receipt fs-1 text-muted"></i>
                    <h5 className="mt-3">No Orders Found</h5>
                    <p className="text-muted">
                        Create your first order to see it here.
                    </p>
                </div>
            )}

            {/* Orders Table */}
            {!loading && !error && orders.length > 0 && (

                <>

                    <div className="mb-3">
                        <span className="badge bg-primary">
                            Total Orders: {orders.length}
                        </span>
                    </div>

                    {/* Search and Filters */}
                    <div className="border rounded p-3 mb-4">

                        <h6 className="mb-3">
                            <i className="bi bi-funnel me-2"></i>
                            Search and Filter Orders
                        </h6>

                        <div className="row g-3 align-items-end">

                            <div className="col-md-4">
                                <label className="form-label">Search Order ID</label>
                                <input
                                    type="search"
                                    className="form-control"
                                    placeholder="Enter Order ID..."
                                    value={searchOrderId}
                                    onChange={(e) => setSearchOrderId(e.target.value)}
                                />
                            </div>

                            <div className="col-md-3">
                                <label className="form-label">Filter by Status</label>
                                <select
                                    className="form-select"
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                >
                                    <option value="ALL">All Statuses</option>

                                    {orderStatuses.map((status) => (
                                        <option key={status} value={status}>
                                            {status}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-md-3">
                                <label className="form-label">Filter by Customer</label>
                                <select
                                    className="form-select"
                                    value={customerFilter}
                                    onChange={(e) => setCustomerFilter(e.target.value)}
                                >
                                    <option value="ALL">All Customers</option>

                                    {customers.map((customer) => (
                                        <option
                                            key={customer.customerId}
                                            value={customer.customerId}
                                        >
                                            {customer.customerName}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-md-2">
                                <button
                                    className="btn btn-outline-secondary w-100"
                                    onClick={handleResetFilters}
                                >
                                    <i className="bi bi-arrow-counterclockwise me-1"></i>
                                    Reset
                                </button>
                            </div>

                        </div>

                    </div>

                    <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                        <span className="text-muted small">
                            Showing {filteredOrders.length} of {orders.length} orders
                        </span>
                    </div>

                    {filteredOrders.length === 0 && (
                        <div className="text-center py-5 border rounded">
                            <i className="bi bi-search fs-1 text-muted"></i>
                            <h5 className="mt-3">No Matching Orders Found</h5>
                            <p className="text-muted">
                                Try changing your search or filter options.
                            </p>
                            <button
                                className="btn btn-outline-primary"
                                onClick={handleResetFilters}
                            >
                                <i className="bi bi-arrow-counterclockwise me-2"></i>
                                Reset Filters
                            </button>
                        </div>
                    )}

                    {filteredOrders.length > 0 && (
                        <div className="table-responsive">

                            <table className="table table-hover align-middle">

                                <thead className="table-light">
                                    <tr>
                                        <th>Order ID</th>
                                        <th>Customer</th>
                                        <th>Order Date</th>
                                        <th>Items</th>
                                        <th>Total Amount</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {filteredOrders.map((order) => (

                                        <tr key={order.orderId}>

                                            <td>#{order.orderId}</td>

                                            <td>{getCustomerName(order.customerId)}</td>

                                            <td>
                                                {order.orderDate
                                                    ? new Date(order.orderDate).toLocaleDateString('en-IN')
                                                    : '-'}
                                            </td>

                                            <td>{order.items?.length || 0}</td>

                                            <td className="fw-semibold">
                                                {formatCurrency(order.totalAmount)}
                                            </td>

                                            <td>
                                                <span className={`badge ${
                                                    order.status === 'CANCELLED'
                                                        ? 'bg-danger'
                                                        : order.status === 'DELIVERED'
                                                            ? 'bg-success'
                                                            : order.status === 'SHIPPED'
                                                                ? 'bg-info text-dark'
                                                                : 'bg-warning text-dark'
                                                }`}>
                                                    {order.status}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="d-flex gap-2">

                                                    <button
                                                        className="btn btn-sm btn-outline-primary"
                                                        onClick={() => handleViewOrder(order)}
                                                    >
                                                        <i className="bi bi-eye me-1"></i>
                                                        View
                                                    </button>

                                                    <button
                                                        className="btn btn-sm btn-outline-danger"
                                                        onClick={() => {
                                                            setOrderToDelete(order);
                                                            setDeleteError('');
                                                        }}
                                                        disabled={deleting}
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

                </>

            )}

            {/* Order Details Modal */}
            {selectedOrder && (

                <div
                    className="modal d-block"
                    tabIndex="-1"
                    role="dialog"
                    style={{
                        backgroundColor: 'rgba(0, 0, 0, 0.55)',
                        zIndex: 1055
                    }}
                    onClick={(e) => {
                        if (e.target === e.currentTarget && !updatingStatus) {
                            setSelectedOrder(null);
                        }
                    }}
                >

                    <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">

                        <div className="modal-content">

                            <div className="modal-header">

                                <div>
                                    <h5 className="modal-title">
                                        <i className="bi bi-receipt me-2 text-primary"></i>
                                        Order Details
                                    </h5>

                                    <small className="text-muted">
                                        Order #{selectedOrder.orderId}
                                    </small>
                                </div>

                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={() => setSelectedOrder(null)}
                                    disabled={updatingStatus}
                                ></button>

                            </div>

                            <div className="modal-body">

                                {/* Order Information */}
                                <div className="row g-3 mb-4">

                                    <div className="col-md-6">
                                        <div className="border rounded p-3 h-100">
                                            <small className="text-muted">Customer</small>
                                            <h6 className="mb-0 mt-1">
                                                {getCustomerName(selectedOrder.customerId)}
                                            </h6>
                                            <small className="text-muted">
                                                Customer ID: {selectedOrder.customerId}
                                            </small>
                                        </div>
                                    </div>

                                    <div className="col-md-6">
                                        <div className="border rounded p-3 h-100">
                                            <small className="text-muted">Order Date</small>
                                            <h6 className="mb-0 mt-1">
                                                {selectedOrder.orderDate
                                                    ? new Date(selectedOrder.orderDate).toLocaleString('en-IN')
                                                    : '-'}
                                            </h6>
                                        </div>
                                    </div>

                                    <div className="col-md-6">
                                        <div className="border rounded p-3 h-100">
                                            <small className="text-muted">Order Status</small>
                                            <div className="mt-2">
                                                <span className={`badge ${
                                                    selectedOrder.status === 'CANCELLED'
                                                        ? 'bg-danger'
                                                        : selectedOrder.status === 'DELIVERED'
                                                            ? 'bg-success'
                                                            : selectedOrder.status === 'SHIPPED'
                                                                ? 'bg-info text-dark'
                                                                : 'bg-warning text-dark'
                                                }`}>
                                                    {selectedOrder.status}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="col-md-6">
                                        <div className="border rounded p-3 h-100">
                                            <small className="text-muted">Total Products</small>
                                            <h6 className="mb-0 mt-1">
                                                {selectedOrder.items?.length || 0}
                                            </h6>
                                        </div>
                                    </div>

                                </div>

                                {/* Order Status Management */}
                                <div className="border rounded p-3 mb-4">

                                    <h6 className="mb-3">
                                        <i className="bi bi-arrow-repeat me-2"></i>
                                        Update Order Status
                                    </h6>

                                    {statusSuccess && (
                                        <div className="alert alert-success">
                                            <i className="bi bi-check-circle me-2"></i>
                                            {statusSuccess}
                                        </div>
                                    )}

                                    {statusError && (
                                        <div className="alert alert-danger">
                                            <i className="bi bi-exclamation-circle me-2"></i>
                                            {statusError}
                                        </div>
                                    )}

                                    {selectedOrder.status === 'CANCELLED' ? (

                                        <div className="alert alert-warning mb-0">
                                            This order has been cancelled. Its status cannot be changed.
                                        </div>

                                    ) : (

                                        <>
                                            <label className="form-label">
                                                Select New Status
                                            </label>

                                            <div className="d-flex gap-2 flex-wrap">

                                                <select
                                                    className="form-select"
                                                    style={{ maxWidth: '250px' }}
                                                    value={selectedStatus}
                                                    onChange={(e) => {
                                                        setSelectedStatus(e.target.value);
                                                        setStatusError('');
                                                        setStatusSuccess('');
                                                    }}
                                                    disabled={updatingStatus}
                                                >
                                                    {availableStatuses.map((status) => (
                                                        <option
                                                            key={status}
                                                            value={status}
                                                            disabled={
                                                                selectedOrder.status === 'DELIVERED' &&
                                                                status === 'CANCELLED'
                                                            }
                                                        >
                                                            {status}
                                                        </option>
                                                    ))}
                                                </select>

                                                <button
                                                    className="btn btn-primary"
                                                    onClick={handleUpdateOrderStatus}
                                                    disabled={
                                                        updatingStatus ||
                                                        selectedStatus === selectedOrder.status
                                                    }
                                                >
                                                    {updatingStatus ? (
                                                        <>
                                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                                            Updating...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <i className="bi bi-check-circle me-2"></i>
                                                            Save Changes
                                                        </>
                                                    )}
                                                </button>

                                            </div>

                                            <small className="text-muted d-block mt-2">
                                                Cancelling an order automatically restores its product stock.
                                            </small>
                                        </>

                                    )}

                                </div>

                                {/* Ordered Products */}
                                <h6 className="mb-3">
                                    <i className="bi bi-box-seam me-2"></i>
                                    Ordered Products
                                </h6>

                                <div className="table-responsive">

                                    <table className="table table-bordered align-middle">

                                        <thead className="table-light">
                                            <tr>
                                                <th>Product</th>
                                                <th>Quantity</th>
                                                <th>Price</th>
                                                <th>Subtotal</th>
                                            </tr>
                                        </thead>

                                        <tbody>

                                            {selectedOrder.items?.map((item, index) => (
                                                <tr key={`${item.productId}-${index}`}>
                                                    <td>
                                                        <div className="fw-semibold">
                                                            {item.productName || `Product #${item.productId}`}
                                                        </div>
                                                        <small className="text-muted">
                                                            ID: {item.productId}
                                                        </small>
                                                    </td>
                                                    <td>{item.quantity}</td>
                                                    <td>{formatCurrency(item.price)}</td>
                                                    <td className="fw-semibold">
                                                        {formatCurrency(item.subtotal)}
                                                    </td>
                                                </tr>
                                            ))}

                                            {(!selectedOrder.items || selectedOrder.items.length === 0) && (
                                                <tr>
                                                    <td colSpan="4" className="text-center text-muted">
                                                        No product details available.
                                                    </td>
                                                </tr>
                                            )}

                                        </tbody>

                                    </table>

                                </div>

                                {/* Final Total */}
                                <div className="border rounded p-3 mt-3">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <h6 className="mb-0">Final Order Total</h6>
                                        <h5 className="text-primary mb-0">
                                            {formatCurrency(selectedOrder.totalAmount)}
                                        </h5>
                                    </div>
                                </div>

                            </div>

                            <div className="modal-footer">
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => setSelectedOrder(null)}
                                    disabled={updatingStatus}
                                >
                                    Close
                                </button>
                            </div>

                        </div>

                    </div>

                </div>

            )}

            {/* Delete Confirmation Modal */}
            {orderToDelete && (

                <div
                    className="modal d-block"
                    tabIndex="-1"
                    role="dialog"
                    style={{
                        backgroundColor: 'rgba(0, 0, 0, 0.55)',
                        zIndex: 1060
                    }}
                >

                    <div className="modal-dialog modal-dialog-centered">

                        <div className="modal-content">

                            <div className="modal-header">

                                <h5 className="modal-title text-danger">
                                    <i className="bi bi-exclamation-triangle me-2"></i>
                                    Delete Order
                                </h5>

                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={() => setOrderToDelete(null)}
                                    disabled={deleting}
                                ></button>

                            </div>

                            <div className="modal-body">

                                <p>
                                    Are you sure you want to delete Order
                                    <strong> #{orderToDelete.orderId}</strong>?
                                </p>

                                <div className="alert alert-warning mb-0">
                                    {orderToDelete.status === 'CANCELLED'
                                        ? 'This order is already cancelled. Its stock will not be restored again.'
                                        : 'Product stock will be restored after successful deletion.'}
                                </div>

                                {deleteError && (
                                    <div className="alert alert-danger mt-3 mb-0">
                                        {deleteError}
                                    </div>
                                )}

                            </div>

                            <div className="modal-footer">

                                <button
                                    className="btn btn-outline-secondary"
                                    onClick={() => setOrderToDelete(null)}
                                    disabled={deleting}
                                >
                                    Cancel
                                </button>

                                <button
                                    className="btn btn-danger"
                                    onClick={handleDeleteOrder}
                                    disabled={deleting}
                                >
                                    {deleting ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                            Deleting...
                                        </>
                                    ) : (
                                        <>
                                            <i className="bi bi-trash me-2"></i>
                                            Delete Order
                                        </>
                                    )}
                                </button>

                            </div>

                        </div>

                    </div>

                </div>

            )}

        </div>

    );

}

export default Orders;


import { useMemo, useState } from 'react';

import useOrders from '../hooks/useOrders';
import useProducts from '../hooks/useProducts';
import useCustomers from '../hooks/useCustomers';

function Reports() {

    const {
        orders,
        loading: ordersLoading,
        error: ordersError,
        reload: reloadOrders
    } = useOrders();

    const {
        products,
        loading: productsLoading,
        error: productsError,
        reload: reloadProducts
    } = useProducts();

    const {
        customers,
        loading: customersLoading
    } = useCustomers();

    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const formatCurrency = (amount) => {
        return '₹' + Number(amount || 0).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    };

    const formatDate = (date) => {
        if (!date) return '-';

        return new Date(date).toLocaleDateString('en-IN');
    };

    const getCustomerName = (customerId) => {
        const customer = customers.find(
            customer => Number(customer.customerId) === Number(customerId)
        );

        return customer
            ? customer.customerName
            : `Customer #${customerId}`;
    };

    // Exclude cancelled orders from business performance reports.
    const validOrders = useMemo(() => {

        return orders.filter(
            order => String(order.status).toUpperCase() !== 'CANCELLED'
        );

    }, [orders]);

    // Apply date filters.
    const filteredOrders = useMemo(() => {

        return validOrders.filter(order => {

            if (!order.orderDate) return false;

            const orderDate = new Date(order.orderDate);

            if (Number.isNaN(orderDate.getTime())) return false;

            if (startDate) {
                const start = new Date(`${startDate}T00:00:00`);
                if (orderDate < start) return false;
            }

            if (endDate) {
                const end = new Date(`${endDate}T23:59:59.999`);
                if (orderDate > end) return false;
            }

            return true;

        });

    }, [validOrders, startDate, endDate]);

    // Calculate summary statistics.
    const summary = useMemo(() => {

        let revenue = 0;
        let productsSold = 0;

        filteredOrders.forEach(order => {

            revenue += Number(order.totalAmount || 0);

            order.items?.forEach(item => {
                productsSold += Number(item.quantity || 0);
            });

        });

        return {
            totalOrders: filteredOrders.length,
            revenue,
            productsSold,
            averageOrderValue: filteredOrders.length
                ? revenue / filteredOrders.length
                : 0
        };

    }, [filteredOrders]);

    // Product-wise sales report.
    const productSales = useMemo(() => {

        const salesMap = {};

        filteredOrders.forEach(order => {

            order.items?.forEach(item => {

                const key = item.productId ?? item.productName;

                if (!salesMap[key]) {

                    salesMap[key] = {
                        productId: item.productId,
                        productName: item.productName || `Product #${item.productId}`,
                        quantity: 0,
                        revenue: 0
                    };

                }

                salesMap[key].quantity += Number(item.quantity || 0);

                salesMap[key].revenue += Number(
                    item.subtotal ??
                    (Number(item.price || 0) * Number(item.quantity || 0))
                );

            });

        });

        return Object.values(salesMap).sort(
            (a, b) => b.quantity - a.quantity
        );

    }, [filteredOrders]);

    // Inventory valuation report.
    const inventoryReport = useMemo(() => {

        return products.map(product => {

            const quantity = Number(
                product.quantity ?? product.stockQuantity ?? 0
            );

            const price = Number(product.price || 0);

            return {
                productId: product.productId,
                productName: product.productName,
                category: product.category || 'Uncategorized',
                quantity,
                price,
                stockValue: quantity * price
            };

        });

    }, [products]);

    const totalInventoryValue = inventoryReport.reduce(
        (total, product) => total + product.stockValue,
        0
    );

    const totalInventoryUnits = inventoryReport.reduce(
        (total, product) => total + product.quantity,
        0
    );

    // Export data to CSV.
    const exportCSV = (filename, headers, rows) => {

        const escapeCSV = (value) => {
            const text = String(value ?? '');
            return `"${text.replace(/"/g, '""')}"`;
        };

        const csvContent = [
            headers.map(escapeCSV).join(','),
            ...rows.map(row => row.map(escapeCSV).join(','))
        ].join('\n');

        const blob = new Blob(
            ['\uFEFF' + csvContent],
            { type: 'text/csv;charset=utf-8;' }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');

        link.href = url;
        link.download = filename;
        link.click();

        URL.revokeObjectURL(url);

    };

    const exportSalesReport = () => {

        const rows = filteredOrders.map(order => [
            order.orderId,
            getCustomerName(order.customerId),
            formatDate(order.orderDate),
            order.status,
            order.items?.reduce(
                (total, item) => total + Number(item.quantity || 0), 0
            ) || 0,
            order.totalAmount
        ]);

        exportCSV(
            'smartstock-sales-report.csv',
            ['Order ID', 'Customer', 'Order Date', 'Status', 'Products Sold', 'Revenue'],
            rows
        );

    };

    const exportProductReport = () => {

        const rows = productSales.map(product => [
            product.productId,
            product.productName,
            product.quantity,
            product.revenue
        ]);

        exportCSV(
            'smartstock-product-sales-report.csv',
            ['Product ID', 'Product Name', 'Quantity Sold', 'Revenue'],
            rows
        );

    };

    const exportInventoryReport = () => {

        const rows = inventoryReport.map(product => [
            product.productId,
            product.productName,
            product.category,
            product.quantity,
            product.price,
            product.stockValue
        ]);

        exportCSV(
            'smartstock-inventory-report.csv',
            ['Product ID', 'Product Name', 'Category', 'Stock Quantity', 'Selling Price', 'Stock Value'],
            rows
        );

    };

    const resetDateFilters = () => {
        setStartDate('');
        setEndDate('');
    };

    const loading = ordersLoading || productsLoading || customersLoading;

    return (

        <div className="sk-card p-3 p-md-4">

            {/* Header */}
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

                <div>
                    <h2 className="sk-section-title">
                        <i className="bi bi-graph-up-arrow me-2 text-primary"></i>
                        Reports & Analytics
                    </h2>

                    <p className="sk-section-subtitle">
                        Analyze sales, revenue, products and inventory performance
                    </p>
                </div>

                <button
                    className="btn btn-outline-primary"
                    onClick={() => {
                        reloadOrders();
                        reloadProducts();
                    }}
                    disabled={loading}
                >
                    <i className="bi bi-arrow-clockwise me-2"></i>
                    Refresh
                </button>

            </div>

            {/* Loading */}
            {loading && (
                <div className="text-center py-4">
                    <div className="spinner-border text-primary"></div>
                    <p className="text-muted mt-2">Loading reports...</p>
                </div>
            )}

            {/* Errors */}
            {!loading && (ordersError || productsError) && (
                <div className="alert alert-danger">
                    {ordersError && <div>Orders: {ordersError}</div>}
                    {productsError && <div>Products: {productsError}</div>}
                </div>
            )}

            {!loading && !ordersError && !productsError && (

                <>

                    {/* Date Filters */}
                    <div className="border rounded p-3 mb-4">

                        <h6 className="mb-3">
                            <i className="bi bi-calendar-range me-2"></i>
                            Filter Reports by Date
                        </h6>

                        <div className="row g-3 align-items-end">

                            <div className="col-md-4">
                                <label className="form-label">Start Date</label>
                                <input
                                    type="date"
                                    className="form-control"
                                    value={startDate}
                                    max={endDate || undefined}
                                    onChange={e => setStartDate(e.target.value)}
                                />
                            </div>

                            <div className="col-md-4">
                                <label className="form-label">End Date</label>
                                <input
                                    type="date"
                                    className="form-control"
                                    value={endDate}
                                    min={startDate || undefined}
                                    onChange={e => setEndDate(e.target.value)}
                                />
                            </div>

                            <div className="col-md-4">
                                <button
                                    className="btn btn-outline-secondary w-100"
                                    onClick={resetDateFilters}
                                >
                                    <i className="bi bi-arrow-counterclockwise me-2"></i>
                                    Reset Dates
                                </button>
                            </div>

                        </div>

                        <small className="text-muted d-block mt-2">
                            Cancelled orders are excluded from sales and revenue calculations.
                        </small>

                    </div>

                    {/* Summary Cards */}
                    <div className="row g-3 mb-4">

                        <div className="col-md-3">
                            <div className="border rounded p-3 h-100">
                                <div className="text-muted small">Total Sales</div>
                                <h4 className="text-primary mb-0">
                                    {summary.totalOrders}
                                </h4>
                                <small className="text-muted">Valid orders</small>
                            </div>
                        </div>

                        <div className="col-md-3">
                            <div className="border rounded p-3 h-100">
                                <div className="text-muted small">Total Revenue</div>
                                <h4 className="text-success mb-0">
                                    {formatCurrency(summary.revenue)}
                                </h4>
                                <small className="text-muted">From valid orders</small>
                            </div>
                        </div>

                        <div className="col-md-3">
                            <div className="border rounded p-3 h-100">
                                <div className="text-muted small">Products Sold</div>
                                <h4 className="text-info mb-0">
                                    {summary.productsSold}
                                </h4>
                                <small className="text-muted">Total units</small>
                            </div>
                        </div>

                        <div className="col-md-3">
                            <div className="border rounded p-3 h-100">
                                <div className="text-muted small">Average Order Value</div>
                                <h4 className="text-warning mb-0">
                                    {formatCurrency(summary.averageOrderValue)}
                                </h4>
                                <small className="text-muted">Revenue per order</small>
                            </div>
                        </div>

                    </div>

                    {/* Sales Report */}
                    <div className="border rounded p-3 mb-4">

                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                            <h5 className="mb-0">
                                <i className="bi bi-receipt me-2"></i>
                                Sales Report
                            </h5>

                            <button
                                className="btn btn-sm btn-success"
                                onClick={exportSalesReport}
                                disabled={filteredOrders.length === 0}
                            >
                                <i className="bi bi-download me-2"></i>
                                Export CSV
                            </button>
                        </div>

                        <div className="table-responsive">
                            <table className="table table-hover align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>Order ID</th>
                                        <th>Customer</th>
                                        <th>Date</th>
                                        <th>Status</th>
                                        <th>Items</th>
                                        <th>Revenue</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredOrders.map(order => (
                                        <tr key={order.orderId}>
                                            <td>#{order.orderId}</td>
                                            <td>{getCustomerName(order.customerId)}</td>
                                            <td>{formatDate(order.orderDate)}</td>
                                            <td>
                                                <span className="badge bg-success">
                                                    {order.status}
                                                </span>
                                            </td>
                                            <td>
                                                {order.items?.reduce(
                                                    (total, item) => total + Number(item.quantity || 0), 0
                                                ) || 0}
                                            </td>
                                            <td className="fw-semibold">
                                                {formatCurrency(order.totalAmount)}
                                            </td>
                                        </tr>
                                    ))}

                                    {filteredOrders.length === 0 && (
                                        <tr>
                                            <td colSpan="6" className="text-center text-muted py-4">
                                                No sales found for the selected dates.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                    </div>

                    {/* Product Sales Report */}
                    <div className="border rounded p-3 mb-4">

                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                            <h5 className="mb-0">
                                <i className="bi bi-box-seam me-2"></i>
                                Product-wise Sales Report
                            </h5>

                            <button
                                className="btn btn-sm btn-success"
                                onClick={exportProductReport}
                                disabled={productSales.length === 0}
                            >
                                <i className="bi bi-download me-2"></i>
                                Export CSV
                            </button>
                        </div>

                        <div className="table-responsive">
                            <table className="table table-hover align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>Product ID</th>
                                        <th>Product Name</th>
                                        <th>Quantity Sold</th>
                                        <th>Revenue</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {productSales.map(product => (
                                        <tr key={product.productId}>
                                            <td>{product.productId}</td>
                                            <td>{product.productName}</td>
                                            <td>{product.quantity}</td>
                                            <td className="fw-semibold">
                                                {formatCurrency(product.revenue)}
                                            </td>
                                        </tr>
                                    ))}

                                    {productSales.length === 0 && (
                                        <tr>
                                            <td colSpan="4" className="text-center text-muted py-4">
                                                No product sales found for the selected dates.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                    </div>

                    {/* Inventory Valuation Report */}
                    <div className="border rounded p-3">

                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                            <h5 className="mb-0">
                                <i className="bi bi-boxes me-2"></i>
                                Inventory Valuation Report
                            </h5>

                            <button
                                className="btn btn-sm btn-success"
                                onClick={exportInventoryReport}
                                disabled={inventoryReport.length === 0}
                            >
                                <i className="bi bi-download me-2"></i>
                                Export CSV
                            </button>
                        </div>

                        <div className="row g-3 mb-3">

                            <div className="col-md-6">
                                <div className="bg-light rounded p-3">
                                    <small className="text-muted">Total Inventory Units</small>
                                    <h5 className="mb-0">{totalInventoryUnits}</h5>
                                </div>
                            </div>

                            <div className="col-md-6">
                                <div className="bg-light rounded p-3">
                                    <small className="text-muted">Total Inventory Value</small>
                                    <h5 className="text-success mb-0">
                                        {formatCurrency(totalInventoryValue)}
                                    </h5>
                                </div>
                            </div>

                        </div>

                        <div className="table-responsive">
                            <table className="table table-hover align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>Product ID</th>
                                        <th>Product Name</th>
                                        <th>Category</th>
                                        <th>Stock</th>
                                        <th>Selling Price</th>
                                        <th>Stock Value</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {inventoryReport.map(product => (
                                        <tr key={product.productId}>
                                            <td>{product.productId}</td>
                                            <td>{product.productName}</td>
                                            <td>{product.category}</td>
                                            <td>{product.quantity}</td>
                                            <td>{formatCurrency(product.price)}</td>
                                            <td className="fw-semibold">
                                                {formatCurrency(product.stockValue)}
                                            </td>
                                        </tr>
                                    ))}

                                    {inventoryReport.length === 0 && (
                                        <tr>
                                            <td colSpan="6" className="text-center text-muted py-4">
                                                No inventory products found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <small className="text-muted">
                            Inventory value is estimated using current stock quantity × selling price.
                        </small>

                    </div>

                </>

            )}

        </div>

    );

}

export default Reports;

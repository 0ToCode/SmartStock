
import { useCallback, useEffect, useRef, useState } from 'react';

import StatCard from './StatCard';
import InventoryOverview from './InventoryOverview';
import DashboardCharts from './DashboardCharts';

import useOrders from '../hooks/useOrders';
import useCustomers from '../hooks/useCustomers';

import {
    extractNumber,
    fetchJson,
    formatNumber,
    formatPrice
} from '../utils/helpers';

const STAT_REQUESTS = [
    {
        key: 'products',
        label: 'Products',
        path: '/api/inventory/stats',
        fields: ['totalProducts']
    },
    {
        key: 'customers',
        label: 'Customers',
        path: '/api/customers/stats',
        fields: ['totalCustomers']
    },
    {
        key: 'orders',
        label: 'Orders',
        path: '/api/orders/count',
        fields: ['totalOrders', 'count', 'orderCount']
    },
    {
        key: 'revenue',
        label: 'Revenue',
        path: '/api/orders/revenue',
        fields: ['totalRevenue', 'revenue', 'total']
    }
];

const ORDER_STATUSES = [
    'PLACED',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED'
];

const EMPTY_STATS = {
    products: null,
    customers: null,
    orders: null,
    revenue: null,
    productsSold: null
};

function Dashboard({
    refreshKey,
    products,
    productsLoading,
    productsError,
    onReloadProducts,
    onNavigate
}) {

    const [stats, setStats] = useState(EMPTY_STATS);

    const [statusCounts, setStatusCounts] = useState({});
    const [statusRevenue, setStatusRevenue] = useState({});

    const [loading, setLoading] = useState(true);
    const [failedStats, setFailedStats] = useState([]);

    const abortControllerRef = useRef(null);

    // Orders and customers
    const {
        orders: recentOrders,
        loading: ordersLoading,
        error: ordersError
    } = useOrders();

    const {
        customers
    } = useCustomers();

    // Latest five orders
    const latestOrders = [...recentOrders]
        .sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate))
        .slice(0, 5);

    // Load dashboard statistics
    const loadStats = useCallback(async () => {

        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }

        const controller = new AbortController();
        abortControllerRef.current = controller;

        setLoading(true);

        const requests = [

            ...STAT_REQUESTS.map(request =>
                fetchJson(request.path, controller.signal)
            ),

            fetchJson(
                '/api/orders/products-sold',
                controller.signal
            ),

            ...ORDER_STATUSES.map(status =>
                fetchJson(
                    `/api/orders/status?status=${status}`,
                    controller.signal
                )
            ),

            ...ORDER_STATUSES.map(status =>
                fetchJson(
                    `/api/orders/revenue/status?status=${status}`,
                    controller.signal
                )
            )

        ];

        const results = await Promise.allSettled(requests);

        if (controller.signal.aborted) {
            return;
        }

        const nextStats = { ...EMPTY_STATS };
        const failed = [];

        // Main statistics
        STAT_REQUESTS.forEach((request, index) => {

            const result = results[index];

            let value = null;

            if (result.status === 'fulfilled') {
                value = extractNumber(
                    result.value,
                    request.fields
                );
            }

            if (value === null) {
                failed.push(request.label);
            }

            nextStats[request.key] = value;

        });

        // Products sold
        const productsSoldResult = results[4];

        if (productsSoldResult.status === 'fulfilled') {

            nextStats.productsSold = extractNumber(
                productsSoldResult.value,
                ['totalProductsSold', 'productsSold', 'count', 'total']
            );

        }

        if (nextStats.productsSold === null) {
            failed.push('Products Sold');
        }

        // Orders by status
        const nextStatusCounts = {};

        ORDER_STATUSES.forEach((status, index) => {

            const result = results[5 + index];

            let count = null;

            if (result.status === 'fulfilled') {

                if (Array.isArray(result.value)) {
                    count = result.value.length;
                } else {
                    count = extractNumber(
                        result.value,
                        ['count', 'totalOrders', 'total']
                    );
                }

            }

            nextStatusCounts[status] = count;

            if (count === null) {
                failed.push(`${status} Orders`);
            }

        });

        // Revenue by status
        const nextStatusRevenue = {};

        ORDER_STATUSES.forEach((status, index) => {

            const result = results[9 + index];

            let revenue = null;

            if (result.status === 'fulfilled') {
                revenue = extractNumber(
                    result.value,
                    ['totalRevenue', 'revenue', 'total']
                );
            }

            nextStatusRevenue[status] = revenue;

            if (revenue === null) {
                failed.push(`${status} Revenue`);
            }

        });

        setStats(nextStats);
        setStatusCounts(nextStatusCounts);
        setStatusRevenue(nextStatusRevenue);
        setFailedStats(failed);
        setLoading(false);

    }, []);

    useEffect(() => {

        loadStats();

        return () => {

            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }

        };

    }, [loadStats, refreshKey]);

    // Order status badge colors
    const getStatusBadgeClass = (status) => {

        switch (status) {

            case 'PLACED':
                return 'text-bg-primary';

            case 'SHIPPED':
                return 'text-bg-info';

            case 'DELIVERED':
                return 'text-bg-success';

            case 'CANCELLED':
                return 'text-bg-danger';

            default:
                return 'text-bg-secondary';

        }

    };

    return (

        <>

            {/* Statistics Errors */}
            {failedStats.length > 0 && !loading && (

                <div
                    className="alert alert-danger d-flex flex-wrap align-items-center gap-2"
                    role="alert"
                >

                    <i
                        className="bi bi-exclamation-triangle"
                        aria-hidden="true"
                    ></i>

                    <span>
                        Could not load: {failedStats.join(', ')}.
                        Please check that the backend is running.
                    </span>

                    <button
                        type="button"
                        className="btn btn-outline-danger btn-sm ms-md-auto"
                        onClick={loadStats}
                    >
                        <i className="bi bi-arrow-clockwise me-1"></i>
                        Retry
                    </button>

                </div>

            )}

            {/* Main Statistics Cards */}
            <div className="row g-3 g-xl-4 mb-4">

                <div className="col-12 col-sm-6 col-xl-3">
                    <StatCard
                        title="Total Products"
                        value={formatNumber(stats.products)}
                        icon="bi-box-seam"
                        tone="blue"
                        loading={loading}
                        unavailable={stats.products === null}
                    />
                </div>

                <div className="col-12 col-sm-6 col-xl-3">
                    <StatCard
                        title="Total Customers"
                        value={formatNumber(stats.customers)}
                        icon="bi-people"
                        tone="green"
                        loading={loading}
                        unavailable={stats.customers === null}
                    />
                </div>

                <div className="col-12 col-sm-6 col-xl-3">
                    <StatCard
                        title="Total Orders"
                        value={formatNumber(stats.orders)}
                        icon="bi-cart3"
                        tone="amber"
                        loading={loading}
                        unavailable={stats.orders === null}
                    />
                </div>

                <div className="col-12 col-sm-6 col-xl-3">
                    <StatCard
                        title="Total Revenue"
                        value={formatPrice(stats.revenue)}
                        icon="bi-currency-rupee"
                        tone="violet"
                        loading={loading}
                        unavailable={stats.revenue === null}
                    />
                </div>

                <div className="col-12 col-sm-6 col-xl-3">
                    <StatCard
                        title="Total Products Sold"
                        value={formatNumber(stats.productsSold)}
                        icon="bi-boxes"
                        tone="blue"
                        loading={loading}
                        unavailable={stats.productsSold === null}
                    />
                </div>

            </div>

            {/* Order Statistics */}
            <div className="card border-0 shadow-sm mb-4">

                <div className="card-body p-3 p-md-4">

                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">

                        <div>
                            <h5 className="fw-bold mb-1">
                                Order Statistics
                            </h5>

                            <p className="text-secondary small mb-0">
                                Orders and revenue grouped by status
                            </p>
                        </div>

                        <i className="bi bi-bar-chart-line fs-4 text-primary"></i>

                    </div>

                    <div className="table-responsive">

                        <table className="table align-middle mb-0">

                            <thead className="table-light">
                                <tr>
                                    <th>Order Status</th>
                                    <th className="text-end">Total Orders</th>
                                    <th className="text-end">Total Revenue</th>
                                </tr>
                            </thead>

                            <tbody>

                                {ORDER_STATUSES.map(status => (

                                    <tr key={status}>

                                        <td>
                                            <span
                                                className={`badge ${getStatusBadgeClass(status)}`}
                                            >
                                                {status}
                                            </span>
                                        </td>

                                        <td className="text-end fw-semibold">
                                            {loading
                                                ? '...'
                                                : statusCounts[status] === null ||
                                                  statusCounts[status] === undefined
                                                    ? '—'
                                                    : formatNumber(statusCounts[status])
                                            }
                                        </td>

                                        <td className="text-end fw-semibold">
                                            {loading
                                                ? '...'
                                                : statusRevenue[status] === null ||
                                                  statusRevenue[status] === undefined
                                                    ? '—'
                                                    : formatPrice(statusRevenue[status])
                                            }
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                </div>

            </div>

            {/* Dashboard Charts */}
            <DashboardCharts orders={recentOrders} />

            {/* Recent Orders */}
            <div className="card border-0 shadow-sm mb-4">

                <div className="card-body p-3 p-md-4">

                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">

                        <div>
                            <h5 className="fw-bold mb-1">
                                Recent Orders
                            </h5>

                            <p className="text-secondary small mb-0">
                                Your latest 5 orders
                            </p>
                        </div>

                        <button
                            type="button"
                            className="btn btn-outline-primary btn-sm"
                            onClick={() => onNavigate('orders')}
                        >
                            View All
                            <i className="bi bi-arrow-right ms-2"></i>
                        </button>

                    </div>

                    {ordersLoading ? (

                        <div className="text-center py-4">

                            <div
                                className="spinner-border spinner-border-sm text-primary"
                                role="status"
                            ></div>

                            <p className="text-secondary small mt-2 mb-0">
                                Loading recent orders...
                            </p>

                        </div>

                    ) : ordersError ? (

                        <div className="alert alert-danger mb-0">
                            Could not load recent orders: {ordersError}
                        </div>

                    ) : latestOrders.length === 0 ? (

                        <div className="text-center py-4">

                            <i className="bi bi-cart-x fs-2 text-secondary"></i>

                            <p className="text-secondary mt-2 mb-0">
                                No orders found.
                            </p>

                        </div>

                    ) : (

                        <div className="table-responsive">

                            <table className="table align-middle mb-0">

                                <thead className="table-light">
                                    <tr>
                                        <th>Order ID</th>
                                        <th>Customer</th>
                                        <th>Date</th>
                                        <th className="text-end">Amount</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {latestOrders.map(order => {

                                        const customer = customers.find(
                                            customer =>
                                                customer.customerId === order.customerId
                                        );

                                        return (

                                            <tr key={order.orderId}>

                                                <td className="fw-semibold">
                                                    #{order.orderId}
                                                </td>

                                                <td>
                                                    {customer
                                                        ? customer.name
                                                        : `Customer #${order.customerId}`
                                                    }
                                                </td>

                                                <td>
                                                    {order.orderDate
                                                        ? new Date(order.orderDate).toLocaleDateString()
                                                        : '—'
                                                    }
                                                </td>

                                                <td className="text-end fw-semibold">
                                                    {formatPrice(order.totalAmount)}
                                                </td>

                                                <td>
                                                    <span
                                                        className={`badge ${getStatusBadgeClass(order.status)}`}
                                                    >
                                                        {order.status}
                                                    </span>
                                                </td>

                                            </tr>

                                        );

                                    })}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

            </div>

            {/* Inventory Overview */}
            <InventoryOverview
                refreshKey={refreshKey}
                products={products}
                productsLoading={productsLoading}
                productsError={productsError}
                onReloadProducts={onReloadProducts}
                onViewProducts={() => onNavigate('products')}
            />

        </>

    );

}

export default Dashboard;

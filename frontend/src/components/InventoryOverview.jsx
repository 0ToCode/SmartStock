
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    PieChart,
    Pie,
    Cell,
    Legend
} from 'recharts';

import {
    LOW_STOCK_THRESHOLD,
    fetchJson,
    formatNumber,
    formatPrice,
    getErrorMessage,
    getQuantity,
    isLowStock
} from '../utils/helpers';

const MAX_LOW_STOCK_ROWS = 6;

const CATEGORY_COLORS = [
    '#6366f1',
    '#06b6d4',
    '#10b981',
    '#f59e0b',
    '#ec4899',
    '#8b5cf6',
    '#64748b'
];

function InventoryOverview({
    refreshKey,
    products,
    productsLoading,
    productsError,
    onReloadProducts,
    onViewProducts
}) {

    const [lowStockProducts, setLowStockProducts] = useState([]);
    const [lowStockLoading, setLowStockLoading] = useState(true);
    const [lowStockError, setLowStockError] = useState('');

    const abortControllerRef = useRef(null);

    // Load low-stock products
    const loadLowStock = useCallback(async () => {

        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }

        const controller = new AbortController();
        abortControllerRef.current = controller;

        try {

            setLowStockLoading(true);
            setLowStockError('');

            const data = await fetchJson(
                '/api/inventory/low-stock',
                controller.signal
            );

            if (!Array.isArray(data)) {
                throw new Error('Unexpected response received from the server.');
            }

            setLowStockProducts(data);

        } catch (err) {

            if (controller.signal.aborted) {
                return;
            }

            setLowStockError(
                getErrorMessage(err, 'Unable to load low stock products.')
            );

        } finally {

            if (!controller.signal.aborted) {
                setLowStockLoading(false);
            }

        }

    }, []);

    useEffect(() => {

        loadLowStock();

        return () => {

            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }

        };

    }, [loadLowStock, refreshKey]);

    // Calculate inventory metrics and analytics
    const analytics = useMemo(() => {

        const totalProducts = products.length;

        const totalUnits = products.reduce(
            (sum, product) => sum + getQuantity(product),
            0
        );

        const lowStockCount = products.filter(isLowStock).length;

        const outOfStockCount = products.filter(
            product => getQuantity(product) <= 0
        ).length;

        const inStockCount = totalProducts - lowStockCount;

        const inStockPercent = totalProducts > 0
            ? Math.round((inStockCount / totalProducts) * 100)
            : 0;

        // Calculate total inventory value
        const totalStockValue = products.reduce((sum, product) => {

            const quantity = getQuantity(product);
            const price = Number(product.price) || 0;

            return sum + (quantity * price);

        }, 0);

        // Category-wise product distribution
        const categoryMap = {};

        products.forEach(product => {

            const category = product.category || 'Uncategorized';

            categoryMap[category] = (categoryMap[category] || 0) + 1;

        });

        const categoryData = Object.entries(categoryMap)
            .map(([name, value]) => ({
                name,
                value
            }))
            .sort((a, b) => b.value - a.value);

        // Low-stock chart data
        const lowStockData = products
            .filter(isLowStock)
            .map(product => ({
                name: product.productName || product.name || 'Unnamed',
                quantity: getQuantity(product)
            }))
            .sort((a, b) => a.quantity - b.quantity)
            .slice(0, 6);

        return {
            totalProducts,
            totalUnits,
            lowStockCount,
            inStockCount,
            outOfStockCount,
            inStockPercent,
            lowStockPercent: 100 - inStockPercent,
            totalStockValue,
            categoryData,
            lowStockData
        };

    }, [products]);

    const visibleLowStock = lowStockProducts.slice(
        0,
        MAX_LOW_STOCK_ROWS
    );

    const hiddenLowStockCount =
        lowStockProducts.length - visibleLowStock.length;

    return (

        <div className="row g-3 g-xl-4">

            {/* Inventory Summary */}
            <div className="col-12 col-xl-7">

                <section
                    className="sk-card p-3 p-md-4 h-100"
                    aria-labelledby="inventory-overview-title"
                >

                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">

                        <div>
                            <h2
                                className="sk-section-title"
                                id="inventory-overview-title"
                            >
                                <i className="bi bi-boxes me-2 text-primary"></i>
                                Inventory Overview
                            </h2>

                            <p className="sk-section-subtitle">
                                Stock levels across all products
                            </p>
                        </div>

                    </div>

                    {productsError && (

                        <div
                            className="alert alert-danger d-flex flex-wrap align-items-center gap-2"
                            role="alert"
                        >
                            <i className="bi bi-exclamation-triangle"></i>

                            <span>{productsError}</span>

                            <button
                                type="button"
                                className="btn btn-outline-danger btn-sm ms-md-auto"
                                onClick={onReloadProducts}
                            >
                                <i className="bi bi-arrow-clockwise me-1"></i>
                                Retry
                            </button>

                        </div>

                    )}

                    {productsLoading && products.length === 0 ? (

                        <div className="text-center py-4">
                            <div className="spinner-border text-primary"></div>
                        </div>

                    ) : (!productsError || products.length > 0) && (

                        <>

                            <div className="row g-3 mb-4">

                                <div className="col-6 col-md-3">
                                    <div className="sk-mini-stat">
                                        <p className="sk-mini-stat-value">
                                            {formatNumber(analytics.totalUnits)}
                                        </p>
                                        <p className="sk-mini-stat-label">
                                            Total Units
                                        </p>
                                    </div>
                                </div>

                                <div className="col-6 col-md-3">
                                    <div className="sk-mini-stat">
                                        <p className="sk-mini-stat-value text-success">
                                            {formatNumber(analytics.inStockCount)}
                                        </p>
                                        <p className="sk-mini-stat-label">
                                            Available Products
                                        </p>
                                    </div>
                                </div>

                                <div className="col-6 col-md-3">
                                    <div className="sk-mini-stat">
                                        <p className="sk-mini-stat-value text-danger">
                                            {formatNumber(analytics.lowStockCount)}
                                        </p>
                                        <p className="sk-mini-stat-label">
                                            Low Stock Products
                                        </p>
                                    </div>
                                </div>

                                <div className="col-6 col-md-3">
                                    <div className="sk-mini-stat">
                                        <p className="sk-mini-stat-value">
                                            {formatNumber(analytics.outOfStockCount)}
                                        </p>
                                        <p className="sk-mini-stat-label">
                                            Out of Stock
                                        </p>
                                    </div>
                                </div>

                            </div>

                            {/* Total Stock Value */}
                            <div className="p-3 rounded-3 bg-light mb-4">

                                <div className="d-flex align-items-center gap-3">

                                    <div className="rounded-3 bg-primary-subtle text-primary p-3">
                                        <i className="bi bi-currency-rupee fs-4"></i>
                                    </div>

                                    <div>
                                        <p className="text-secondary small mb-1">
                                            Total Stock Value
                                        </p>

                                        <h4 className="fw-bold mb-0">
                                            {formatPrice(analytics.totalStockValue)}
                                        </h4>
                                    </div>

                                </div>

                            </div>

                            {/* Stock Status Progress */}
                            <div className="d-flex justify-content-between align-items-center mb-2">

                                <span className="fw-semibold small">
                                    Stock Status
                                </span>

                                <small className="text-muted">
                                    {analytics.inStockPercent}% of products available
                                </small>

                            </div>

                            <div
                                className="progress sk-progress"
                                role="progressbar"
                                aria-label="Share of products in stock"
                                aria-valuenow={analytics.inStockPercent}
                                aria-valuemin="0"
                                aria-valuemax="100"
                            >

                                <div
                                    className="progress-bar bg-success"
                                    style={{
                                        width: `${analytics.inStockPercent}%`
                                    }}
                                ></div>

                                <div
                                    className="progress-bar bg-danger"
                                    style={{
                                        width: `${analytics.lowStockPercent}%`
                                    }}
                                ></div>

                            </div>

                            <div className="d-flex flex-wrap gap-3 mt-3 small text-muted">

                                <span>
                                    <span className="sk-legend-dot bg-success"></span>
                                    In Stock (above {LOW_STOCK_THRESHOLD})
                                </span>

                                <span>
                                    <span className="sk-legend-dot bg-danger"></span>
                                    Low Stock ({LOW_STOCK_THRESHOLD} or below)
                                </span>

                            </div>

                        </>

                    )}

                </section>

            </div>

            {/* Low Stock List */}
            <div className="col-12 col-xl-5">

                <section
                    className="sk-card p-3 p-md-4 h-100"
                    aria-labelledby="low-stock-title"
                >

                    <div className="d-flex justify-content-between align-items-start gap-2 mb-3">

                        <div>
                            <h2
                                className="sk-section-title"
                                id="low-stock-title"
                            >
                                <i className="bi bi-exclamation-triangle me-2 text-danger"></i>
                                Low Stock Products
                            </h2>

                            <p className="sk-section-subtitle">
                                Products that need restocking
                            </p>
                        </div>

                        {!lowStockLoading && !lowStockError && (
                            <span className="badge bg-danger-subtle text-danger-emphasis">
                                {lowStockProducts.length}
                            </span>
                        )}

                    </div>

                    {lowStockLoading ? (

                        <div className="text-center py-4">
                            <div className="spinner-border spinner-border-sm text-primary"></div>
                        </div>

                    ) : lowStockError ? (

                        <div className="alert alert-danger mb-0">

                            <span>{lowStockError}</span>

                            <button
                                type="button"
                                className="btn btn-outline-danger btn-sm ms-2"
                                onClick={loadLowStock}
                            >
                                Retry
                            </button>

                        </div>

                    ) : lowStockProducts.length === 0 ? (

                        <div className="text-center py-4 text-muted">

                            <i className="bi bi-check-circle fs-2 text-success"></i>

                            <p className="mt-2 mb-0">
                                All products are well stocked.
                            </p>

                        </div>

                    ) : (

                        <>

                            <ul className="list-group list-group-flush">

                                {visibleLowStock.map((product, index) => (

                                    <li
                                        key={product.productId ?? `${product.productName}-${index}`}
                                        className="list-group-item d-flex justify-content-between align-items-center gap-2 px-0"
                                    >

                                        <div className="min-w-0">

                                            <div className="fw-semibold text-truncate">
                                                {product.productName || 'Unnamed Product'}
                                            </div>

                                            <small className="text-muted">
                                                {product.category || 'N/A'}
                                            </small>

                                        </div>

                                        <span className="badge bg-danger flex-shrink-0">
                                            {product.quantity ?? 0} left
                                        </span>

                                    </li>

                                ))}

                            </ul>

                            {hiddenLowStockCount > 0 && (
                                <p className="small text-muted mt-2 mb-0">
                                    and {hiddenLowStockCount} more low stock product{hiddenLowStockCount > 1 ? 's' : ''}.
                                </p>
                            )}

                        </>

                    )}

                    <button
                        type="button"
                        className="btn btn-outline-primary btn-sm mt-3"
                        onClick={onViewProducts}
                    >
                        <i className="bi bi-box-seam me-1"></i>
                        View All Products
                    </button>

                </section>

            </div>

            {/* Category-wise Distribution */}
            <div className="col-12 col-xl-6">

                <div className="card border-0 shadow-sm h-100">

                    <div className="card-body p-3 p-md-4">

                        <div className="mb-3">
                            <h5 className="fw-bold mb-1">
                                Category-wise Distribution
                            </h5>

                            <p className="text-secondary small mb-0">
                                Number of products in each category
                            </p>
                        </div>

                        {analytics.categoryData.length === 0 ? (

                            <div className="text-center text-secondary py-5">
                                <i className="bi bi-pie-chart fs-2"></i>
                                <p className="mt-2 mb-0">
                                    No category data available.
                                </p>
                            </div>

                        ) : (

                            <div style={{ width: '100%', height: 300 }}>

                                <ResponsiveContainer width="100%" height="100%">

                                    <PieChart>

                                        <Pie
                                            data={analytics.categoryData}
                                            dataKey="value"
                                            nameKey="name"
                                            cx="50%"
                                            cy="45%"
                                            outerRadius={95}
                                            innerRadius={48}
                                            paddingAngle={3}
                                        >

                                            {analytics.categoryData.map((item, index) => (

                                                <Cell
                                                    key={item.name}
                                                    fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]}
                                                />

                                            ))}

                                        </Pie>

                                        <Tooltip />

                                        <Legend
                                            verticalAlign="bottom"
                                            wrapperStyle={{ fontSize: '12px' }}
                                        />

                                    </PieChart>

                                </ResponsiveContainer>

                            </div>

                        )}

                    </div>

                </div>

            </div>

            {/* Low Stock Analysis Chart */}
            <div className="col-12 col-xl-6">

                <div className="card border-0 shadow-sm h-100">

                    <div className="card-body p-3 p-md-4">

                        <div className="mb-3">
                            <h5 className="fw-bold mb-1">
                                Low Stock Analysis
                            </h5>

                            <p className="text-secondary small mb-0">
                                Products with the lowest available quantities
                            </p>
                        </div>

                        {analytics.lowStockData.length === 0 ? (

                            <div className="text-center text-secondary py-5">
                                <i className="bi bi-check-circle fs-2 text-success"></i>
                                <p className="mt-2 mb-0">
                                    No low-stock products to display.
                                </p>
                            </div>

                        ) : (

                            <div style={{ width: '100%', height: 300 }}>

                                <ResponsiveContainer width="100%" height="100%">

                                    <BarChart
                                        data={analytics.lowStockData}
                                        layout="vertical"
                                        margin={{
                                            left: 10,
                                            right: 20
                                        }}
                                    >

                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            horizontal={false}
                                        />

                                        <XAxis
                                            type="number"
                                            allowDecimals={false}
                                        />

                                        <YAxis
                                            type="category"
                                            dataKey="name"
                                            width={110}
                                            tick={{ fontSize: 11 }}
                                        />

                                        <Tooltip />

                                        <Bar
                                            dataKey="quantity"
                                            name="Available Units"
                                            fill="#ef4444"
                                            radius={[0, 6, 6, 0]}
                                        />

                                    </BarChart>

                                </ResponsiveContainer>

                            </div>

                        )}

                    </div>

                </div>

            </div>

        </div>

    );

}

export default InventoryOverview;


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

const STATUS_COLORS = {
    PLACED: '#3b82f6',
    SHIPPED: '#06b6d4',
    DELIVERED: '#22c55e',
    CANCELLED: '#ef4444'
};

const CHART_COLORS = [
    '#6366f1',
    '#06b6d4',
    '#10b981',
    '#f59e0b',
    '#ec4899'
];

function DashboardCharts({ orders = [] }) {

    // Exclude cancelled orders from sales and revenue calculations
    const activeOrders = orders.filter(
        order => order.status !== 'CANCELLED'
    );

    // Build product performance data
    const productMap = {};

    activeOrders.forEach(order => {

        (order.items || []).forEach(item => {

            const productId = item.productId ?? item.productName;
            const productName = item.productName || 'Unknown Product';

            if (!productMap[productId]) {

                productMap[productId] = {
                    name: productName,
                    quantity: 0,
                    revenue: 0
                };

            }

            const quantity = Number(item.quantity) || 0;
            const subtotal = Number(item.subtotal) ||
                (quantity * (Number(item.price) || 0));

            productMap[productId].quantity += quantity;
            productMap[productId].revenue += subtotal;

        });

    });

    const productPerformance = Object.values(productMap);

    // Best-selling products
    const topProducts = [...productPerformance]
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 5);

    // Least-selling products among products that have sales
    const leastProducts = [...productPerformance]
        .filter(product => product.quantity > 0)
        .sort((a, b) => a.quantity - b.quantity)
        .slice(0, 5);

    // Product-wise revenue
    const productRevenue = [...productPerformance]
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5);

    // Overall sales metrics
    const totalUnitsSold = productPerformance.reduce(
        (sum, product) => sum + product.quantity,
        0
    );

    const totalProductRevenue = productPerformance.reduce(
        (sum, product) => sum + product.revenue,
        0
    );

    // Monthly revenue for the last six months
    const monthlyRevenue = (() => {

        const months = [];

        for (let i = 5; i >= 0; i--) {

            const date = new Date();

            date.setDate(1);
            date.setHours(0, 0, 0, 0);
            date.setMonth(date.getMonth() - i);

            months.push({
                month: date.toLocaleString('en-IN', {
                    month: 'short'
                }),
                year: date.getFullYear(),
                revenue: 0
            });

        }

        activeOrders.forEach(order => {

            const orderDate = new Date(order.orderDate);

            if (Number.isNaN(orderDate.getTime())) {
                return;
            }

            const monthData = months.find(
                item =>
                    item.month === orderDate.toLocaleString('en-IN', {
                        month: 'short'
                    }) &&
                    item.year === orderDate.getFullYear()
            );

            if (monthData) {
                monthData.revenue += Number(order.totalAmount) || 0;
            }

        });

        return months;

    })();

    // Order status distribution
    const statusData = [
        'PLACED',
        'SHIPPED',
        'DELIVERED',
        'CANCELLED'
    ].map(status => ({
        name: status,
        value: orders.filter(
            order => order.status === status
        ).length
    })).filter(item => item.value > 0);

    const formatCurrency = value =>
        `₹${Number(value).toLocaleString('en-IN', {
            maximumFractionDigits: 2
        })}`;

    // Reusable product chart
    const renderProductChart = (data, dataKey, label, color, formatter) => {

        if (data.length === 0) {

            return (
                <div className="text-center text-secondary py-5">
                    <i className="bi bi-box-seam fs-2"></i>
                    <p className="mt-2 mb-0">
                        No product sales available yet.
                    </p>
                </div>
            );

        }

        return (

            <div style={{ width: '100%', height: 300 }}>

                <ResponsiveContainer width="100%" height="100%">

                    <BarChart
                        data={data}
                        layout="vertical"
                        margin={{
                            left: 15,
                            right: 25
                        }}
                    >

                        <CartesianGrid
                            strokeDasharray="3 3"
                            horizontal={false}
                        />

                        <XAxis
                            type="number"
                            tickFormatter={formatter}
                        />

                        <YAxis
                            type="category"
                            dataKey="name"
                            width={120}
                            tick={{ fontSize: 11 }}
                        />

                        <Tooltip
                            formatter={value => [
                                formatter ? formatter(value) : value,
                                label
                            ]}
                        />

                        <Bar
                            dataKey={dataKey}
                            name={label}
                            fill={color}
                            radius={[0, 6, 6, 0]}
                        />

                    </BarChart>

                </ResponsiveContainer>

            </div>

        );

    };

    return (

        <div className="row g-4 mb-4">

            {/* Sales Summary Cards */}
            <div className="col-12 col-md-6">

                <div className="card border-0 shadow-sm h-100">
                    <div className="card-body p-3 p-md-4">

                        <p className="text-secondary small mb-2">
                            Total Units Sold
                        </p>

                        <h3 className="fw-bold mb-0">
                            {totalUnitsSold.toLocaleString('en-IN')}
                        </h3>

                        <small className="text-muted">
                            Excluding cancelled orders
                        </small>

                    </div>
                </div>

            </div>

            <div className="col-12 col-md-6">

                <div className="card border-0 shadow-sm h-100">
                    <div className="card-body p-3 p-md-4">

                        <p className="text-secondary small mb-2">
                            Product Sales Revenue
                        </p>

                        <h3 className="fw-bold mb-0">
                            {formatCurrency(totalProductRevenue)}
                        </h3>

                        <small className="text-muted">
                            Revenue calculated from sold order items
                        </small>

                    </div>
                </div>

            </div>

            {/* Monthly Revenue Chart */}
            <div className="col-12 col-xl-8">

                <div className="card border-0 shadow-sm h-100">

                    <div className="card-body p-3 p-md-4">

                        <div className="mb-4">
                            <h5 className="fw-bold mb-1">
                                Monthly Revenue
                            </h5>

                            <p className="text-secondary small mb-0">
                                Revenue generated over the last six months
                                (excluding cancelled orders)
                            </p>
                        </div>

                        {monthlyRevenue.every(item => item.revenue === 0) ? (

                            <div className="text-center text-secondary py-5">
                                <i className="bi bi-bar-chart fs-2"></i>
                                <p className="mt-2 mb-0">
                                    No revenue data available yet.
                                </p>
                            </div>

                        ) : (

                            <div style={{ width: '100%', height: 300 }}>

                                <ResponsiveContainer width="100%" height="100%">

                                    <BarChart data={monthlyRevenue}>

                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            vertical={false}
                                        />

                                        <XAxis
                                            dataKey="month"
                                            tick={{ fontSize: 12 }}
                                        />

                                        <YAxis
                                            tickFormatter={formatCurrency}
                                            tick={{ fontSize: 11 }}
                                            width={75}
                                        />

                                        <Tooltip
                                            formatter={value => [
                                                formatCurrency(value),
                                                'Revenue'
                                            ]}
                                        />

                                        <Bar
                                            dataKey="revenue"
                                            fill="#6366f1"
                                            radius={[6, 6, 0, 0]}
                                        />

                                    </BarChart>

                                </ResponsiveContainer>

                            </div>

                        )}

                    </div>

                </div>

            </div>

            {/* Order Status Pie Chart */}
            <div className="col-12 col-xl-4">

                <div className="card border-0 shadow-sm h-100">

                    <div className="card-body p-3 p-md-4">

                        <div className="mb-3">
                            <h5 className="fw-bold mb-1">
                                Order Status
                            </h5>

                            <p className="text-secondary small mb-0">
                                Distribution of all orders
                            </p>
                        </div>

                        {statusData.length === 0 ? (

                            <div className="text-center text-secondary py-5">
                                <i className="bi bi-pie-chart fs-2"></i>
                                <p className="mt-2 mb-0">
                                    No order data available yet.
                                </p>
                            </div>

                        ) : (

                            <div style={{ width: '100%', height: 280 }}>

                                <ResponsiveContainer width="100%" height="100%">

                                    <PieChart>

                                        <Pie
                                            data={statusData}
                                            dataKey="value"
                                            nameKey="name"
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={85}
                                            innerRadius={48}
                                            paddingAngle={3}
                                        >

                                            {statusData.map(item => (

                                                <Cell
                                                    key={item.name}
                                                    fill={STATUS_COLORS[item.name]}
                                                />

                                            ))}

                                        </Pie>

                                        <Tooltip />

                                        <Legend
                                            verticalAlign="bottom"
                                            wrapperStyle={{ fontSize: '11px' }}
                                        />

                                    </PieChart>

                                </ResponsiveContainer>

                            </div>

                        )}

                    </div>

                </div>

            </div>

            {/* Best Selling Products */}
            <div className="col-12 col-xl-6">

                <div className="card border-0 shadow-sm h-100">

                    <div className="card-body p-3 p-md-4">

                        <div className="mb-4">
                            <h5 className="fw-bold mb-1">
                                Best Selling Products
                            </h5>

                            <p className="text-secondary small mb-0">
                                Top five products based on quantity sold
                            </p>
                        </div>

                        {renderProductChart(
                            topProducts,
                            'quantity',
                            'Units Sold',
                            '#10b981'
                        )}

                    </div>

                </div>

            </div>

            {/* Least Selling Products */}
            <div className="col-12 col-xl-6">

                <div className="card border-0 shadow-sm h-100">

                    <div className="card-body p-3 p-md-4">

                        <div className="mb-4">
                            <h5 className="fw-bold mb-1">
                                Least Selling Products
                            </h5>

                            <p className="text-secondary small mb-0">
                                Products with the lowest sales among sold products
                            </p>
                        </div>

                        {renderProductChart(
                            leastProducts,
                            'quantity',
                            'Units Sold',
                            '#f59e0b'
                        )}

                    </div>

                </div>

            </div>

            {/* Product-wise Revenue */}
            <div className="col-12">

                <div className="card border-0 shadow-sm">

                    <div className="card-body p-3 p-md-4">

                        <div className="mb-4">
                            <h5 className="fw-bold mb-1">
                                Product-wise Revenue
                            </h5>

                            <p className="text-secondary small mb-0">
                                Top five products generating the highest revenue
                            </p>
                        </div>

                        {renderProductChart(
                            productRevenue,
                            'revenue',
                            'Revenue',
                            '#6366f1',
                            formatCurrency
                        )}

                    </div>

                </div>

            </div>

        </div>

    );

}

export default DashboardCharts;

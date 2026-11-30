
import { useCallback, useMemo, useState } from 'react';
import './App.css';

import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import InventoryOverview from './components/InventoryOverview';
import ProductList from './components/ProductList';
import AddProduct from './components/AddProduct';
import PlaceholderPage from './components/PlaceholderPage';
import Customers from './components/Customers';
import Orders from './components/Orders';
import Reports from './components/Reports';
import Settings from './components/Settings';

import useProducts from './hooks/useProducts';

import { NAV_ITEMS } from './utils/navigation';
import { isLowStock } from './utils/helpers';

function App() {

    const [activePage, setActivePage] = useState('dashboard');
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const [refreshKey, setRefreshKey] = useState(0);

    const {
        products,
        loading: productsLoading,
        error: productsError,
        reload: reloadProducts
    } = useProducts();

    const currentPage = NAV_ITEMS.find(
        item => item.id === activePage
    ) || NAV_ITEMS[0];

    const lowStockCount = useMemo(
        () => products.filter(isLowStock).length,
        [products]
    );

    const handleNavigate = useCallback((pageId) => {
        setActivePage(pageId);
        setSidebarOpen(false);
        window.scrollTo(0, 0);
    }, []);

    // Refresh after product creation
    const handleProductAdded = useCallback(() => {
        reloadProducts();
        setRefreshKey(previous => previous + 1);
    }, [reloadProducts]);

    const renderPage = () => {

        switch (activePage) {

            case 'dashboard':
                return (
                    <Dashboard
                        refreshKey={refreshKey}
                        products={products}
                        productsLoading={productsLoading}
                        productsError={productsError}
                        onReloadProducts={reloadProducts}
                        onNavigate={handleNavigate}
                    />
                );

            case 'products':
                return (
                    <ProductList
                        products={products}
                        loading={productsLoading}
                        error={productsError}
                        onRefresh={reloadProducts}
                    />
                );

            case 'add-product':
                return (
                    <AddProduct
                        onProductAdded={handleProductAdded}
                        onViewProducts={() => handleNavigate('products')}
                    />
                );

            case 'inventory':
                return (
                    <InventoryOverview
                        refreshKey={refreshKey}
                        products={products}
                        productsLoading={productsLoading}
                        productsError={productsError}
                        onReloadProducts={reloadProducts}
                        onViewProducts={() => handleNavigate('products')}
                    />
                );

            case 'customers':
                return <Customers />;

            case 'orders':
                return <Orders />;

            case 'reports':
                return <Reports />;

            case 'settings':
                return <Settings />;

            default:
                return (
                    <PlaceholderPage
                        title={currentPage.title}
                        icon={currentPage.icon}
                    />
                );
        }
    };

    return (

        <div className="sk-shell">

            <Sidebar
                activePage={activePage}
                isOpen={sidebarOpen}
                onNavigate={handleNavigate}
                onClose={() => setSidebarOpen(false)}
            />

            <div className="sk-main">

                <Navbar
                    title={currentPage.title}
                    subtitle={currentPage.subtitle}
                    lowStockCount={lowStockCount}
                    onMenuClick={() => setSidebarOpen(true)}
                    onNotificationsClick={() => handleNavigate('inventory')}
                />

                <main className="sk-content">
                    {renderPage()}
                </main>

            </div>

        </div>

    );

}

export default App;

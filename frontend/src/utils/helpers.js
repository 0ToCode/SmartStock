
// Shared constants and helper functions used across SmartStock

// Backend API URL configuration
export const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL ||
    (import.meta.env.PROD
        ? 'https://smartstock-backend-hdwn.onrender.com'
        : 'http://localhost:8081');

export const LOW_STOCK_THRESHOLD = 5;

// Get the currently saved low-stock threshold
export const getLowStockThreshold = () => {

    try {
        const savedSettings = localStorage.getItem('smartstock-settings');

        if (savedSettings) {
            const settings = JSON.parse(savedSettings);
            const threshold = Number(settings.lowStockThreshold);

            if (Number.isFinite(threshold) && threshold >= 1) {
                return threshold;
            }
        }

    } catch (error) {
        console.error('Unable to read inventory settings:', error);
    }

    return LOW_STOCK_THRESHOLD;
};

// Safely convert quantity to a number
export const getQuantity = (product) => {

    const quantity = Number(product?.quantity ?? 0);

    return Number.isFinite(quantity) ? quantity : 0;

};

// Check if a product is low on stock
export const isLowStock = (product) => {

    return getQuantity(product) <= getLowStockThreshold();

};

// Format price in Indian currency style
export const formatPrice = (price) => {

    if (price === null || price === undefined || price === '') {
        return 'N/A';
    }

    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice)) {
        return 'N/A';
    }

    return '₹' + numericPrice.toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

};

// Format whole numbers using the Indian numbering system
export const formatNumber = (value) => {

    if (value === null || value === undefined || value === '') {
        return 'N/A';
    }

    const numericValue = Number(value);

    if (!Number.isFinite(numericValue)) {
        return 'N/A';
    }

    return numericValue.toLocaleString('en-IN', {
        maximumFractionDigits: 0
    });

};

// Call a backend endpoint and return parsed JSON
export const fetchJson = async (path, signal) => {

    const response = await fetch(`${API_BASE_URL}${path}`, { signal });

    if (!response.ok) {
        throw new Error(`Request failed (status ${response.status}).`);
    }

    return response.json();

};

// Turn an error into a friendly message
export const getErrorMessage = (err, fallbackMessage) => {

    if (err instanceof TypeError) {
        return 'Unable to connect to the server. Please make sure the backend is running and try again.';
    }

    return err?.message || fallbackMessage;

};

// Read a number from an API response
export const extractNumber = (data, possibleKeys = []) => {

    if (typeof data === 'number' && Number.isFinite(data)) {
        return data;
    }

    if (
        typeof data === 'string' &&
        data.trim() !== '' &&
        Number.isFinite(Number(data))
    ) {
        return Number(data);
    }

    if (data && typeof data === 'object') {

        for (const key of possibleKeys) {

            const value = data[key];

            if (
                value !== null &&
                value !== undefined &&
                value !== '' &&
                Number.isFinite(Number(value))
            ) {
                return Number(value);
            }

        }

    }

    return null;

};

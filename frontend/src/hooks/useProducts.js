import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchJson, getErrorMessage } from '../utils/helpers';

// Loads products from GET /api/products and exposes a reload function.
// Used once in App.jsx so the product list and inventory overview share the same data.
function useProducts() {

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Keeps track of the latest request so older requests can be cancelled
    const abortControllerRef = useRef(null);

    const loadProducts = useCallback(async () => {

        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }

        const controller = new AbortController();
        abortControllerRef.current = controller;

        try {

            setLoading(true);
            setError('');

            const data = await fetchJson('/api/products', controller.signal);

            // Validate that the response is an array
            if (!Array.isArray(data)) {
                throw new Error('Unexpected response received from the server.');
            }

            setProducts(data);

        } catch (err) {

            // Ignore cancelled requests
            if (controller.signal.aborted) {
                return;
            }

            setError(getErrorMessage(err, 'Something went wrong while loading products.'));

        } finally {

            if (!controller.signal.aborted) {
                setLoading(false);
            }

        }

    }, []);

    // Load when the app starts and cancel on unmount
    useEffect(() => {

        loadProducts();

        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };

    }, [loadProducts]);

    return { products, loading, error, reload: loadProducts };

}

export default useProducts;
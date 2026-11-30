
import { useCallback, useEffect, useState } from 'react';
import { API_BASE_URL } from '../utils/helpers';

function useOrders() {

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchOrders = useCallback(async () => {
        try {
            setLoading(true);
            setError('');

            const response = await fetch(
                `${API_BASE_URL}/api/orders`
            );

            if (!response.ok) {
                throw new Error('Failed to fetch orders');
            }

            const data = await response.json();

            setOrders(data);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    return {
        orders,
        loading,
        error,
        reload: fetchOrders
    };
}

export default useOrders;

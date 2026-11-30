
import { useCallback, useEffect, useState } from 'react';
import { API_BASE_URL, getErrorMessage } from '../utils/helpers';

function useCustomers() {

    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const reload = useCallback(async () => {

        try {
            setLoading(true);
            setError('');

            const response = await fetch(`${API_BASE_URL}/api/customers`);

            if (!response.ok) {
                throw new Error(`Request failed (status ${response.status}).`);
            }

            const data = await response.json();

            setCustomers(Array.isArray(data) ? data : []);

        } catch (err) {

            setError(
                getErrorMessage(err, 'Unable to load customers.')
            );

        } finally {
            setLoading(false);
        }

    }, []);

    useEffect(() => {
        reload();
    }, [reload]);

    return {
        customers,
        loading,
        error,
        reload
    };
}

export default useCustomers;

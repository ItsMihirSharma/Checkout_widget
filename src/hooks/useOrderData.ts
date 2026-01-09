// Hook to parse and manage order data from URL
import { useState, useEffect } from 'react';
import { parseOrderFromURL, validateOrderData, OrderData } from '../utils/urlParams';

export function useOrderData() {
    const [orderData, setOrderData] = useState<OrderData | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        try {
            const data = parseOrderFromURL();
            const validationError = validateOrderData(data);

            if (validationError) {
                setError(validationError);
                setOrderData(null);
            } else {
                setOrderData(data);
                setError(null);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to parse order data');
            setOrderData(null);
        } finally {
            setIsLoading(false);
        }
    }, []);

    return { orderData, error, isLoading };
}

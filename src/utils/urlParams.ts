// Parse URL parameters for order data
export interface OrderData {
    orderId: string;
    amount: number;
    currency: string;
    merchantId: string;
    returnUrl?: string;
    items: OrderItem[];
}

export interface OrderItem {
    name: string;
    quantity: number;
    price: number;
}

export function parseOrderFromURL(): OrderData | null {
    try {
        const params = new URLSearchParams(window.location.search);

        const orderId = params.get('orderId');
        const amount = params.get('amount');
        const merchantId = params.get('merchantId');

        if (!orderId || !amount || !merchantId) {
            console.error('Missing required parameters:', { orderId, amount, merchantId });
            return null;
        }

        const orderData: OrderData = {
            orderId,
            amount: parseFloat(amount),
            currency: params.get('currency') || 'USD',
            merchantId,
            returnUrl: params.get('returnUrl') || undefined,
            items: []
        };

        // Parse items if provided
        const itemsParam = params.get('items');
        if (itemsParam) {
            try {
                // Safe decode - handle already decoded or malformed URIs
                let decoded = itemsParam;
                try {
                    // Only decode if it looks encoded (contains %)
                    if (itemsParam.includes('%')) {
                        decoded = decodeURIComponent(itemsParam);
                    }
                } catch {
                    // Already decoded or malformed, use as-is
                    decoded = itemsParam;
                }
                orderData.items = JSON.parse(decoded);
            } catch (e) {
                console.warn('Failed to parse items:', e);
            }
        }

        return orderData;
    } catch (error) {
        console.error('Error parsing URL parameters:', error);
        return null;
    }
}

export function validateOrderData(orderData: OrderData | null): string | null {
    if (!orderData) {
        return 'Invalid order data';
    }

    if (!orderData.orderId || orderData.orderId.length === 0) {
        return 'Order ID is required';
    }

    if (!orderData.amount || orderData.amount <= 0) {
        return 'Invalid amount';
    }

    if (!orderData.merchantId || orderData.merchantId.length === 0) {
        return 'Merchant ID is required';
    }

    return null;
}

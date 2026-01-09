
import { OrderData } from '../utils/urlParams';

interface OrderSummaryProps {
    orderData: OrderData;
    tokenAmount: string;
    tokenSymbol: string;
    exchangeRate: number;
}

export function OrderSummary({ orderData, tokenAmount, tokenSymbol, exchangeRate }: OrderSummaryProps) {
    return (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-2xl font-bold mb-4">Order Summary</h2>

            <div className="space-y-3">
                <div className="flex justify-between">
                    <span className="text-gray-600">Order ID:</span>
                    <span className="font-mono text-sm">{orderData.orderId}</span>
                </div>

                {orderData.items && orderData.items.length > 0 && (
                    <div className="border-t pt-3">
                        <p className="text-gray-600 mb-2">Items:</p>
                        {orderData.items.map((item, index) => (
                            <div key={index} className="flex justify-between text-sm mb-1">
                                <span>{item.name} x{item.quantity}</span>
                                <span>${(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                        ))}
                    </div>
                )}

                <div className="border-t pt-3">
                    <div className="flex justify-between text-lg font-semibold">
                        <span>Total (USD):</span>
                        <span>${orderData.amount.toFixed(2)}</span>
                    </div>
                </div>

                {tokenAmount && exchangeRate > 0 && (
                    <div className="bg-blue-50 rounded p-3 mt-4">
                        <div className="flex justify-between items-center">
                            <span className="text-gray-700">You'll pay:</span>
                            <div className="text-right">
                                <div className="text-xl font-bold text-blue-600">
                                    {tokenAmount} {tokenSymbol}
                                </div>
                                <div className="text-xs text-gray-500">
                                    1 {tokenSymbol} = ${exchangeRate.toFixed(2)}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

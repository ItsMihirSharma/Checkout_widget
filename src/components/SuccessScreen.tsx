import { useEffect, useState } from 'react';
import { getExplorerLink } from '../utils/blockExplorer';
import { sendSuccessMessage } from '../utils/messaging';

interface SuccessScreenProps {
    orderId: string;
    transactionHash: string;
    tokenAmount: string;
    tokenSymbol: string;
    chainId: number;
    blockNumber: number;
    returnUrl?: string;
}

export function SuccessScreen({
    orderId,
    transactionHash,
    tokenAmount,
    tokenSymbol,
    chainId,
    blockNumber,
    returnUrl
}: SuccessScreenProps) {
    const [countdown, setCountdown] = useState(10);
    const [isRedirecting, setIsRedirecting] = useState(false);

    useEffect(() => {
        // Send success message to parent window immediately
        sendSuccessMessage(
            orderId,
            transactionHash,
            tokenAmount,
            tokenSymbol,
            chainId,
            blockNumber,
            returnUrl
        );

        // Start countdown
        setIsRedirecting(true);
        const countdownInterval = setInterval(() => {
            setCountdown(prev => {
                if (prev <= 1) {
                    clearInterval(countdownInterval);
                    // Close window
                    setTimeout(() => {
                        window.close();
                    }, 500);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(countdownInterval);
    }, [orderId, transactionHash, tokenAmount, tokenSymbol, chainId, blockNumber, returnUrl]);

    const explorerLink = getExplorerLink(chainId, transactionHash, 'tx');

    const handleClose = () => {
        window.close();
    };

    const handleDownloadReceipt = () => {
        const receipt = {
            orderId,
            transactionHash,
            amount: tokenAmount,
            token: tokenSymbol,
            chainId,
            blockNumber,
            timestamp: new Date().toISOString()
        };

        const blob = new Blob([JSON.stringify(receipt, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `receipt-${orderId}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
            {/* Success Icon */}
            <div className="mb-6">
                <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                    <svg className="w-12 h-12 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                </div>
            </div>

            <h1 className="text-3xl font-bold text-green-600 mb-2">Payment Successful!</h1>
            <p className="text-gray-600 mb-6">Your payment has been confirmed on the blockchain</p>

            {/* Payment Details */}
            <div className="bg-gray-50 rounded-lg p-6 mb-6 text-left">
                <h3 className="font-semibold mb-4">Payment Details</h3>

                <div className="space-y-3">
                    <div className="flex justify-between">
                        <span className="text-gray-600">Amount Paid:</span>
                        <span className="font-semibold">{tokenAmount} {tokenSymbol}</span>
                    </div>

                    <div className="flex justify-between">
                        <span className="text-gray-600">Order ID:</span>
                        <span className="font-mono text-sm">{orderId}</span>
                    </div>

                    <div className="flex justify-between">
                        <span className="text-gray-600">Block Number:</span>
                        <span className="font-mono text-sm">{blockNumber}</span>
                    </div>

                    <div className="border-t pt-3">
                        <p className="text-gray-600 mb-2">Transaction Hash:</p>
                        <a
                            href={explorerLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline font-mono text-sm break-all"
                        >
                            {transactionHash}
                        </a>
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="space-y-3">
                <button
                    onClick={handleDownloadReceipt}
                    className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                >
                    Download Receipt
                </button>

                <button
                    onClick={handleClose}
                    className="w-full py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                >
                    Close Window
                </button>
            </div>

            <p className="text-sm text-gray-500 mt-4">
                {isRedirecting ? (
                    <>
                        <svg className="inline-block animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Redirecting to merchant in {countdown} second{countdown !== 1 ? 's' : ''}...
                    </>
                ) : (
                    'Payment successful!'
                )}
            </p>
        </div>
    );
}

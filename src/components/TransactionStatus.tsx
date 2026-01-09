
import { TransactionStatus as TxStatus } from '../hooks/useTransactionStatus';
import { getExplorerLink, truncateHash } from '../utils/blockExplorer';

interface TransactionStatusProps {
    status: TxStatus;
    transactionHash: string | null;
    confirmations: number;
    requiredConfirmations: number;
    chainId: number;
}

export function TransactionStatus({
    status,
    transactionHash,
    confirmations,
    requiredConfirmations,
    chainId
}: TransactionStatusProps) {
    if (!transactionHash) return null;

    const explorerLink = transactionHash ? getExplorerLink(chainId, transactionHash, 'tx') : '#';

    return (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">Transaction Status</h2>

            {/* Transaction Hash */}
            <div className="mb-4">
                <p className="text-sm text-gray-600 mb-1">Transaction Hash:</p>
                <a
                    href={explorerLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline font-mono text-sm"
                >
                    {truncateHash(transactionHash)}
                </a>
            </div>

            {/* Status */}
            <div className="mb-4">
                {status === 'pending' && (
                    <div className="flex items-center text-yellow-600">
                        <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        <span>Waiting for confirmation...</span>
                    </div>
                )}

                {status === 'confirming' && (
                    <div>
                        <div className="flex items-center text-blue-600 mb-2">
                            <svg className="animate-pulse h-5 w-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            <span>Transaction mined, confirming...</span>
                        </div>
                    </div>
                )}

                {status === 'awaiting_merchant' && (
                    <div>
                        <div className="flex items-center text-purple-600 mb-2">
                            <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                            <span>🔄 Merchant is confirming your payment...</span>
                        </div>
                        <p className="text-sm text-gray-500 mt-1">
                            Please wait while the merchant processes your payment.
                        </p>
                    </div>
                )}

                {status === 'success' && (
                    <div className="flex items-center text-green-600">
                        <svg className="h-6 w-6 mr-2" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span className="font-semibold">Transaction Confirmed!</span>
                    </div>
                )}

                {status === 'failed' && (
                    <div className="flex items-center text-red-600">
                        <svg className="h-6 w-6 mr-2" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                        <span className="font-semibold">Transaction Failed</span>
                    </div>
                )}
            </div>
        </div>
    );
}

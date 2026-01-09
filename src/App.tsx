import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { useOrderData } from './hooks/useOrderData';
import { usePriceConversion } from './hooks/usePriceConversion';
import { useGasEstimation } from './hooks/useGasEstimation';
import { useTransactionStatus } from './hooks/useTransactionStatus';
import { OrderSummary } from './components/OrderSummary';
import { WalletConnect } from './components/WalletConnect';
import { ChainSelector } from './components/ChainSelector';
import { TokenSelector } from './components/TokenSelector';
import { PriceCalculator } from './components/PriceCalculator';
import { GasEstimator } from './components/GasEstimator';
import { PaymentButton } from './components/PaymentButton';
import { TransactionStatus } from './components/TransactionStatus';
import { SuccessScreen } from './components/SuccessScreen';
import { PaymentMethodToggle } from './components/PaymentMethodToggle';
import { QRPayment } from './components/QRPayment';
import { SUPPORTED_CHAINS } from './config/chains';
import { getTokenAddress } from './config/tokens';
import { sendErrorMessage, sendCancelledMessage } from './utils/messaging';

function App() {
    const { orderData, error: orderError, isLoading: orderLoading } = useOrderData();
    const { isConnected, chain } = useAccount();

    const [selectedChainId, setSelectedChainId] = useState<number>(11155111); // Default to Sepolia
    const [selectedToken, setSelectedToken] = useState<string>('ETH');
    const [isNativeToken, setIsNativeToken] = useState<boolean>(true);
    const [transactionHash, setTransactionHash] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [paymentMethod, setPaymentMethod] = useState<'wallet' | 'qr'>('wallet');
    const [showPaymentOptions, setShowPaymentOptions] = useState<boolean>(false);

    const chainConfig = Object.values(SUPPORTED_CHAINS).find(c => c.chainId === selectedChainId);

    // Price conversion
    const {
        tokenAmount,
        exchangeRate,
        priceLockedUntil,
        isLoading: priceLoading,
        error: priceError,
        refreshPrice
    } = usePriceConversion(
        orderData?.amount || 0,
        selectedToken,
        selectedChainId,
        isNativeToken
    );

    // Gas estimation
    const { totalGasCost, gasCostUSD } = useGasEstimation(selectedChainId);

    // Transaction status with merchant confirmation
    const {
        status: txStatus,
        confirmations,
        blockNumber,
        requiredConfirmations
    } = useTransactionStatus(transactionHash, selectedChainId, orderData?.orderId);

    // Handle token selection - show payment options after selecting token
    const handleTokenSelect = (token: string, isNative: boolean) => {
        setSelectedToken(token);
        setIsNativeToken(isNative);
        setShowPaymentOptions(true);
    };

    // Handle payment success
    const handlePaymentSuccess = (txHash: string) => {
        setTransactionHash(txHash);
        setError(null);
    };

    // Handle payment error
    const handlePaymentError = (errorMsg: string) => {
        setError(errorMsg);
        if (orderData) {
            sendErrorMessage(orderData.orderId, errorMsg, undefined, orderData.returnUrl);
        }
    };

    // Handle QR payment detected
    const handleQRPaymentDetected = (txHash: string) => {
        setTransactionHash(txHash);
        setError(null);
    };

    // Handle cancel
    useEffect(() => {
        const handleBeforeUnload = () => {
            if (orderData && !transactionHash) {
                sendCancelledMessage(orderData.orderId, orderData.returnUrl);
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [orderData, transactionHash]);

    // Loading state
    if (orderLoading) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading order details...</p>
                </div>
            </div>
        );
    }

    // Error state
    if (orderError || !orderData) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
                <div className="bg-white rounded-lg shadow-md p-8 max-w-md">
                    <div className="text-center">
                        <svg className="mx-auto h-12 w-12 text-red-600 mb-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                        <h2 className="text-2xl font-bold text-red-600 mb-2">Invalid Order</h2>
                        <p className="text-gray-600 mb-4">{orderError || 'Failed to load order details'}</p>
                        <button
                            onClick={() => window.close()}
                            className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                        >
                            Close Window
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Success state - show as soon as status is success
    if (txStatus === 'success' && transactionHash) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
                <div className="max-w-2xl w-full">
                    <SuccessScreen
                        orderId={orderData.orderId}
                        transactionHash={transactionHash}
                        tokenAmount={tokenAmount}
                        tokenSymbol={selectedToken}
                        chainId={selectedChainId}
                        blockNumber={blockNumber || 0}
                        returnUrl={orderData.returnUrl}
                    />
                </div>
            </div>
        );
    }

    // Main checkout flow
    return (
        <div className="min-h-screen bg-gray-100 py-8 px-4">
            <div className="max-w-2xl mx-auto">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Web3Pay Checkout</h1>
                    <p className="text-gray-600">Complete your payment with cryptocurrency</p>
                </div>

                {/* Order Summary */}
                <OrderSummary
                    orderData={orderData}
                    tokenAmount={tokenAmount}
                    tokenSymbol={selectedToken}
                    exchangeRate={exchangeRate}
                />

                {/* Chain Selection - Always show */}
                <ChainSelector
                    selectedChainId={selectedChainId}
                    onChainSelect={(chainId) => {
                        setSelectedChainId(chainId);
                        setShowPaymentOptions(false);
                    }}
                />

                {/* Token Selection */}
                <TokenSelector
                    chainId={selectedChainId}
                    selectedToken={selectedToken}
                    onTokenSelect={handleTokenSelect}
                />

                {/* Price Calculator */}
                {priceLockedUntil && (
                    <PriceCalculator
                        priceLockedUntil={priceLockedUntil}
                        onRefresh={refreshPrice}
                    />
                )}

                {/* Payment Method Toggle - Show after selecting chain and token */}
                {showPaymentOptions && !transactionHash && (
                    <PaymentMethodToggle
                        selectedMethod={paymentMethod}
                        onMethodSelect={setPaymentMethod}
                    />
                )}

                {/* Error Display */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                        <p className="text-red-800">{error}</p>
                    </div>
                )}

                {/* Transaction Status */}
                {transactionHash && (
                    <TransactionStatus
                        status={txStatus}
                        transactionHash={transactionHash}
                        confirmations={confirmations}
                        requiredConfirmations={requiredConfirmations}
                        chainId={selectedChainId}
                    />
                )}

                {/* Pay via Wallet */}
                {showPaymentOptions && paymentMethod === 'wallet' && !transactionHash && (
                    <>
                        {/* Wallet Connection */}
                        <WalletConnect />

                        {/* Gas Estimator */}
                        {isConnected && chainConfig && (
                            <GasEstimator
                                totalGasCost={totalGasCost}
                                gasCostUSD={gasCostUSD}
                                nativeSymbol={chainConfig.nativeToken.symbol}
                            />
                        )}

                        {/* Payment Button */}
                        {isConnected && chain?.id === selectedChainId && (
                            <PaymentButton
                                tokenAmount={tokenAmount}
                                tokenSymbol={selectedToken}
                                isNativeToken={isNativeToken}
                                chainId={selectedChainId}
                                orderId={orderData.orderId}
                                merchantId={orderData.merchantId}
                                onSuccess={handlePaymentSuccess}
                                onError={handlePaymentError}
                            />
                        )}
                    </>
                )}

                {/* Pay via QR */}
                {showPaymentOptions && paymentMethod === 'qr' && !transactionHash && (
                    <QRPayment
                        merchantAddress={orderData.merchantId}
                        tokenAmount={tokenAmount}
                        tokenSymbol={selectedToken}
                        chainId={selectedChainId}
                        orderId={orderData.orderId}
                        isNativeToken={isNativeToken}
                        tokenAddress={isNativeToken ? undefined : getTokenAddress(selectedToken, selectedChainId)}
                        onPaymentDetected={handleQRPaymentDetected}
                        onError={handlePaymentError}
                    />
                )}
            </div>
        </div>
    );
}

export default App;

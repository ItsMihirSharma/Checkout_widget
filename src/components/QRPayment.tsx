import { useState, useEffect, useCallback } from 'react';
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useSwitchChain } from 'wagmi';
import { useConnectModal } from '@rainbow-me/rainbowkit';
import { ethers } from 'ethers';
import { PAYMENT_CONTRACT_ADDRESS, PAYMENT_ROUTER_ABI } from '../config/contracts';
import { SUPPORTED_CHAINS } from '../config/chains';

interface QRPaymentProps {
    merchantAddress: string;
    tokenAmount: string;
    tokenSymbol: string;
    chainId: number;
    orderId: string;
    isNativeToken: boolean;
    tokenAddress?: string;
    onPaymentDetected: (txHash: string) => void;
    onError: (error: string) => void;
}

export function QRPayment({
    merchantAddress,
    tokenAmount,
    tokenSymbol,
    chainId,
    orderId,
    isNativeToken,
    tokenAddress,
    onPaymentDetected,
    onError
}: QRPaymentProps) {
    const { isConnected, address, chain } = useAccount();
    const { openConnectModal } = useConnectModal();
    const { switchChain } = useSwitchChain();
    const [paymentInitiated, setPaymentInitiated] = useState(false);
    const [waitingForConnection, setWaitingForConnection] = useState(false);

    const chainConfig = Object.values(SUPPORTED_CHAINS).find(c => c.chainId === chainId);

    // Encode orderId to bytes32
    const orderIdBytes32 = ethers.keccak256(ethers.toUtf8Bytes(orderId));

    // Contract write hook
    const { writeContract, data: hash, error: writeError, isPending } = useWriteContract();

    // Wait for transaction receipt
    const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
        hash,
    });

    // When transaction succeeds
    useEffect(() => {
        if (isSuccess && hash) {
            console.log('✅ QR Payment transaction successful!', hash);
            onPaymentDetected(hash);
        }
    }, [isSuccess, hash, onPaymentDetected]);

    // Handle write error
    useEffect(() => {
        if (writeError) {
            console.error('Transaction error:', writeError);
            onError(writeError.message || 'Transaction failed');
        }
    }, [writeError, onError]);

    // Trigger payment after wallet connects
    useEffect(() => {
        if (waitingForConnection && isConnected && !paymentInitiated) {
            // Check if on correct chain
            if (chain?.id !== chainId) {
                switchChain?.({ chainId });
            } else {
                initiatePayment();
            }
        }
    }, [waitingForConnection, isConnected, chain, chainId, paymentInitiated]);

    // Initiate payment transaction
    const initiatePayment = useCallback(() => {
        if (paymentInitiated) return;

        setPaymentInitiated(true);
        console.log('🚀 Sending payment to PaymentRouter...');

        const amountWei = ethers.parseEther(tokenAmount);

        writeContract({
            address: PAYMENT_CONTRACT_ADDRESS as `0x${string}`,
            abi: PAYMENT_ROUTER_ABI,
            functionName: 'createPayment',
            args: [merchantAddress as `0x${string}`, orderIdBytes32 as `0x${string}`],
            value: amountWei,
        });
    }, [writeContract, tokenAmount, merchantAddress, orderIdBytes32, paymentInitiated]);

    // Handle "Scan to Pay" button click
    const handleScanToPay = () => {
        if (isConnected) {
            // Already connected, just switch chain if needed
            if (chain?.id !== chainId) {
                switchChain?.({ chainId });
            } else {
                initiatePayment();
            }
        } else {
            // Open WalletConnect modal with QR
            setWaitingForConnection(true);
            openConnectModal?.();
        }
    };

    return (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-bold mb-4 text-center">Pay via Mobile Wallet</h2>

            {/* Payment Info */}
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-6 mb-6 text-center">
                <div className="text-3xl font-bold text-purple-600 mb-2">
                    {tokenAmount} {tokenSymbol}
                </div>
                <div className="text-sm text-gray-600">
                    on {chainConfig?.name || 'Unknown Chain'}
                </div>
            </div>

            {/* Connection Status */}
            {isConnected && address && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                    <div className="flex items-center gap-2">
                        <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span className="text-green-700 font-medium">Wallet Connected</span>
                    </div>
                    <p className="text-sm text-green-600 font-mono mt-1">
                        {address.slice(0, 6)}...{address.slice(-4)}
                    </p>
                </div>
            )}

            {/* Transaction Status */}
            {isPending && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                    <div className="flex items-center gap-2">
                        <svg className="animate-spin h-5 w-5 text-yellow-600" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        <span className="text-yellow-700 font-medium">Approve transaction in your wallet...</span>
                    </div>
                </div>
            )}

            {isConfirming && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                    <div className="flex items-center gap-2">
                        <svg className="animate-spin h-5 w-5 text-blue-600" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        <span className="text-blue-700 font-medium">Transaction submitted, confirming...</span>
                    </div>
                </div>
            )}

            {isSuccess && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                    <div className="flex items-center gap-2">
                        <svg className="h-5 w-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span className="text-green-700 font-medium">Payment Confirmed!</span>
                    </div>
                </div>
            )}

            {/* Main Action Button */}
            {!paymentInitiated && !isSuccess && (
                <button
                    onClick={handleScanToPay}
                    className="w-full py-4 px-6 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-bold text-lg hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-3"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                    </svg>
                    {isConnected ? 'Pay Now' : 'Scan QR to Connect & Pay'}
                </button>
            )}

            {/* Instructions */}
            <div className="mt-4 text-sm text-gray-500 space-y-2">
                <p className="font-medium text-gray-700">How it works:</p>
                <ol className="list-decimal list-inside space-y-1">
                    <li>Click the button above</li>
                    <li>Scan QR code with your mobile wallet (MetaMask, Trust, Rainbow, etc.)</li>
                    <li>Approve the connection request</li>
                    <li>Approve the payment transaction</li>
                </ol>
            </div>

            {/* Supported Wallets */}
            <div className="mt-4 pt-4 border-t text-center">
                <p className="text-xs text-gray-400 mb-2">Works with 300+ wallets including:</p>
                <p className="text-xs text-gray-500 font-medium">MetaMask • Trust Wallet • Rainbow • Coinbase • Argent</p>
            </div>
        </div>
    );
}

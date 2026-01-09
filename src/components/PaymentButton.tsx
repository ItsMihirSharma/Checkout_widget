import { useState } from 'react';
import { ethers } from 'ethers';
import { useAccount, useWalletClient } from 'wagmi';
import { PAYMENT_ROUTER_ABI, PAYMENT_CONTRACT_ADDRESS } from '../config/contracts';

interface PaymentButtonProps {
    tokenAmount: string;
    tokenSymbol: string;
    isNativeToken: boolean;
    chainId: number;
    orderId: string;
    merchantId: string;
    onSuccess: (txHash: string) => void;
    onError: (error: string) => void;
}

export function PaymentButton({
    tokenAmount,
    tokenSymbol,
    isNativeToken,
    chainId,
    orderId,
    merchantId,
    onSuccess,
    onError
}: PaymentButtonProps) {
    const [isProcessing, setIsProcessing] = useState(false);
    const { address } = useAccount();
    const { data: walletClient } = useWalletClient();

    const handlePayment = async () => {
        if (!address || !walletClient) {
            onError('Wallet not connected');
            return;
        }

        // Validate merchantId is a valid Ethereum address
        if (!merchantId || !ethers.isAddress(merchantId)) {
            onError(`Invalid merchant address: "${merchantId}". Please provide a valid Ethereum address (0x...)`);
            return;
        }

        // Currently only supporting native token payments (ETH, MATIC, etc.)
        if (!isNativeToken) {
            onError('ERC20 token payments not yet supported. Please select the native token (ETH).');
            return;
        }

        setIsProcessing(true);

        try {
            const provider = new ethers.BrowserProvider(walletClient as any);
            const signer = await provider.getSigner();

            // ✅ NEW: Check if merchant is registered in ConfigStore
            const CONFIG_STORE_ADDRESS = '0xa00453A4B28156948B7187195421d8080DF6F191';
            const configStoreABI = [
                'function isMerchantRegistered(address merchant) view returns (bool)',
                'function getMerchantStake(address merchant) view returns (uint256)'
            ];

            const configStore = new ethers.Contract(
                CONFIG_STORE_ADDRESS,
                configStoreABI,
                provider
            );

            console.log('Checking merchant registration for:', merchantId);
            const isRegistered = await configStore.isMerchantRegistered(merchantId);

            if (!isRegistered) {
                onError(`❌ Merchant Not Registered\n\nThe merchant (${merchantId.slice(0, 6)}...${merchantId.slice(-4)}) is not registered in the payment system.\n\nMerchants must stake 0.1 ETH to accept payments. Please contact the merchant to register at the ConfigStore contract.`);
                return;
            }

            const merchantStake = await configStore.getMerchantStake(merchantId);
            console.log('✅ Merchant is registered with stake:', ethers.formatEther(merchantStake), 'ETH');

            // Create PaymentRouter contract instance
            const paymentRouter = new ethers.Contract(
                PAYMENT_CONTRACT_ADDRESS,
                PAYMENT_ROUTER_ABI,
                signer
            );

            // Convert orderId string to bytes32
            const orderIdBytes32 = ethers.id(orderId);

            console.log('Creating payment:', {
                merchant: merchantId,
                orderId: orderId,
                orderIdBytes32: orderIdBytes32,
                amount: tokenAmount,
                amountWei: ethers.parseEther(tokenAmount).toString(),
                contract: PAYMENT_CONTRACT_ADDRESS,
                from: address,
                merchantStake: ethers.formatEther(merchantStake) + ' ETH'
            });

            // Check if contract exists at this address
            const code = await provider.getCode(PAYMENT_CONTRACT_ADDRESS);
            if (code === '0x') {
                throw new Error(`No contract found at ${PAYMENT_CONTRACT_ADDRESS}. Please check the contract address or deploy the PaymentRouter contract.`);
            }

            // Call createPayment function on PaymentRouter
            // function createPayment(address merchant, bytes32 orderId) payable
            const tx = await paymentRouter.createPayment(
                merchantId,
                orderIdBytes32,
                {
                    value: ethers.parseEther(tokenAmount),
                    gasLimit: 500000 // Explicit gas limit to avoid estimation issues
                }
            );

            console.log('Transaction sent:', tx.hash);
            onSuccess(tx.hash);

        } catch (error: any) {
            console.error('Payment error:', error);

            if (error.code === 'ACTION_REJECTED') {
                onError('Transaction rejected by user');
            } else if (error.code === 'CALL_EXCEPTION') {
                // Contract call failed - likely merchant not registered
                onError(`Payment failed: The merchant (${merchantId.slice(0, 6)}...${merchantId.slice(-4)}) is not registered in the PaymentRouter contract at ${PAYMENT_CONTRACT_ADDRESS}. Please contact the merchant to register their wallet address.`);
            } else if (error.message?.includes('Merchant not registered')) {
                onError('Merchant is not registered in the payment system');
            } else if (error.message?.includes('Below minimum')) {
                onError('Payment amount is below the minimum required');
            } else if (error.message?.includes('Exceeds maximum')) {
                onError('Payment amount exceeds the maximum allowed');
            } else if (error.message?.includes('insufficient funds')) {
                onError('Insufficient funds in your wallet');
            } else if (error.message?.includes('No contract found')) {
                onError(error.message);
            } else {
                onError(error.message || 'Payment failed');
            }
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="space-y-4">
            {!isNativeToken && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-sm text-yellow-800">
                        ⚠️ ERC20 tokens not yet supported. Please select {tokenSymbol === 'ETH' ? 'ETH' : 'the native token'}.
                    </p>
                </div>
            )}

            <button
                onClick={handlePayment}
                disabled={isProcessing || !address || !isNativeToken}
                className={`w-full py-4 rounded-lg font-bold text-lg transition-all ${isProcessing || !address || !isNativeToken
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg hover:shadow-xl'
                    }`}
            >
                {isProcessing ? (
                    <span className="flex items-center justify-center">
                        <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Processing Payment...
                    </span>
                ) : (
                    `Pay ${tokenAmount} ${tokenSymbol}`
                )}
            </button>

            <p className="text-xs text-gray-500 text-center">
                Payment will be processed through the PaymentRouter smart contract
            </p>
        </div>
    );
}

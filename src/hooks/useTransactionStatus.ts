// Hook for tracking transaction status with merchant WebSocket confirmation
import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { SUPPORTED_CHAINS } from '../config/chains';
import { useWebSocketConfirmation } from './useWebSocketConfirmation';

export type TransactionStatus = 'idle' | 'pending' | 'confirming' | 'awaiting_merchant' | 'success' | 'failed';

export function useTransactionStatus(
    transactionHash: string | null,
    chainId: number | undefined,
    orderId?: string // Optional orderId for WebSocket confirmation
) {
    const [status, setStatus] = useState<TransactionStatus>('idle');
    const [confirmations, setConfirmations] = useState(0);
    const [blockNumber, setBlockNumber] = useState<number | null>(null);
    const [receipt, setReceipt] = useState<ethers.TransactionReceipt | null>(null);
    const [isTxMined, setIsTxMined] = useState(false);

    // WebSocket confirmation - connect immediately when we have a transactionHash
    // This ensures we're listening BEFORE the merchant processes the webhook
    const {
        isConfirmed: merchantConfirmed,
        merchantData,
        error: wsError
    } = useWebSocketConfirmation(
        orderId || null,
        transactionHash,
        !!transactionHash // Connect as soon as we have a transactionHash
    );

    // Update status when merchant confirms
    useEffect(() => {
        if (merchantConfirmed && status === 'awaiting_merchant') {
            console.log('✅ Merchant confirmed payment!');
            setStatus('success');
            if (merchantData?.confirmations) {
                setConfirmations(merchantData.confirmations);
            }
        }
    }, [merchantConfirmed, status, merchantData]);

    useEffect(() => {
        if (!transactionHash || !chainId) {
            setStatus('idle');
            return;
        }

        const chain = Object.values(SUPPORTED_CHAINS).find(c => c.chainId === chainId);
        if (!chain) return;

        const provider = new ethers.JsonRpcProvider(chain.rpcUrl);

        const checkTransaction = async () => {
            try {
                setStatus('pending');

                // Set a timeout for tx mining
                const timeoutId = setTimeout(() => {
                    console.log('Transaction mining timeout - moving to merchant confirmation');
                    setIsTxMined(true);
                    setStatus('awaiting_merchant');
                }, 60000); // 60 seconds for tx to mine

                // Wait for transaction to be mined (1 confirmation)
                const txReceipt = await provider.waitForTransaction(transactionHash, 1);

                clearTimeout(timeoutId);

                if (!txReceipt) {
                    setStatus('failed');
                    return;
                }

                setReceipt(txReceipt);
                setBlockNumber(txReceipt.blockNumber);
                setConfirmations(1);
                setIsTxMined(true);

                console.log('📦 Transaction mined! Now waiting for merchant confirmation...');

                // Move to awaiting merchant confirmation
                setStatus('awaiting_merchant');

            } catch (error) {
                console.error('Transaction tracking error:', error);
                // If RPC fails, still try merchant confirmation
                console.log('RPC error - waiting for merchant confirmation');
                setIsTxMined(true);
                setStatus('awaiting_merchant');
            }
        };

        checkTransaction();
    }, [transactionHash, chainId]);

    return {
        status,
        confirmations,
        blockNumber,
        receipt,
        merchantData,
        requiredConfirmations: 1 // Now just needs tx mined + merchant confirmation
    };
}

// Hook for gas estimation
import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { SUPPORTED_CHAINS } from '../config/chains';

export function useGasEstimation(
    chainId: number | undefined,
    estimatedGasUnits: bigint = 100000n
) {
    const [gasPrice, setGasPrice] = useState<bigint>(0n);
    const [totalGasCost, setTotalGasCost] = useState<string>('0');
    const [gasCostUSD, setGasCostUSD] = useState<string>('0');
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (!chainId) return;

        const fetchGasPrice = async () => {
            setIsLoading(true);
            try {
                const chain = Object.values(SUPPORTED_CHAINS).find(c => c.chainId === chainId);
                if (!chain) return;

                const provider = new ethers.JsonRpcProvider(chain.rpcUrl);
                const feeData = await provider.getFeeData();

                const effectiveGasPrice = feeData.gasPrice || 0n;
                setGasPrice(effectiveGasPrice);

                const totalCost = effectiveGasPrice * estimatedGasUnits;
                setTotalGasCost(ethers.formatEther(totalCost));

                // For USD calculation, we'd need the native token price
                // This is a simplified version
                setGasCostUSD('~$' + (parseFloat(ethers.formatEther(totalCost)) * 2000).toFixed(2));
            } catch (error) {
                console.error('Gas estimation error:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchGasPrice();

        // Refresh every 30 seconds
        const interval = setInterval(fetchGasPrice, 30000);
        return () => clearInterval(interval);
    }, [chainId, estimatedGasUnits]);

    return {
        gasPrice,
        totalGasCost,
        gasCostUSD,
        isLoading
    };
}

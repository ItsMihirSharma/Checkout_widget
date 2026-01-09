// Hook for USD to crypto price conversion with auto-refresh
import { useState, useEffect, useCallback } from 'react';
import { calculateTokenAmount, getNativeTokenPrice } from '../utils/priceOracle';
import { getTokenBySymbol } from '../config/tokens';

const PRICE_LOCK_DURATION = 5 * 60 * 1000; // 5 minutes

export function usePriceConversion(
    usdAmount: number,
    tokenSymbol: string,
    chainId: number,
    isNativeToken: boolean
) {
    const [tokenAmount, setTokenAmount] = useState<string>('0');
    const [exchangeRate, setExchangeRate] = useState<number>(0);
    const [priceLockedUntil, setPriceLockedUntil] = useState<Date | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchPrice = useCallback(async () => {
        if (!usdAmount || usdAmount <= 0) {
            setTokenAmount('0');
            setExchangeRate(0);
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            let price: number;
            let amount: string;

            if (isNativeToken) {
                price = await getNativeTokenPrice(chainId);
                amount = (usdAmount / price).toFixed(6);
            } else {
                const token = getTokenBySymbol(tokenSymbol);
                if (!token) {
                    throw new Error(`Token ${tokenSymbol} not found`);
                }
                const result = await calculateTokenAmount(usdAmount, token.coingeckoId);
                price = result.exchangeRate;
                amount = result.tokenAmount;
            }

            setTokenAmount(amount);
            setExchangeRate(price);
            setPriceLockedUntil(new Date(Date.now() + PRICE_LOCK_DURATION));
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch price');
            console.error('Price fetch error:', err);
        } finally {
            setIsLoading(false);
        }
    }, [usdAmount, tokenSymbol, chainId, isNativeToken]);

    // Initial fetch
    useEffect(() => {
        fetchPrice();
    }, [fetchPrice]);

    // Auto-refresh when price lock expires
    useEffect(() => {
        if (!priceLockedUntil) return;

        const timeUntilExpiry = priceLockedUntil.getTime() - Date.now();
        if (timeUntilExpiry <= 0) {
            fetchPrice();
            return;
        }

        const timer = setTimeout(() => {
            fetchPrice();
        }, timeUntilExpiry);

        return () => clearTimeout(timer);
    }, [priceLockedUntil, fetchPrice]);

    const refreshPrice = useCallback(() => {
        fetchPrice();
    }, [fetchPrice]);

    return {
        tokenAmount,
        exchangeRate,
        priceLockedUntil,
        isLoading,
        error,
        refreshPrice
    };
}

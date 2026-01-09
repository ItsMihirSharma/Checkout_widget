// Fetch cryptocurrency prices from CoinGecko API
export interface PriceData {
    usd: number;
    usd_24h_change: number;
    last_updated_at: number;
}

const COINGECKO_API = 'https://api.coingecko.com/api/v3';
const PRICE_CACHE = new Map<string, { price: PriceData; timestamp: number }>();
const CACHE_DURATION = 30000; // 30 seconds

export async function fetchTokenPrice(coingeckoId: string): Promise<number> {
    // Check cache
    const cached = PRICE_CACHE.get(coingeckoId);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
        return cached.price.usd;
    }

    try {
        const response = await fetch(
            `${COINGECKO_API}/simple/price?ids=${coingeckoId}&vs_currencies=usd&include_24hr_change=true&include_last_updated_at=true`
        );

        if (!response.ok) {
            throw new Error(`Failed to fetch price: ${response.statusText}`);
        }

        const data = await response.json();
        const priceData: PriceData = data[coingeckoId];

        if (!priceData || !priceData.usd) {
            throw new Error(`Price data not available for ${coingeckoId}`);
        }

        // Cache the result
        PRICE_CACHE.set(coingeckoId, {
            price: priceData,
            timestamp: Date.now()
        });

        return priceData.usd;
    } catch (error) {
        console.error('Error fetching token price:', error);
        // Return cached price if available, even if expired
        if (cached) {
            return cached.price.usd;
        }
        throw error;
    }
}

export async function calculateTokenAmount(
    usdAmount: number,
    coingeckoId: string
): Promise<{ tokenAmount: string; exchangeRate: number }> {
    const price = await fetchTokenPrice(coingeckoId);
    const tokenAmount = (usdAmount / price).toFixed(6);

    return {
        tokenAmount,
        exchangeRate: price
    };
}

// Get native token price by chain
export async function getNativeTokenPrice(chainId: number): Promise<number> {
    const coingeckoIds: Record<number, string> = {
        1: 'ethereum',
        11155111: 'ethereum', // Sepolia uses ETH
        137: 'matic-network',
        42161: 'ethereum', // Arbitrum uses ETH
        8453: 'ethereum' // Base uses ETH
    };

    const id = coingeckoIds[chainId];
    if (!id) {
        throw new Error(`Unsupported chain ID: ${chainId}`);
    }

    return fetchTokenPrice(id);
}

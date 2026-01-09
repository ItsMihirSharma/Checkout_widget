// Token configurations for different chains
export interface TokenConfig {
    symbol: string;
    name: string;
    decimals: number;
    addresses: {
        [chainId: number]: string;
    };
    coingeckoId: string;
}

// Zero address for native tokens
export const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000';

export const SUPPORTED_TOKENS: Record<string, TokenConfig> = {
    USDC: {
        symbol: 'USDC',
        name: 'USD Coin',
        decimals: 6,
        coingeckoId: 'usd-coin',
        addresses: {
            1: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', // Ethereum
            11155111: '0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238', // Sepolia
            56: '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d', // BSC
            137: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174', // Polygon
            43114: '0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E', // Avalanche
            42161: '0xFF970A61A04b1cA14834A43f5dE4533eBDDB5CC8', // Arbitrum
            10: '0x7F5c764cBc14f9669B88837ca1490cCa17c31607', // Optimism
            8453: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' // Base
        }
    },
    USDT: {
        symbol: 'USDT',
        name: 'Tether USD',
        decimals: 6,
        coingeckoId: 'tether',
        addresses: {
            1: '0xdAC17F958D2ee523a2206206994597C13D831ec7', // Ethereum
            11155111: '0xaA8E23Fb1079EA71e0a56F48a2aA51851D8433D0', // Sepolia
            56: '0x55d398326f99059fF775485246999027B3197955', // BSC
            137: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F', // Polygon
            43114: '0x9702230A8Ea53601f5cD2dc00fDBc13d4dF4A8c7', // Avalanche
            42161: '0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9', // Arbitrum
            10: '0x94b008aA00579c1307B0EF2c499aD98a8ce58e58', // Optimism
        }
    },
    DAI: {
        symbol: 'DAI',
        name: 'Dai Stablecoin',
        decimals: 18,
        coingeckoId: 'dai',
        addresses: {
            1: '0x6B175474E89094C44Da98b954EedeAC495271d0F', // Ethereum
            11155111: '0xFF34B3d4Aee8ddCd6F9AFFFB6Fe49bD371b8a357', // Sepolia
            56: '0x1AF3F329e8BE154074D8769D1FFa4eE058B1DBc3', // BSC
            137: '0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063', // Polygon
            43114: '0xd586E7F844cEa2F87f50152665BCbc2C279D8d70', // Avalanche
            42161: '0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1', // Arbitrum
            10: '0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1' // Optimism
        }
    }
};

export function getTokenAddress(tokenSymbol: string, chainId: number): string | undefined {
    const token = SUPPORTED_TOKENS[tokenSymbol];
    return token?.addresses[chainId];
}

export function getTokenBySymbol(symbol: string): TokenConfig | undefined {
    return SUPPORTED_TOKENS[symbol];
}

export function getAvailableTokensForChain(chainId: number): TokenConfig[] {
    return Object.values(SUPPORTED_TOKENS).filter(
        token => token.addresses[chainId] !== undefined
    );
}

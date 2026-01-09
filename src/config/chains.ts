// Chain configurations for the checkout widget
export interface ChainConfig {
    chainId: number;
    name: string;
    rpcUrl: string;
    blockExplorer: string;
    nativeToken: {
        symbol: string;
        decimals: number;
        name: string;
    };
    logo?: string;
}

export const SUPPORTED_CHAINS: Record<string, ChainConfig> = {
    sepolia: {
        chainId: 11155111,
        name: 'Sepolia Testnet',
        rpcUrl: 'https://eth-sepolia.g.alchemy.com/v2/ANMWLtkJVa9CdFDAkrvNn',
        blockExplorer: 'https://sepolia.etherscan.io',
        nativeToken: {
            symbol: 'ETH',
            decimals: 18,
            name: 'Sepolia Ether'
        }
    },
    ethereum: {
        chainId: 1,
        name: 'Ethereum',
        rpcUrl: 'https://eth-mainnet.g.alchemy.com/v2/demo',
        blockExplorer: 'https://etherscan.io',
        nativeToken: {
            symbol: 'ETH',
            decimals: 18,
            name: 'Ether'
        }
    },
    bsc: {
        chainId: 56,
        name: 'BNB Smart Chain',
        rpcUrl: 'https://bsc-dataseed1.binance.org',
        blockExplorer: 'https://bscscan.com',
        nativeToken: {
            symbol: 'BNB',
            decimals: 18,
            name: 'BNB'
        }
    },
    polygon: {
        chainId: 137,
        name: 'Polygon',
        rpcUrl: 'https://polygon-rpc.com',
        blockExplorer: 'https://polygonscan.com',
        nativeToken: {
            symbol: 'MATIC',
            decimals: 18,
            name: 'Polygon'
        }
    },
    avalanche: {
        chainId: 43114,
        name: 'Avalanche C-Chain',
        rpcUrl: 'https://api.avax.network/ext/bc/C/rpc',
        blockExplorer: 'https://snowtrace.io',
        nativeToken: {
            symbol: 'AVAX',
            decimals: 18,
            name: 'Avalanche'
        }
    },
    arbitrum: {
        chainId: 42161,
        name: 'Arbitrum One',
        rpcUrl: 'https://arb1.arbitrum.io/rpc',
        blockExplorer: 'https://arbiscan.io',
        nativeToken: {
            symbol: 'ETH',
            decimals: 18,
            name: 'Ether'
        }
    },
    optimism: {
        chainId: 10,
        name: 'Optimism',
        rpcUrl: 'https://mainnet.optimism.io',
        blockExplorer: 'https://optimistic.etherscan.io',
        nativeToken: {
            symbol: 'ETH',
            decimals: 18,
            name: 'Ether'
        }
    },
    base: {
        chainId: 8453,
        name: 'Base',
        rpcUrl: 'https://mainnet.base.org',
        blockExplorer: 'https://basescan.org',
        nativeToken: {
            symbol: 'ETH',
            decimals: 18,
            name: 'Ether'
        }
    }
};

export function getChainById(chainId: number): ChainConfig | undefined {
    return Object.values(SUPPORTED_CHAINS).find(chain => chain.chainId === chainId);
}

export function getChainByName(name: string): ChainConfig | undefined {
    return SUPPORTED_CHAINS[name.toLowerCase()];
}

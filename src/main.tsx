import { StrictMode } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

import '@rainbow-me/rainbowkit/styles.css';
import {
    getDefaultConfig,
    RainbowKitProvider,
    connectorsForWallets,
} from '@rainbow-me/rainbowkit';
import {
    metaMaskWallet,
    coinbaseWallet,
    walletConnectWallet,
    injectedWallet,
    rainbowWallet,
    trustWallet,
} from '@rainbow-me/rainbowkit/wallets';
import { WagmiProvider, createConfig, http } from 'wagmi';
import { mainnet, sepolia, polygon, arbitrum, base } from 'wagmi/chains';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';

const projectId = import.meta.env?.VITE_WALLETCONNECT_PROJECT_ID || '21fef48091f12692cad574a6f7753643';

// Explicitly configure wallets for better MetaMask support
const connectors = connectorsForWallets(
    [
        {
            groupName: 'Popular',
            wallets: [
                injectedWallet,    // Catches any injected wallet (MetaMask, etc)
                metaMaskWallet,    // Explicit MetaMask support
                coinbaseWallet,
                walletConnectWallet,
                rainbowWallet,
                trustWallet,
            ],
        },
    ],
    {
        appName: 'Web3Pay Checkout',
        projectId,
    }
);

const config = createConfig({
    connectors,
    chains: [mainnet, sepolia, polygon, arbitrum, base],
    transports: {
        [mainnet.id]: http(),
        [sepolia.id]: http(),
        [polygon.id]: http(),
        [arbitrum.id]: http(),
        [base.id]: http(),
    },
});

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <WagmiProvider config={config}>
            <QueryClientProvider client={queryClient}>
                <RainbowKitProvider>
                    <App />
                </RainbowKitProvider>
            </QueryClientProvider>
        </WagmiProvider>
    </StrictMode>
);

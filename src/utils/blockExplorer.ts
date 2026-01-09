// Generate block explorer links
import { SUPPORTED_CHAINS } from '../config/chains';

export function getExplorerLink(
    chainId: number,
    hash: string,
    type: 'tx' | 'address' | 'block' = 'tx'
): string {
    const chain = Object.values(SUPPORTED_CHAINS).find(c => c.chainId === chainId);

    if (!chain) {
        return '#';
    }

    const baseUrl = chain.blockExplorer;

    switch (type) {
        case 'tx':
            return `${baseUrl}/tx/${hash}`;
        case 'address':
            return `${baseUrl}/address/${hash}`;
        case 'block':
            return `${baseUrl}/block/${hash}`;
        default:
            return baseUrl;
    }
}

export function truncateAddress(address: string, chars = 4): string {
    if (!address || address.length < chars * 2 + 2) {
        return address;
    }
    return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}

export function truncateHash(hash: string, chars = 6): string {
    if (!hash || hash.length < chars * 2 + 2) {
        return hash;
    }
    return `${hash.slice(0, chars + 2)}...${hash.slice(-chars)}`;
}

import { useState, useEffect } from 'react';
import { getAvailableTokensForChain } from '../config/tokens';
import { SUPPORTED_CHAINS } from '../config/chains';
import { useAccount, useBalance } from 'wagmi';
import { ethers } from 'ethers';

interface TokenSelectorProps {
    chainId: number;
    selectedToken: string;
    onTokenSelect: (token: string, isNative: boolean) => void;
}

export function TokenSelector({ chainId, selectedToken, onTokenSelect }: TokenSelectorProps) {
    const { address } = useAccount();
    const chain = Object.values(SUPPORTED_CHAINS).find(c => c.chainId === chainId);

    // Get native token balance
    const { data: nativeBalance } = useBalance({
        address: address,
    });

    const availableTokens = getAvailableTokensForChain(chainId);

    const handleTokenClick = (tokenSymbol: string, isNative: boolean) => {
        onTokenSelect(tokenSymbol, isNative);
    };

    return (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">Select Token</h2>

            <div className="space-y-3">
                {/* Native Token */}
                {chain && (
                    <button
                        onClick={() => handleTokenClick(chain.nativeToken.symbol, true)}
                        className={`w-full p-4 rounded-lg border-2 transition-all text-left ${selectedToken === chain.nativeToken.symbol
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                            }`}
                    >
                        <div className="flex justify-between items-center">
                            <div>
                                <div className="font-semibold">{chain.nativeToken.symbol}</div>
                                <div className="text-sm text-gray-500">{chain.nativeToken.name}</div>
                            </div>
                            <div className="text-right">
                                {nativeBalance && (
                                    <div className="text-sm">
                                        {parseFloat(ethers.formatEther(nativeBalance.value)).toFixed(4)}
                                    </div>
                                )}
                            </div>
                        </div>
                    </button>
                )}

                {/* ERC20 Tokens */}
                {availableTokens.map((token) => (
                    <button
                        key={token.symbol}
                        onClick={() => handleTokenClick(token.symbol, false)}
                        className={`w-full p-4 rounded-lg border-2 transition-all text-left ${selectedToken === token.symbol
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                            }`}
                    >
                        <div className="flex justify-between items-center">
                            <div>
                                <div className="font-semibold">{token.symbol}</div>
                                <div className="text-sm text-gray-500">{token.name}</div>
                            </div>
                        </div>
                    </button>
                ))}
            </div>
        </div>
    );
}

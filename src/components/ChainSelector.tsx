
import { SUPPORTED_CHAINS } from '../config/chains';
import { useAccount, useSwitchChain } from 'wagmi';

interface ChainSelectorProps {
    selectedChainId: number;
    onChainSelect: (chainId: number) => void;
}

export function ChainSelector({ selectedChainId, onChainSelect }: ChainSelectorProps) {
    const { chain } = useAccount();
    const { switchChain } = useSwitchChain();

    const handleChainClick = async (chainId: number) => {
        onChainSelect(chainId);
        if (chain?.id !== chainId && switchChain) {
            try {
                await switchChain({ chainId });
            } catch (error) {
                console.error('Failed to switch chain:', error);
            }
        }
    };

    return (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">Select Network</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {Object.values(SUPPORTED_CHAINS).map((chainConfig) => (
                    <button
                        key={chainConfig.chainId}
                        onClick={() => handleChainClick(chainConfig.chainId)}
                        className={`p-4 rounded-lg border-2 transition-all ${selectedChainId === chainConfig.chainId
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                    >
                        <div className="font-semibold">{chainConfig.name}</div>
                        <div className="text-sm text-gray-500">{chainConfig.nativeToken.symbol}</div>
                    </button>
                ))}
            </div>

            {chain && chain.id !== selectedChainId && (
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
                    <p className="text-sm text-yellow-800">
                        ⚠️ Please switch to {SUPPORTED_CHAINS[Object.keys(SUPPORTED_CHAINS).find(k => SUPPORTED_CHAINS[k].chainId === selectedChainId) || '']?.name}
                    </p>
                </div>
            )}
        </div>
    );
}

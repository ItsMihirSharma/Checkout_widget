

interface GasEstimatorProps {
    totalGasCost: string;
    gasCostUSD: string;
    nativeSymbol: string;
}

export function GasEstimator({ totalGasCost, gasCostUSD, nativeSymbol }: GasEstimatorProps) {
    return (
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="font-semibold mb-2">Estimated Gas Fee</h3>
            <div className="flex justify-between items-center">
                <span className="text-gray-600">Gas Cost:</span>
                <div className="text-right">
                    <div className="font-semibold">{parseFloat(totalGasCost).toFixed(6)} {nativeSymbol}</div>
                    <div className="text-sm text-gray-500">{gasCostUSD}</div>
                </div>
            </div>
        </div>
    );
}

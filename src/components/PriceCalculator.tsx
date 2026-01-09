import { useState, useEffect } from 'react';

interface PriceCalculatorProps {
    priceLockedUntil: Date | null;
    onRefresh: () => void;
}

export function PriceCalculator({ priceLockedUntil, onRefresh }: PriceCalculatorProps) {
    const [timeLeft, setTimeLeft] = useState<number>(0);

    useEffect(() => {
        if (!priceLockedUntil) return;

        const updateTimer = () => {
            const now = Date.now();
            const diff = priceLockedUntil.getTime() - now;
            setTimeLeft(Math.max(0, Math.floor(diff / 1000)));
        };

        updateTimer();
        const interval = setInterval(updateTimer, 1000);

        return () => clearInterval(interval);
    }, [priceLockedUntil]);

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    return (
        <div className="bg-blue-50 rounded-lg p-4 mb-6">
            <div className="flex justify-between items-center">
                <div>
                    <p className="text-sm text-gray-600">Price locked for:</p>
                    <p className="text-2xl font-bold text-blue-600">
                        {minutes}:{seconds.toString().padStart(2, '0')}
                    </p>
                </div>
                <button
                    onClick={onRefresh}
                    disabled={timeLeft > 0}
                    className={`px-4 py-2 rounded-lg font-semibold ${timeLeft > 0
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            : 'bg-blue-500 text-white hover:bg-blue-600'
                        }`}
                >
                    Refresh Price
                </button>
            </div>
            {timeLeft === 0 && (
                <p className="text-sm text-orange-600 mt-2">
                    ⚠️ Price lock expired. Click refresh to get new price.
                </p>
            )}
        </div>
    );
}

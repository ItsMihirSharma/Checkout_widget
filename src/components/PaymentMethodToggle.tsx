import React from 'react';

interface PaymentMethodToggleProps {
    selectedMethod: 'wallet' | 'qr';
    onMethodSelect: (method: 'wallet' | 'qr') => void;
}

export function PaymentMethodToggle({ selectedMethod, onMethodSelect }: PaymentMethodToggleProps) {
    return (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">Payment Method</h2>
            <div className="grid grid-cols-2 gap-4">
                {/* Pay via Wallet */}
                <button
                    onClick={() => onMethodSelect('wallet')}
                    className={`p-4 rounded-lg border-2 transition-all ${selectedMethod === 'wallet'
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                >
                    <div className="flex flex-col items-center">
                        <svg className="w-8 h-8 mb-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <span className="font-semibold">Pay via Wallet</span>
                        <span className="text-sm text-gray-500">MetaMask, WalletConnect</span>
                    </div>
                </button>

                {/* Pay via QR */}
                <button
                    onClick={() => onMethodSelect('qr')}
                    className={`p-4 rounded-lg border-2 transition-all ${selectedMethod === 'qr'
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                >
                    <div className="flex flex-col items-center">
                        <svg className="w-8 h-8 mb-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                        </svg>
                        <span className="font-semibold">Pay via QR</span>
                        <span className="text-sm text-gray-500">Scan & send manually</span>
                    </div>
                </button>
            </div>
        </div>
    );
}

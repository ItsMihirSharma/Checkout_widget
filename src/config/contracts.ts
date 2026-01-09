// Payment contract configuration
export const PAYMENT_CONTRACT_ADDRESS = '0x5a5CB666eD776efAFcF05862353285Fb05f28465'; // PaymentRouter on Sepolia (with ConfigStore 0xa004...)

// ERC20 Token ABI (minimal - just what we need) - JSON format for wagmi
export const ERC20_ABI = [
    {
        name: 'balanceOf',
        type: 'function',
        stateMutability: 'view',
        inputs: [{ name: 'owner', type: 'address' }],
        outputs: [{ name: '', type: 'uint256' }]
    },
    {
        name: 'decimals',
        type: 'function',
        stateMutability: 'view',
        inputs: [],
        outputs: [{ name: '', type: 'uint8' }]
    },
    {
        name: 'symbol',
        type: 'function',
        stateMutability: 'view',
        inputs: [],
        outputs: [{ name: '', type: 'string' }]
    },
    {
        name: 'approve',
        type: 'function',
        stateMutability: 'nonpayable',
        inputs: [
            { name: 'spender', type: 'address' },
            { name: 'amount', type: 'uint256' }
        ],
        outputs: [{ name: '', type: 'bool' }]
    },
    {
        name: 'allowance',
        type: 'function',
        stateMutability: 'view',
        inputs: [
            { name: 'owner', type: 'address' },
            { name: 'spender', type: 'address' }
        ],
        outputs: [{ name: '', type: 'uint256' }]
    }
] as const;

// PaymentRouter ABI - JSON format for wagmi
export const PAYMENT_ROUTER_ABI = [
    // Main payment function
    {
        name: 'createPayment',
        type: 'function',
        stateMutability: 'payable',
        inputs: [
            { name: 'merchant', type: 'address' },
            { name: 'orderId', type: 'bytes32' }
        ],
        outputs: [{ name: 'paymentId', type: 'bytes32' }]
    },
    // Events
    {
        name: 'PaymentCreated',
        type: 'event',
        inputs: [
            { name: 'paymentId', type: 'bytes32', indexed: true },
            { name: 'merchant', type: 'address', indexed: true },
            { name: 'customer', type: 'address', indexed: true },
            { name: 'amount', type: 'uint256', indexed: false },
            { name: 'orderId', type: 'bytes32', indexed: false }
        ]
    },
    {
        name: 'PaymentCompleted',
        type: 'event',
        inputs: [
            { name: 'paymentId', type: 'bytes32', indexed: true },
            { name: 'merchant', type: 'address', indexed: true },
            { name: 'merchantAmount', type: 'uint256', indexed: false },
            { name: 'platformFee', type: 'uint256', indexed: false },
            { name: 'listenerFee', type: 'uint256', indexed: false }
        ]
    },
    // View functions
    {
        name: 'processedPayments',
        type: 'function',
        stateMutability: 'view',
        inputs: [{ name: '', type: 'bytes32' }],
        outputs: [{ name: '', type: 'bool' }]
    },
    {
        name: 'minPaymentAmount',
        type: 'function',
        stateMutability: 'view',
        inputs: [],
        outputs: [{ name: '', type: 'uint256' }]
    },
    {
        name: 'maxPaymentAmount',
        type: 'function',
        stateMutability: 'view',
        inputs: [],
        outputs: [{ name: '', type: 'uint256' }]
    }
] as const;

export interface PaymentContractConfig {
    address: string;
    abi: typeof PAYMENT_ROUTER_ABI;
}

export const getPaymentContract = (): PaymentContractConfig => ({
    address: PAYMENT_CONTRACT_ADDRESS,
    abi: PAYMENT_ROUTER_ABI
});

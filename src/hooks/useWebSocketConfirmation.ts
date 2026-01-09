/**
 * WebSocket hook for merchant confirmation
 * Connects to merchant backend and listens for payment-received event
 */
import { useState, useEffect, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

// Default to localhost for development, can be configured via env
const MERCHANT_WS_URL = import.meta.env.VITE_MERCHANT_WS_URL || 'http://localhost:3000';

interface PaymentReceivedData {
    orderId: string;
    status: string;
    transactionHash: string;
    confirmations: number;
}

interface UseWebSocketConfirmationResult {
    isConnected: boolean;
    isConfirmed: boolean;
    merchantData: PaymentReceivedData | null;
    error: string | null;
}

export function useWebSocketConfirmation(
    orderId: string | null,
    transactionHash: string | null,
    enabled: boolean = true
): UseWebSocketConfirmationResult {
    const [isConnected, setIsConnected] = useState(false);
    const [isConfirmed, setIsConfirmed] = useState(false);
    const [merchantData, setMerchantData] = useState<PaymentReceivedData | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [socket, setSocket] = useState<Socket | null>(null);

    useEffect(() => {
        // Don't connect if not enabled or no orderId
        if (!enabled || !orderId || !transactionHash) {
            return;
        }

        console.log('🔌 Connecting to merchant WebSocket...', MERCHANT_WS_URL);

        const newSocket = io(MERCHANT_WS_URL, {
            transports: ['websocket', 'polling'],
            timeout: 10000,
            reconnectionAttempts: 5,
            reconnectionDelay: 2000,
        });

        newSocket.on('connect', () => {
            console.log('✅ Connected to merchant WebSocket');
            setIsConnected(true);
            setError(null);

            // Join the order room to receive updates for this specific order
            newSocket.emit('join-order', orderId);
            console.log('📋 Joined order room:', orderId);

            // Also join transactionHash room (merchant may emit to either)
            if (transactionHash) {
                newSocket.emit('join-order', transactionHash);
                console.log('📋 Joined txHash room:', transactionHash);
            }
        });

        newSocket.on('disconnect', () => {
            console.log('❌ Disconnected from merchant WebSocket');
            setIsConnected(false);
        });

        newSocket.on('connect_error', (err) => {
            console.error('WebSocket connection error:', err.message);
            setError(`Connection failed: ${err.message}`);
        });

        // Listen for payment confirmation from merchant
        newSocket.on('payment-received', (data: PaymentReceivedData) => {
            console.log('💰 Payment received event from merchant:', data);

            // Verify this is for our transaction
            if (data.transactionHash === transactionHash || data.orderId === orderId) {
                setIsConfirmed(true);
                setMerchantData(data);
                console.log('✅ Merchant confirmed payment!');
            }
        });

        // Also listen for order status updates
        newSocket.on('order-status-update', (data: any) => {
            console.log('📦 Order status update:', data);
            if (data.status === 'PAYMENT_CONFIRMED') {
                setIsConfirmed(true);
                setMerchantData(data);
            }
        });

        setSocket(newSocket);

        // Cleanup on unmount
        return () => {
            console.log('🔌 Disconnecting from merchant WebSocket');
            newSocket.emit('leave-order', orderId);
            newSocket.disconnect();
        };
    }, [orderId, transactionHash, enabled]);

    // Fallback timeout - if no confirmation in 60s, assume success
    useEffect(() => {
        if (!enabled || isConfirmed) return;

        const timeout = setTimeout(() => {
            if (!isConfirmed) {
                console.log('⏱️ WebSocket timeout - assuming payment successful');
                setIsConfirmed(true);
                setMerchantData({
                    orderId: orderId || '',
                    status: 'TIMEOUT_ASSUMED_SUCCESS',
                    transactionHash: transactionHash || '',
                    confirmations: 0
                });
            }
        }, 60000); // 60 second timeout

        return () => clearTimeout(timeout);
    }, [enabled, isConfirmed, orderId, transactionHash]);

    return {
        isConnected,
        isConfirmed,
        merchantData,
        error
    };
}

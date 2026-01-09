// PostMessage communication with parent window
export interface PaymentSuccessMessage {
    type: 'PAYMENT_SUCCESS';
    data: {
        orderId: string;
        transactionHash: string;
        amount: string;
        token: string;
        chain: number;
        blockNumber: number;
        timestamp: number;
    };
}

export interface PaymentErrorMessage {
    type: 'PAYMENT_ERROR';
    data: {
        orderId: string;
        error: string;
        code?: string;
    };
}

export interface PaymentCancelledMessage {
    type: 'PAYMENT_CANCELLED';
    data: {
        orderId: string;
    };
}

export type ParentMessage = PaymentSuccessMessage | PaymentErrorMessage | PaymentCancelledMessage;

export function sendMessageToParent(message: ParentMessage, targetOrigin: string = '*'): void {
    if (window.opener) {
        try {
            window.opener.postMessage(message, targetOrigin);
            console.log('Message sent to parent:', message.type);
        } catch (error) {
            console.error('Failed to send message to parent:', error);
        }
    } else {
        console.warn('No parent window found (window.opener is null)');
    }
}

export function sendSuccessMessage(
    orderId: string,
    transactionHash: string,
    amount: string,
    token: string,
    chainId: number,
    blockNumber: number,
    returnUrl?: string
): void {
    const message: PaymentSuccessMessage = {
        type: 'PAYMENT_SUCCESS',
        data: {
            orderId,
            transactionHash,
            amount,
            token,
            chain: chainId,
            blockNumber,
            timestamp: Date.now()
        }
    };

    sendMessageToParent(message, returnUrl);
}

export function sendErrorMessage(
    orderId: string,
    error: string,
    code?: string,
    returnUrl?: string
): void {
    const message: PaymentErrorMessage = {
        type: 'PAYMENT_ERROR',
        data: {
            orderId,
            error,
            code
        }
    };

    sendMessageToParent(message, returnUrl);
}

export function sendCancelledMessage(orderId: string, returnUrl?: string): void {
    const message: PaymentCancelledMessage = {
        type: 'PAYMENT_CANCELLED',
        data: {
            orderId
        }
    };

    sendMessageToParent(message, returnUrl);
}

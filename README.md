# Web3Pay Standalone Checkout Widget

A 100% client-side cryptocurrency checkout widget that runs entirely in the browser with no backend dependencies.

## Features

- ✅ **100% Client-Side**: No backend required
- ✅ **Multi-Chain Support**: Ethereum, Sepolia, Polygon, Arbitrum, Base
- ✅ **Multiple Tokens**: Native tokens (ETH, MATIC) + USDC, USDT, DAI
- ✅ **Wallet Integration**: RainbowKit (MetaMask, WalletConnect, Coinbase, etc.)
- ✅ **Real-Time Pricing**: CoinGecko API integration
- ✅ **Gas Estimation**: Live gas price tracking
- ✅ **Transaction Tracking**: Confirmation progress monitoring
- ✅ **postMessage Communication**: Sends results to parent window
- ✅ **Mobile Optimized**: Responsive design, WebView compatible
- ✅ **IPFS Ready**: Static build with relative paths

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

Visit `http://localhost:5175` with URL parameters:

```
http://localhost:5175?orderId=ORDER123&amount=99.99&merchantId=0xMERCHANT&currency=USD&items=[{"name":"Product","quantity":1,"price":99.99}]
```

## Build for Production

```bash
npm run build
```

This creates a `dist/` folder with static files ready for deployment.

## URL Parameters

| Parameter | Required | Description |
|-----------|----------|-------------|
| `orderId` | Yes | Unique order identifier |
| `amount` | Yes | Total amount in USD |
| `merchantId` | Yes | Merchant wallet address |
| `currency` | No | Currency code (default: USD) |
| `returnUrl` | No | URL for postMessage origin |
| `items` | No | JSON array of order items |

## Usage Example

### Open in New Window

```javascript
const checkoutUrl = new URL('https://checkout.web3pay.com');
checkoutUrl.searchParams.set('orderId', 'ORDER123');
checkoutUrl.searchParams.set('amount', '99.99');
checkoutUrl.searchParams.set('merchantId', '0xYourAddress');
checkoutUrl.searchParams.set('returnUrl', window.location.origin);

const checkoutWindow = window.open(
  checkoutUrl.toString(),
  'web3pay-checkout',
  'width=600,height=800'
);

// Listen for payment result
window.addEventListener('message', (event) => {
  if (event.data.type === 'PAYMENT_SUCCESS') {
    console.log('Payment successful!', event.data);
    // Handle success
  } else if (event.data.type === 'PAYMENT_ERROR') {
    console.error('Payment failed:', event.data);
    // Handle error
  }
});
```

## postMessage Events

### Success Event

```javascript
{
  type: 'PAYMENT_SUCCESS',
  data: {
    orderId: 'ORDER123',
    transactionHash: '0x...',
    amount: '0.0285',
    token: 'ETH',
    chain: 11155111,
    blockNumber: 12345678,
    timestamp: 1234567890
  }
}
```

### Error Event

```javascript
{
  type: 'PAYMENT_ERROR',
  data: {
    orderId: 'ORDER123',
    error: 'Transaction rejected by user',
    code: 'ACTION_REJECTED'
  }
}
```

### Cancelled Event

```javascript
{
  type: 'PAYMENT_CANCELLED',
  data: {
    orderId: 'ORDER123'
  }
}
```

## Configuration

Update contract addresses in `src/config/contracts.ts`:

```typescript
export const PAYMENT_CONTRACT_ADDRESS = '0xYourContractAddress';
```

Update RPC URLs in `src/config/chains.ts` with your Alchemy/Infura keys.

Update WalletConnect Project ID in `src/main.tsx`:

```typescript
projectId: 'YOUR_PROJECT_ID' // Get from https://cloud.walletconnect.com
```

## Deployment

### IPFS Deployment

```bash
npm run build
ipfs add -r dist/
```

### Static Hosting

Upload the `dist/` folder to any static hosting service:
- Vercel
- Netlify
- GitHub Pages
- AWS S3
- Cloudflare Pages

## Testing

Create a test HTML file:

```html
<!DOCTYPE html>
<html>
<head>
  <title>Test Checkout</title>
</head>
<body>
  <button onclick="openCheckout()">Pay with Crypto</button>

  <script>
    function openCheckout() {
      const url = new URL('http://localhost:5173');
      url.searchParams.set('orderId', 'TEST' + Date.now());
      url.searchParams.set('amount', '10.00');
      url.searchParams.set('merchantId', '0xYourAddress');
      
      window.open(url.toString(), 'checkout', 'width=600,height=800');
    }

    window.addEventListener('message', (event) => {
      console.log('Received message:', event.data);
      if (event.data.type === 'PAYMENT_SUCCESS') {
        alert('Payment successful! TX: ' + event.data.data.transactionHash);
      }
    });
  </script>
</body>
</html>
```

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **RainbowKit** - Wallet connection
- **Wagmi** - Ethereum hooks
- **ethers.js v6** - Blockchain interaction
- **Tailwind CSS** - Styling
- **CoinGecko API** - Price data

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Security

- All transactions require user approval in wallet
- No private keys stored or transmitted
- All contract interactions are client-side
- Price data from CoinGecko (public API)
- Open source and auditable

## License

MIT

## Support

For issues or questions, please open an issue on GitHub.

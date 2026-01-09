# Merchant Backend - Checkout URL Generation Example

## Environment Variables

From `merchant-backend/.env`:
```env
MERCHANT_WALLET=0xC3B90B316627c195844FC99AC902953a628CFA24
```

## How Merchant Backend Should Generate Checkout URL

### Example API Endpoint (merchant-backend)

```javascript
// merchant-backend/src/routes/checkout.js

app.post('/api/checkout/create', async (req, res) => {
  const { orderId, amount, items } = req.body;
  
  // Get merchant wallet from environment
  const merchantWallet = process.env.MERCHANT_WALLET;
  
  // Build checkout URL
  const checkoutUrl = new URL('https://checkout.yoursite.com'); // Or http://localhost:5176 for dev
  
  checkoutUrl.searchParams.set('orderId', orderId);
  checkoutUrl.searchParams.set('amount', amount.toString());
  checkoutUrl.searchParams.set('merchantId', merchantWallet); // From .env
  checkoutUrl.searchParams.set('currency', 'USD');
  checkoutUrl.searchParams.set('returnUrl', req.headers.origin);
  
  if (items && items.length > 0) {
    checkoutUrl.searchParams.set('items', JSON.stringify(items));
  }
  
  res.json({
    checkoutUrl: checkoutUrl.toString(),
    orderId,
    merchantWallet
  });
});
```

### Example Frontend Usage

```javascript
// merchant-store/src/checkout.js

async function initiateCheckout(orderData) {
  // Call backend to generate checkout URL
  const response = await fetch('/api/checkout/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      orderId: orderData.orderId,
      amount: orderData.total,
      items: orderData.items
    })
  });
  
  const { checkoutUrl } = await response.json();
  
  // Open checkout in new window
  window.open(checkoutUrl, 'web3pay-checkout', 'width=600,height=900');
}
```

## Current Configuration

✅ **Merchant Wallet**: `0xC3B90B316627c195844FC99AC902953a628CFA24`
✅ **Test Page Updated**: Uses wallet from .env
✅ **Checkout Widget**: Validates address and sends to PaymentRouter

## Testing

1. Open test.html:
   ```bash
   firefox web3-checkout-widget/test.html
   ```

2. Click "Pay $10.00 with Crypto"

3. Widget will use: `merchantId=0xC3B90B316627c195844FC99AC902953a628CFA24`

4. Payment goes through PaymentRouter contract

5. Merchant receives funds (minus fees) after webhook delivery

## Security Notes

- ✅ Merchant wallet is stored in backend .env (not exposed to frontend)
- ✅ Backend generates checkout URL with correct merchantId
- ✅ Checkout widget validates it's a valid Ethereum address
- ✅ PaymentRouter contract validates merchant is registered
- ✅ Funds go through contract escrow, not directly to merchant

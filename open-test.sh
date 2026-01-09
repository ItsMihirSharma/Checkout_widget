#!/bin/bash

# Open Web3Pay Checkout Test Page
# This script opens the test page with cache disabled

echo "🚀 Opening Web3Pay Checkout Test Page..."
echo ""
echo "Merchant Wallet: 0xC3B90B316627c195844FC99AC902953a628CFA24"
echo "Checkout URL: http://localhost:5176"
echo ""

# Get the absolute path
TEST_FILE="/home/lordposkate/Documents/payment_gateway/web3-checkout-widget/test.html"

# Open in Firefox (with cache disabled)
if command -v firefox &> /dev/null; then
    echo "Opening in Firefox..."
    firefox -private-window "$TEST_FILE" &
elif command -v google-chrome &> /dev/null; then
    echo "Opening in Chrome..."
    google-chrome --incognito "$TEST_FILE" &
elif command -v chromium &> /dev/null; then
    echo "Opening in Chromium..."
    chromium --incognito "$TEST_FILE" &
else
    echo "Opening in default browser..."
    xdg-open "$TEST_FILE" &
fi

echo ""
echo "✅ Test page opened!"
echo ""
echo "📝 Instructions:"
echo "1. Click 'Pay \$10.00 with Crypto'"
echo "2. Connect your wallet (MetaMask)"
echo "3. Select Sepolia network"
echo "4. Click 'Pay' button"
echo "5. Approve transaction in wallet"
echo ""
echo "💡 If you still see 'mch_demo_12345' error:"
echo "   - Hard refresh the page (Ctrl+Shift+R)"
echo "   - Or check the URL in the new window"

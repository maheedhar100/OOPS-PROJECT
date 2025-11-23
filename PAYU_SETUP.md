# PayU Payment Gateway Setup

## Configuration

To enable PayU payment gateway, add the following environment variables to your `.env` file:

```env
# PayU Configuration
PAYU_MERCHANT_KEY=your_merchant_key
PAYU_MERCHANT_SALT=your_merchant_salt
PAYU_MODE=test
NEXTAUTH_URL=http://localhost:3000
```

## Getting PayU Test API Credentials

### Step 1: Sign Up / Login
1. Go to [PayU Developer Portal](https://www.payumoney.com/developers/)
2. Sign up for a new account or log in to your existing account

### Step 2: Access Test Mode
1. After logging in, navigate to **Merchant Dashboard**
2. Go to **Settings** → **API Keys** or **Integration** section
3. You'll find your **Merchant Key** and **Merchant Salt**

### Step 3: Get Test Credentials
1. In the PayU dashboard, look for **Test Mode** or **Sandbox** credentials
2. Copy your **Merchant Key** (usually starts with a string like `gtKFFx`)
3. Copy your **Merchant Salt** (usually a long alphanumeric string)

### Step 4: Add to Environment Variables
Add the test credentials to your `.env` file:
```env
PAYU_MERCHANT_KEY=gtKFFx
PAYU_MERCHANT_SALT=your_merchant_salt_here
PAYU_MODE=test
NEXTAUTH_URL=http://localhost:3000
```

**Note:** 
- Test mode uses PayU's test environment (test.payu.in)
- Never commit your merchant salt to version control
- For production, use live credentials and set `PAYU_MODE=production`

## Test Mode Features

- ✅ **No Real Money**: All transactions are simulated
- ✅ **Test Cards**: Use test card numbers without real charges
- ✅ **Full Functionality**: Test all payment methods (Cards, UPI, Net Banking, Wallets)
- ✅ **Dashboard Access**: View all test transactions in PayU Dashboard

## Test Payment Cards

Use these test card numbers for testing:

### Success Cards
- **Card Number**: `5123456789012346`
- **CVV**: Any 3 digits (e.g., `123`)
- **Expiry**: Any future date (e.g., `12/25`)
- **Name**: Any name

### Test UPI
- **UPI ID**: `test@payu`

### Other Test Cards
- **Decline Card**: `4000000000000002`
- **Insufficient Funds**: `4000000000009995`

## Payment Methods Supported

- ✅ Credit/Debit Cards (Visa, Mastercard, Amex, RuPay)
- ✅ UPI (Unified Payments Interface)
- ✅ Net Banking (All major Indian banks)
- ✅ Wallets (Paytm, PhonePe, Freecharge, etc.)
- ✅ Cash on Delivery (COD)

## Payment Flow

1. User selects payment method and enters details
2. System creates PayU payment request with hash
3. User is redirected to PayU payment page
4. User completes payment on PayU
5. PayU redirects back to success/failure URL
6. Payment is verified using hash
7. Order is placed with payment confirmation

## PayU Dashboard

Access your PayU Dashboard to:
- View all transactions
- Test payments
- Manage API keys
- View analytics
- Handle refunds

Dashboard URL: https://www.payumoney.com/merchant/dashboard/

## Hash Generation

The payment gateway uses SHA-512 hash for security:

**For Payment Request:**
```
hash = SHA512(merchantKey|txnId|amount|productInfo|firstName|email|...|merchantSalt)
```

**For Payment Verification:**
```
hash = SHA512(merchantSalt|status|...|email|firstName|productInfo|amount|txnId|merchantKey)
```

## Support

For issues and questions:
- PayU Documentation: https://www.payumoney.com/developers/
- PayU Support: https://www.payumoney.com/support/
- PayU API Reference: https://www.payumoney.com/developers/rest-api/

---

**Note:** Always use test mode during development. Switch to production mode only after thorough testing and when you're ready to accept real payments.


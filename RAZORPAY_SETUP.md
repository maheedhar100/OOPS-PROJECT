# Razorpay Payment Gateway Setup

## Configuration

To enable Razorpay payment gateway, add the following environment variables to your `.env` file:

```env
# Razorpay Test API Configuration (Recommended for Development)
RAZORPAY_KEY_ID=rzp_test_YOUR_TEST_KEY_ID
RAZORPAY_KEY_SECRET=YOUR_TEST_KEY_SECRET
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_YOUR_TEST_KEY_ID
```

## Getting Razorpay Test API Credentials

### Step 1: Sign Up / Login
1. Go to [Razorpay Dashboard](https://dashboard.razorpay.com/)
2. Sign up for a new account or log in to your existing account

### Step 2: Access Test Mode
1. After logging in, you'll automatically be in **Test Mode** (indicated by a toggle at the top)
2. If you're in Live Mode, click the toggle to switch to **Test Mode**

### Step 3: Get Test API Keys
1. Navigate to **Settings** → **API Keys** (or go to https://dashboard.razorpay.com/app/keys)
2. You'll see your **Test Key ID** and **Test Key Secret**
3. Click **Reveal** next to the Key Secret to view it
4. Copy both values

### Step 4: Add to Environment Variables
Add the test credentials to your `.env` file:
```env
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxx
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
```

**Note:** Test keys always start with `rzp_test_` prefix.

## Test Mode Features

- ✅ **No Real Money**: All transactions are simulated
- ✅ **Test Cards**: Use test card numbers without real charges
- ✅ **Full Functionality**: Test all payment methods (Cards, UPI, Net Banking, Wallets)
- ✅ **Dashboard Access**: View all test transactions in Razorpay Dashboard

## Test Payment Cards

Use these test card numbers for testing:

### Success Cards
- **Card Number**: `4111 1111 1111 1111`
- **CVV**: Any 3 digits (e.g., `123`)
- **Expiry**: Any future date (e.g., `12/25`)
- **Name**: Any name

### Other Test Cards
- **Card Number**: `5104 0600 0000 0008` (Visa)
- **Card Number**: `4012 0010 3714 1112` (Visa)
- **Card Number**: `5555 5555 5555 4444` (Mastercard)
- **CVV**: Any 3 digits
- **Expiry**: Any future date

### Failure Cards (for testing error scenarios)
- **Card Number**: `4000 0000 0000 0002` (Card declined)
- **Card Number**: `4000 0000 0000 0069` (Insufficient funds)

## Test UPI IDs

For UPI testing, use any of these test UPI IDs:
- `success@razorpay`
- `failure@razorpay`
- `anyupi@razorpay`

## Test Net Banking

Select any bank from the dropdown - all banks work in test mode without real transactions.

## Test Wallets

All wallet options (Paytm, Amazon Pay, etc.) work in test mode.

## Switching to Live Mode

When ready for production:
1. Switch to **Live Mode** in Razorpay Dashboard
2. Generate **Live API Keys** (they start with `rzp_live_`)
3. Update your `.env` file with live credentials
4. **Important**: Never use live keys in development!

## Payment Flow

1. User selects payment method and proceeds to checkout
2. System creates Razorpay order via `/api/payments/razorpay/create-order`
3. Razorpay checkout modal opens
4. User completes payment
5. Payment is verified via `/api/payments/razorpay/verify`
6. Order is placed with payment details

## Supported Payment Methods

- Credit/Debit Cards
- UPI
- Net Banking
- Wallets (Paytm, Amazon Pay, etc.)
- Cash on Delivery (COD)

## Security

- Payment signature is verified on the server
- Sensitive credentials are stored in environment variables
- Payment details are never stored in the database


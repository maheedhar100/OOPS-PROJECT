# Razorpay Setup Guide - No KYC Required for Testing

## Quick Start - Use Mock Payments (No Setup Required)

**Good News!** The payment system is configured to work **without any Razorpay setup** for development and testing. When Razorpay credentials are not configured, the system automatically uses **mock payments** that work perfectly for testing.

### How Mock Payments Work

1. **No Razorpay Account Needed**: You can test the entire payment flow without signing up for Razorpay
2. **Automatic Fallback**: If Razorpay credentials are missing, the system uses mock payments
3. **Full Functionality**: Mock payments test the complete order flow including:
   - Order creation
   - Payment processing
   - Order placement
   - Cart clearing

### Current Status

✅ **Mock payments are already enabled** - Just use the checkout flow normally!

## Option 1: Use Mock Payments (Recommended for Development)

**No setup required!** Just proceed with checkout and the system will automatically use mock payments.

## Option 2: Set Up Razorpay Test Mode (Optional)

If you want to test with actual Razorpay integration (still no KYC needed for test mode):

### Step 1: Create Razorpay Account (Free)

1. Go to https://dashboard.razorpay.com/signup
2. Sign up with your email (no KYC required for test mode)
3. Verify your email

### Step 2: Access Test Mode

1. After login, you'll be in **Test Mode** by default (indicated by a toggle at the top)
2. Test Mode does NOT require KYC verification
3. You can use test mode indefinitely without KYC

### Step 3: Get Test API Keys

1. Navigate to **Settings** → **API Keys** (or go directly to https://dashboard.razorpay.com/app/keys)
2. You'll see two sections:
   - **Test Key** (for testing - no KYC required)
   - **Live Key** (for production - requires KYC)
3. In the **Test Key** section, you'll see:
   - **Key ID**: This is your `RAZORPAY_KEY_ID` and `NEXT_PUBLIC_RAZORPAY_KEY_ID`
     - It starts with `rzp_test_` (e.g., `rzp_test_abc123xyz`)
     - This is the **public key** - safe to use in frontend code
   - **Key Secret**: This is your `RAZORPAY_KEY_SECRET`
     - Click **Reveal** button to view it
     - This is the **private key** - NEVER expose in frontend, only in backend
4. Copy both values:
   - **Key ID** → Use for both `RAZORPAY_KEY_ID` and `NEXT_PUBLIC_RAZORPAY_KEY_ID`
   - **Key Secret** → Use for `RAZORPAY_KEY_SECRET` (backend only)

### Step 4: Add to Environment Variables

Add to your `.env` file:

```env
# Razorpay Test Mode (No KYC Required)
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxx
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
```

**Important**: 
- Test keys start with `rzp_test_`
- Test mode works without KYC
- No real money is charged in test mode

### Step 5: Test Cards

Use these test cards in Razorpay checkout:

- **Card Number**: `4111 1111 1111 1111`
- **CVV**: Any 3 digits (e.g., `123`)
- **Expiry**: Any future date (e.g., `12/25`)
- **Name**: Any name

## Option 3: Skip Payment Gateway Entirely

If you want to test without any payment gateway, you can:

1. Use **Cash on Delivery (COD)** option in checkout
2. This works without any payment gateway setup
3. Orders are placed directly without payment processing

## Troubleshooting

### "Razorpay is asking for KYC"

**Solution**: You're likely in Live Mode. Switch to Test Mode:
1. Go to Razorpay Dashboard
2. Look for the toggle at the top that says "Test Mode" / "Live Mode"
3. Switch to **Test Mode**
4. Test Mode does NOT require KYC

### "Payment gateway not available"

**Solution**: The system will automatically use mock payments. This is normal and expected when Razorpay is not configured.

### "Failed to load Razorpay"

**Solution**: 
- Check your internet connection
- The system will fall back to mock payments if Razorpay script fails to load

## Recommendation

**For Development/Testing**: Use **Mock Payments** (no setup needed) or **Cash on Delivery**

**For Production**: Set up Razorpay Live Mode (requires KYC and business verification)

## Current Configuration

The system is configured to:
- ✅ Use mock payments when Razorpay is not configured
- ✅ Support Cash on Delivery without any gateway
- ✅ Automatically fall back to mock payments on errors
- ✅ Work completely offline for testing

**You can start testing immediately without any Razorpay setup!**


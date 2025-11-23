# How to Get Razorpay API Keys (Step-by-Step)

## Quick Guide: Getting Your Razorpay Key ID

### Step 1: Sign Up / Login to Razorpay

1. Go to **https://dashboard.razorpay.com/**
2. Click **Sign Up** (if new) or **Login** (if existing account)
3. Complete the signup/login process

### Step 2: Switch to Test Mode

1. After logging in, look at the **top right corner** of the dashboard
2. You'll see a toggle that says **"Test Mode"** or **"Live Mode"**
3. Make sure it's set to **"Test Mode"** (toggle should be ON/Green)
4. **Important**: Test Mode does NOT require KYC verification

### Step 3: Navigate to API Keys

**Method 1: Via Settings Menu**
1. Click on **Settings** (gear icon) in the left sidebar
2. Click on **API Keys** from the settings menu

**Method 2: Direct URL**
- Go directly to: **https://dashboard.razorpay.com/app/keys**

### Step 4: Find Your Test Keys

You'll see a section labeled **"Test Key"** with:

#### 🔑 Key ID (Public Key)
- **What it looks like**: `rzp_test_abc123xyz456` (starts with `rzp_test_`)
- **Where to use it**: 
  - `RAZORPAY_KEY_ID` in `.env`
  - `NEXT_PUBLIC_RAZORPAY_KEY_ID` in `.env`
- **Visibility**: Always visible, no need to reveal
- **Security**: Safe to use in frontend code (public key)

#### 🔐 Key Secret (Private Key)
- **What it looks like**: A long string of random characters
- **Where to use it**: 
  - `RAZORPAY_KEY_SECRET` in `.env` (backend only)
- **Visibility**: Hidden by default, click **"Reveal"** button to see it
- **Security**: NEVER expose in frontend, keep it secret!

### Step 5: Copy the Keys

1. **Key ID**: 
   - It's already visible
   - Copy the entire string (e.g., `rzp_test_abc123xyz456`)

2. **Key Secret**:
   - Click the **"Reveal"** button next to "Key Secret"
   - Copy the entire secret string
   - ⚠️ **Important**: Copy it immediately, it may hide again after a few seconds

### Step 6: Add to Your `.env` File

Open your `.env` file and add:

```env
# Razorpay Configuration
RAZORPAY_KEY_ID=rzp_test_YOUR_KEY_ID_HERE
RAZORPAY_KEY_SECRET=YOUR_KEY_SECRET_HERE
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_YOUR_KEY_ID_HERE
```

**Example:**
```env
RAZORPAY_KEY_ID=rzp_test_abc123xyz456
RAZORPAY_KEY_SECRET=xyz789secret123
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_abc123xyz456
```

### Step 7: Restart Your Development Server

After adding the keys to `.env`:
1. Stop your server (Ctrl+C)
2. Restart with `npm run dev`

## Visual Guide

```
Razorpay Dashboard
├── Settings (⚙️ icon)
│   └── API Keys
│       ├── Test Key Section
│       │   ├── Key ID: rzp_test_xxxxx (✅ Copy this)
│       │   └── Key Secret: [Reveal] (✅ Click Reveal, then copy)
│       └── Live Key Section (ignore for now)
```

## Important Notes

### ✅ Test Mode (No KYC Required)
- **Key ID starts with**: `rzp_test_`
- **No KYC verification needed**
- **No real money charged**
- **Perfect for development and testing**

### ⚠️ Live Mode (Requires KYC)
- **Key ID starts with**: `rzp_live_`
- **Requires KYC verification**
- **Real money transactions**
- **Only use after business verification**

## Troubleshooting

### "I can't find API Keys section"
- Make sure you're logged in
- Check if you're in the correct dashboard (not a sub-account)
- Try the direct URL: https://dashboard.razorpay.com/app/keys

### "I only see Live Keys"
- Switch to **Test Mode** using the toggle at the top
- Test keys appear only in Test Mode

### "Key Secret is hidden"
- Click the **"Reveal"** button
- Copy it immediately (it may auto-hide after a few seconds)
- If it hides, click Reveal again

### "I don't want to set up Razorpay"
- **No problem!** The system works with **mock payments** automatically
- Just don't add any Razorpay keys to `.env`
- The checkout will use mock payments (no setup needed)

## Quick Reference

| Environment Variable | Value | Where to Get |
|---------------------|-------|--------------|
| `RAZORPAY_KEY_ID` | `rzp_test_xxxxx` | Dashboard → Settings → API Keys → Test Key → Key ID |
| `RAZORPAY_KEY_SECRET` | `secret_xxxxx` | Dashboard → Settings → API Keys → Test Key → Key Secret (click Reveal) |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | `rzp_test_xxxxx` | Same as `RAZORPAY_KEY_ID` (public key for frontend) |

## Still Need Help?

If you're having trouble:
1. Make sure you're in **Test Mode** (not Live Mode)
2. Check that you're looking at the **Test Key** section (not Live Key)
3. Remember: **Test Mode = No KYC Required**


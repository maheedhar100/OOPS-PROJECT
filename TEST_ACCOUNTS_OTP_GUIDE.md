# OTP Guide for Test Accounts

## 🔐 How OTP Works for Test Accounts

When logging in with test accounts, you'll need to complete a **two-step authentication**:

1. **Enter Email & Password** → Password is verified
2. **Enter OTP Code** → 6-digit code sent to email (or shown in console)

---

## 📧 Getting OTP for Test Accounts

### Option 1: Check Browser Console (Development Mode)

If email is **not configured**, the OTP will be displayed in the **browser console**:

1. Open browser console: Press `F12` or `Right-click → Inspect → Console`
2. Log in with test account credentials
3. After entering password, look for: `🔐 OTP for development: XXXXXX`
4. A toast notification will also show the OTP code

**This is the easiest method for video recording!**

---

### Option 2: Configure Email (Production)

If you want OTP sent via email, add SMTP settings to `.env`:

```env
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASSWORD="your-app-password"
```

**Note:** For video recording, Option 1 (console) is recommended as it's faster.

---

## 🎬 Video Recording Tips

### For Smooth Video Recording:

1. **Before Recording:**
   - Open browser console (`F12`) before starting
   - Keep console visible (you can resize it)
   - Test login once to see OTP flow

2. **During Recording:**
   - Enter test account email and password
   - Click "Continue" or "Send OTP"
   - **OTP will appear in console** - copy it quickly
   - Enter OTP in the form
   - Complete login

3. **Quick OTP Access:**
   - The OTP is also shown in a **toast notification** at the top
   - It stays visible for 10 seconds
   - You can pause recording to copy it if needed

---

## 📋 Test Account Credentials

### Customer Account
- **Email:** `customer@livemart.com`
- **Password:** `password123`
- **OTP:** Check console (F12) after entering password

### Retailer Account
- **Email:** `retailer@livemart.com`
- **Password:** `password123`
- **OTP:** Check console (F12) after entering password

### Wholesaler Account
- **Email:** `wholesaler@livemart.com`
- **Password:** `password123`
- **OTP:** Check console (F12) after entering password

---

## 🔄 OTP Flow Steps

1. Go to `/auth/signin`
2. Enter email: `retailer@livemart.com` (or other test account)
3. Enter password: `password123`
4. Click "Continue"
5. **OTP is generated and displayed:**
   - In browser console (F12)
   - In toast notification (top of screen)
6. Enter the 6-digit OTP code
7. Click "Verify OTP"
8. Login complete! Redirected to dashboard

---

## ⚡ Quick Demo Script

For your video, you can say:

> "I'll log in as a retailer. After entering the credentials, an OTP is sent for security. In development mode, the OTP appears in the browser console for easy testing. I'll enter the code to complete the login."

---

## 🛠️ Troubleshooting

### OTP Not Appearing?

1. **Check Console:**
   - Press `F12` to open developer tools
   - Go to "Console" tab
   - Look for `🔐 OTP for development:`

2. **Check Toast Notification:**
   - Look at the top of the screen
   - A green toast should show the OTP

3. **Resend OTP:**
   - Click "Resend OTP" button
   - New code will be generated

### OTP Expired?

- OTP expires after **10 minutes**
- Click "Resend OTP" to get a new code

### Wrong OTP?

- Make sure you're entering all 6 digits
- Check for typos
- Request a new OTP if needed

---

## 💡 Pro Tips for Video

1. **Pre-record Setup:**
   - Open console before recording
   - Test login once to see the flow
   - Note where OTP appears

2. **During Recording:**
   - Keep console visible but not too prominent
   - Or use the toast notification (it's more visible)
   - Speak clearly: "The OTP appears here for development testing"

3. **Editing:**
   - You can blur/cover the console if needed
   - Or show it briefly to demonstrate the feature

---

## 🎯 Summary

- **OTP is required** for all logins (security feature)
- **In development:** OTP shown in console and toast
- **In production:** OTP sent via email
- **For video:** Use console method (fastest and easiest)

Good luck with your video recording! 🎥


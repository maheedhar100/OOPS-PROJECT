# Where to Find Your OTP - Quick Guide

## 📧 Email Address Update

**Important:** The test account email has been updated to:
- ✅ **New:** `retailer@manammart.com`
- ❌ **Old:** `retailer@livemart.com` (deprecated)

If you're using the old email (`retailer@livemart.com`), you may need to:
1. Reseed the database: `npm run db:seed`
2. Or use the new email: `retailer@manammart.com`

---

## 🔐 Where to Find OTP (For ANY Email)

The OTP appears in **3 places** (in order of easiest access):

### 1. 🌟 Browser Console (EASIEST - Recommended)
**Steps:**
1. Press `F12` (or `Ctrl+Shift+I` / `Cmd+Option+I` on Mac)
2. Click on the **"Console"** tab
3. Look for one of these messages:
   - `🔐 OTP for development: 123456`
   - `📧 OTP Code for retailer@manammart.com: 123456`
   - `⚠️ No email configuration found. OTP code: 123456`

**Example Console Output:**
```
🔐 OTP for development: 123456
📧 OTP Code for retailer@manammart.com: 123456
```

**Copy the 6-digit number** (e.g., `123456`)

---

### 2. 🟢 Toast Notification (Top-Right Corner)
**Steps:**
1. After clicking "Sign In", look at the **top-right corner** of your screen
2. A green notification will appear saying:
   - `OTP sent! Check console (F12) - Code: 123456`
3. **Copy the code** from the notification

**Note:** This notification stays for 10 seconds, so be quick!

---

### 3. 📬 Email (If SMTP Configured)
**Steps:**
1. Check your email inbox for: `retailer@manammart.com` (or the email you used)
2. Look for email from: **"MANAM MART"**
3. Subject: **"Your Login OTP - MANAM MART"**
4. The 6-digit code will be in the email body

**Note:** This only works if SMTP is configured in `.env` file.

---

## 🎯 Step-by-Step: Getting OTP for Retailer Account

### Method 1: Browser Console (Fastest)

1. **Open Sign In Page:**
   - Go to: `http://localhost:3000/auth/signin`

2. **Open Browser Console:**
   - Press `F12`
   - Click **"Console"** tab
   - Keep it open

3. **Enter Credentials:**
   - Email: `retailer@manammart.com` (or `retailer@livemart.com` if old account exists)
   - Password: `password123`
   - Click **"Sign In"**

4. **Find OTP in Console:**
   - Look for: `🔐 OTP for development: 123456`
   - Or: `📧 OTP Code for retailer@manammart.com: 123456`
   - **Copy the 6-digit number**

5. **Enter OTP:**
   - Paste the code in the OTP field
   - Click **"Verify OTP"**
   - Done! ✅

---

## 🔍 Visual Guide

### Browser Console Location:
```
┌─────────────────────────────────────┐
│  Browser Window                     │
│                                     │
│  [Sign In Form]                     │
│                                     │
│  ┌───────────────────────────────┐ │
│  │ Console Tab (F12)              │ │
│  │                                │ │
│  │ 🔐 OTP for development: 123456│ │ ← HERE!
│  │                                │ │
│  └───────────────────────────────┘ │
└─────────────────────────────────────┘
```

### Toast Notification Location:
```
┌─────────────────────────────────────┐
│                    [🟢 OTP sent!   │ ← Top-Right
│                     Check console   │
│                     Code: 123456]   │
│                                     │
│  [Sign In Form]                     │
│                                     │
└─────────────────────────────────────┘
```

---

## ⚠️ Troubleshooting

### OTP Not Showing in Console?
- ✅ Make sure Developer Tools is open (F12)
- ✅ Check the "Console" tab (not "Network" or "Elements")
- ✅ Look for any error messages
- ✅ Try refreshing the page and signing in again

### OTP Not in Toast?
- ✅ Check top-right corner
- ✅ Toast disappears after 10 seconds
- ✅ Try signing in again to get a new OTP

### Wrong Email Address?
- ✅ Use: `retailer@manammart.com` (new)
- ✅ Or: `retailer@livemart.com` (if old account exists)
- ✅ Reseed database: `npm run db:seed` to create new account

### OTP Expired?
- ✅ OTPs expire after 10 minutes
- ✅ Click "Resend OTP" to get a new code
- ✅ New OTP will appear in console again

---

## 📝 Quick Reference

**For `retailer@manammart.com` (or any email):**

1. **Press F12** → Open Console
2. **Sign In** → Enter email/password
3. **Check Console** → Copy 6-digit OTP
4. **Enter OTP** → Verify and login

**That's it!** 🎉

---

## 💡 Pro Tips

- **Keep Console Open:** Leave F12 console open while testing
- **Copy Quickly:** OTP is valid for 10 minutes
- **Resend if Needed:** Click "Resend OTP" for a new code
- **For Video:** Use console method - it's fastest and most reliable

---

## 🎬 For Video Recording

**Recommended Workflow:**
1. Open browser console (F12) before starting
2. Position console window so it's visible
3. Sign in with test account
4. OTP appears immediately in console
5. Copy and paste - smooth and fast!

This makes your video recording much smoother! 🎥


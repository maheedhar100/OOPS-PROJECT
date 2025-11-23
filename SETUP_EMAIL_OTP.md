# 📧 Email OTP Setup - Complete Guide

## Quick Setup (5 minutes)

### Step 1: Enable 2-Step Verification on Gmail
1. Go to: https://myaccount.google.com/security
2. Find **"2-Step Verification"** under "Signing in to Google"
3. Click it and follow the steps to enable (if not already enabled)
4. You'll need your phone to verify

### Step 2: Generate App Password
1. Go to: https://myaccount.google.com/apppasswords
   - Or: Google Account → Security → 2-Step Verification → App passwords
2. Select **"Mail"** from the first dropdown
3. Select **"Other (Custom name)"** from the second dropdown
4. Type: **"Live MART"**
5. Click **"Generate"**
6. **COPY the 16-character password** (it looks like: `abcd efgh ijkl mnop`)
   - ⚠️ **IMPORTANT**: Copy it now! You won't see it again.

### Step 3: Update .env File
1. Open: `C:\Users\Maheedhar\Desktop\live-mart\.env`
2. Find these lines (around line 32-33):
   ```env
   SMTP_USER="your-actual-email@gmail.com"
   SMTP_PASSWORD="your-app-password"
   ```
3. Replace with your actual values:
   ```env
   SMTP_USER="your-email@gmail.com"
   SMTP_PASSWORD="abcdefghijklmnop"
   ```
   - Replace `your-email@gmail.com` with YOUR Gmail address
   - Replace `abcdefghijklmnop` with the 16-character app password
   - **Remove all spaces** from the app password

### Step 4: Save and Restart
1. **Save** the `.env` file (Ctrl+S)
2. **Restart your server**:
   - Stop the server (Ctrl+C in terminal)
   - Run `npm run dev` again

### Step 5: Test It
1. Go to: http://localhost:3000/auth/signin
2. Enter your email and password
3. Check your email inbox for the OTP
4. The OTP should arrive within 10-30 seconds

## Example .env Configuration

```env
# Email Configuration
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="john.doe@gmail.com"
SMTP_PASSWORD="abcdefghijklmnop"
```

## Troubleshooting

### ❌ OTP not received?
1. **Check spam folder** - Sometimes emails go to spam
2. **Check browser console** - Press F12 → Console tab
   - If email fails, OTP is shown there as backup
3. **Verify credentials** - Make sure email and password are correct
4. **Check 2-Step Verification** - Must be enabled for App Passwords

### ❌ "Invalid login" or "Authentication failed"?
- Make sure you're using **App Password**, not your regular Gmail password
- Remove all spaces from the app password
- Ensure 2-Step Verification is enabled
- Try generating a new app password

### ❌ "Connection timeout"?
- Check your internet connection
- Try using a different network
- Gmail might be blocking the connection - wait a few minutes and try again

### ✅ Still not working?
- The app will still work! OTP will be shown in browser console (F12)
- Check the server terminal for error messages
- See `EMAIL_SETUP.md` for more advanced configurations

## Alternative Email Services

### Outlook/Hotmail
```env
SMTP_HOST="smtp-mail.outlook.com"
SMTP_PORT="587"
SMTP_USER="your-email@outlook.com"
SMTP_PASSWORD="your-password"
```

### Custom SMTP
```env
SMTP_HOST="your-smtp-server.com"
SMTP_PORT="587"
SMTP_SECURE="false"
SMTP_USER="your-email@domain.com"
SMTP_PASSWORD="your-password"
```

## Security Note

⚠️ **Never commit your `.env` file to Git!**
- It's already in `.gitignore`
- Keep your app password secret
- Don't share it with anyone

## Need Help?

If you're still having issues:
1. Check the server console for error messages
2. Check browser console (F12) for client-side errors
3. Verify your Gmail account settings
4. Try generating a new app password


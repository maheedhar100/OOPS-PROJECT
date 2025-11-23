# 📧 Email OTP Setup - Step by Step Guide

## Location of .env File
Your `.env` file is located at:
```
C:\Users\Maheedhar\Desktop\live-mart\.env
```

## Quick Setup for Gmail (Easiest Method)

### Step 1: Enable 2-Step Verification
1. Go to your Google Account: https://myaccount.google.com/
2. Click **Security** on the left sidebar
3. Under **Signing in to Google**, find **2-Step Verification**
4. Click it and follow the steps to enable it (if not already enabled)

### Step 2: Generate App Password
1. Go to: https://myaccount.google.com/apppasswords
   - Or: Google Account → Security → 2-Step Verification → App passwords
2. Select **Mail** from the dropdown
3. Select **Other (Custom name)** from the second dropdown
4. Type: **Live MART**
5. Click **Generate**
6. **Copy the 16-character password** (it will look like: `abcd efgh ijkl mnop`)
   - ⚠️ **Important**: Copy it now, you won't see it again!

### Step 3: Update .env File
1. Open the file: `C:\Users\Maheedhar\Desktop\live-mart\.env`
2. Find the email section (around line 29-33)
3. Update these lines:
```env
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-actual-email@gmail.com"
SMTP_PASSWORD="abcd efgh ijkl mnop"
```
   - Replace `your-actual-email@gmail.com` with YOUR Gmail address
   - Replace `abcd efgh ijkl mnop` with the 16-character app password you copied
   - **Remove spaces** from the app password (so `abcd efgh ijkl mnop` becomes `abcdefghijklmnop`)

### Step 4: Save and Restart
1. **Save** the `.env` file
2. **Restart your server**:
   - Stop the current server (Ctrl+C in terminal)
   - Run `npm run dev` again

### Step 5: Test It
1. Go to http://localhost:3000/auth/signin
2. Enter your email and password
3. Check your email inbox for the OTP code
4. The OTP should arrive within seconds!

## Alternative: Using Outlook/Hotmail

If you prefer Outlook:
```env
SMTP_HOST="smtp-mail.outlook.com"
SMTP_PORT="587"
SMTP_USER="your-email@outlook.com"
SMTP_PASSWORD="your-outlook-password"
```

## Troubleshooting

### OTP not received?
1. **Check spam folder** - Sometimes emails go to spam
2. **Check console** - If email fails, OTP is shown in browser console (F12)
3. **Verify credentials** - Make sure email and password are correct
4. **Check 2-Step Verification** - Must be enabled for Gmail App Passwords

### "Invalid login" error?
- Make sure you're using **App Password**, not your regular Gmail password
- Remove spaces from the app password
- Ensure 2-Step Verification is enabled

### Still not working?
- Check server console for error messages
- The OTP will always be shown in console as fallback
- See `EMAIL_SETUP.md` for more advanced configurations

## Example .env Configuration

Here's what your email section should look like:

```env
# Email Configuration (Required for OTP emails)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_SECURE="false"
SMTP_USER="john.doe@gmail.com"
SMTP_PASSWORD="abcdefghijklmnop"
```

**Note**: Never commit your `.env` file to Git! It's already in `.gitignore`.


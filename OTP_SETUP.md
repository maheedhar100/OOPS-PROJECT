# 🔐 OTP Authentication Setup Guide

## ✅ OTP Feature Implemented!

OTP (One-Time Password) authentication has been successfully added to the email login flow.

## 🔄 How It Works

1. **User enters email and password** → Password is verified
2. **OTP is sent to email** → 6-digit code generated and emailed
3. **User enters OTP** → Code is verified
4. **Login completed** → User is signed in

## 📋 Setup Required

### 1. Update Database Schema

Run this command to add the OTP table:
```bash
npm run db:push
```

Or if you prefer migrations:
```bash
npm run db:migrate
```

### 2. Configure Email (Optional but Recommended)

Add email configuration to your `.env` file:

```env
# Email Configuration (for OTP)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASSWORD="your-app-password"
```

#### For Gmail:
1. Enable 2-Step Verification
2. Generate an App Password:
   - Go to Google Account → Security
   - Under "2-Step Verification" → App passwords
   - Generate password for "Mail"
3. Use the generated password in `SMTP_PASSWORD`

#### For Other Email Providers:
- **Outlook/Hotmail**: Use `smtp-mail.outlook.com` port `587`
- **Yahoo**: Use `smtp.mail.yahoo.com` port `587`
- **Custom SMTP**: Use your provider's SMTP settings

### 3. Development Mode

If email is not configured:
- OTP will be shown in the **browser console** (F12)
- Check console logs for the OTP code
- This allows testing without email setup

## 🎯 Features

✅ **Two-Step Authentication**: Password + OTP
✅ **6-Digit OTP**: Secure random code
✅ **10-Minute Expiry**: OTP expires after 10 minutes
✅ **One-Time Use**: Each OTP can only be used once
✅ **Resend OTP**: Users can request a new code
✅ **Email Templates**: Beautiful HTML email with OTP
✅ **Development Mode**: Shows OTP in console if email not configured
✅ **Error Handling**: Clear error messages for all scenarios

## 🔒 Security Features

- OTP expires after 10 minutes
- Each OTP can only be used once
- Old OTPs are automatically cleaned up
- Password verification before OTP is sent
- Rate limiting (can be added if needed)

## 📱 User Experience

1. **Step 1**: Enter email and password → Click "Continue"
2. **Step 2**: OTP sent to email → Enter 6-digit code
3. **Step 3**: Click "Verify & Sign In" → Login complete

**Options:**
- "Back" button to return to password step
- "Resend OTP" if code not received

## 🧪 Testing

### Without Email Setup:
1. Sign in with email/password
2. Check browser console (F12)
3. Copy OTP from console
4. Enter OTP to complete login

### With Email Setup:
1. Sign in with email/password
2. Check your email inbox
3. Enter OTP from email
4. Complete login

## 🐛 Troubleshooting

### OTP Not Received?
- Check spam/junk folder
- Verify email configuration in `.env`
- Check browser console in development mode
- Click "Resend OTP"

### Database Errors?
- Run `npm run db:push` to update schema
- Ensure database is connected
- Check `.env` for correct `DATABASE_URL`

### Email Not Sending?
- Verify SMTP credentials
- Check firewall/network settings
- For Gmail, ensure App Password is used (not regular password)
- Check server logs for error messages

## 📝 API Endpoints

### Send OTP
```
POST /api/auth/send-otp
Body: { "email": "user@example.com" }
```

### Verify OTP
```
POST /api/auth/verify-otp
Body: { "email": "user@example.com", "code": "123456" }
```

## 🎨 UI Features

- **Two-step form**: Password step → OTP step
- **Visual feedback**: Loading states, success/error messages
- **Responsive design**: Works on all devices
- **Auto-focus**: OTP input automatically focused
- **Input validation**: Only numbers, max 6 digits

---

**OTP Authentication is now fully integrated!** 🎉

Users logging in with email will now go through the secure two-step authentication process.


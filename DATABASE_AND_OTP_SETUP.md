# 🚀 Complete Database & OTP Setup Guide

This guide will help you set up your database and configure OTP (One-Time Password) authentication for login.

## 📋 Prerequisites

- Node.js installed (v18 or higher)
- npm or yarn package manager
- A free database account (we'll use Supabase - it's free!)

---

## Step 1: Set Up Database (5 minutes)

### Option 1: Supabase (Recommended - FREE)

1. **Sign up at [supabase.com](https://supabase.com)**
   - Click "Start your project"
   - Sign up with GitHub, Google, or email

2. **Create a new project:**
   - Click "New Project"
   - Project name: `live-mart` (or any name)
   - Database password: **Create a strong password** (save it!)
   - Region: Choose closest to you
   - Click "Create new project"
   - Wait 2-3 minutes for setup

3. **Get your connection string:**
   - Go to **Settings** (gear icon) → **Database**
   - Scroll to **Connection string** section
   - Select **URI** tab
   - Copy the connection string
   - It looks like: `postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres`

4. **Update your `.env` file:**
   ```env
   DATABASE_URL="your-copied-connection-string-here"
   ```
   - Replace `[YOUR-PASSWORD]` with the password you created
   - Keep the quotes around the string

### Option 2: Railway (FREE)

1. Go to [railway.app](https://railway.app) and sign up
2. Click "New Project" → "Provision PostgreSQL"
3. Click on PostgreSQL service → **Variables** tab
4. Copy the `DATABASE_URL`
5. Add it to your `.env` file

### Option 3: Neon (FREE)

1. Go to [neon.tech](https://neon.tech) and sign up
2. Create a new project
3. Copy the connection string from dashboard
4. Add it to your `.env` file

---

## Step 2: Configure Environment Variables

Create a `.env` file in your project root (if it doesn't exist) with these variables:

```env
# Database
DATABASE_URL="postgresql://user:password@host:5432/database?schema=public"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here-generate-a-random-string"

# SMTP for OTP Emails (Gmail example)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASSWORD="your-app-password"

# PayU Payment Gateway (optional)
PAYU_MERCHANT_KEY="your_merchant_key"
PAYU_MERCHANT_SALT="your_merchant_salt"
PAYU_MODE="test"

# OpenAI for Chatbot (optional)
OPENAI_API_KEY="sk-your-api-key-here"
OPENAI_MODEL="gpt-3.5-turbo"
```

### Generate NEXTAUTH_SECRET:

Run this command to generate a secure secret:
```bash
openssl rand -base64 32
```

Or use an online generator: https://generate-secret.vercel.app/32

---

## Step 3: Set Up SMTP for OTP Emails

### For Gmail:

1. **Enable 2-Step Verification:**
   - Go to [Google Account Security](https://myaccount.google.com/security)
   - Enable "2-Step Verification"

2. **Generate App Password:**
   - Go to [App Passwords](https://myaccount.google.com/apppasswords)
   - Select "Mail" and "Other (Custom name)"
   - Enter "Live MART" as the name
   - Click "Generate"
   - **Copy the 16-character password** (you'll use this as `SMTP_PASSWORD`)

3. **Update `.env`:**
   ```env
   SMTP_HOST="smtp.gmail.com"
   SMTP_PORT="587"
   SMTP_USER="your-email@gmail.com"
   SMTP_PASSWORD="your-16-char-app-password"
   ```

### For Other Email Providers:

- **Outlook/Hotmail:**
  ```env
  SMTP_HOST="smtp-mail.outlook.com"
  SMTP_PORT="587"
  SMTP_USER="your-email@outlook.com"
  SMTP_PASSWORD="your-password"
  ```

- **Custom SMTP:**
  ```env
  SMTP_HOST="your-smtp-server.com"
  SMTP_PORT="587"
  SMTP_USER="your-email@domain.com"
  SMTP_PASSWORD="your-password"
  ```

---

## Step 4: Initialize Database

1. **Install dependencies (if not already):**
   ```bash
   npm install
   ```

2. **Generate Prisma Client:**
   ```bash
   npm run db:generate
   ```

3. **Push database schema:**
   ```bash
   npm run db:push
   ```
   This creates all tables including the `OTP` table.

4. **Seed database with sample data (optional):**
   ```bash
   npm run db:seed
   ```

---

## Step 5: Test the Setup

1. **Start your development server:**
   ```bash
   npm run dev
   ```

2. **Test OTP Login:**
   - Go to http://localhost:3000/auth/signin
   - Enter your email and password
   - After password verification, you'll receive an OTP
   - Check your email (or browser console in development mode)
   - Enter the OTP to complete login

3. **Verify Database:**
   - Open Prisma Studio: `npm run db:studio`
   - Check that `OTP` table exists
   - Verify OTPs are being stored when you request them

---

## Step 6: How OTP Login Works

The login flow is already integrated:

1. **User enters email and password** → Password is verified
2. **System generates 6-digit OTP** → Stored in database
3. **OTP sent via email** → User receives email with code
4. **User enters OTP** → System verifies and marks as used
5. **User logged in** → Session created

### OTP Features:
- ✅ 6-digit numeric code
- ✅ Expires in 10 minutes
- ✅ One-time use only
- ✅ Stored securely in database
- ✅ Falls back to in-memory storage if database unavailable (dev mode)

---

## 🔧 Troubleshooting

### Database Connection Issues:

**Error: `P1001: Can't reach database server`**
- Check your `DATABASE_URL` is correct
- Verify the database is accessible (not blocked by firewall)
- Make sure you replaced `[YOUR-PASSWORD]` with actual password

**Error: `P1000: Authentication failed`**
- Verify your database password is correct
- Check if the connection string format is right

**Solution:**
```bash
# Test connection
npm run db:studio
# If it opens, database is connected!
```

### OTP Email Not Sending:

**Check 1: SMTP Configuration**
- Verify `SMTP_USER` and `SMTP_PASSWORD` in `.env`
- For Gmail, make sure you're using App Password, not regular password

**Check 2: Check Console Logs**
- In development, OTP is logged to console if email fails
- Look for: `📧 OTP Code for [email]: [code]`

**Check 3: Email Service Status**
- Gmail might block if "Less secure app access" is disabled
- Use App Password instead (recommended)

**Solution:**
```bash
# Check if email is configured
# Look for this in terminal when requesting OTP:
# ✅ OTP email sent successfully to [email]
# OR
# 📧 OTP Code for [email]: [code] (if email not configured)
```

### OTP Verification Fails:

**Error: `Invalid or expired OTP code`**
- OTP expires after 10 minutes
- Each OTP can only be used once
- Make sure you're entering the correct 6-digit code

**Solution:**
- Request a new OTP
- Check email spam folder
- In development, check browser console (F12) for OTP code

---

## ✅ Verification Checklist

After setup, verify:

- [ ] Database connection works (`npm run db:studio` opens)
- [ ] `.env` file has `DATABASE_URL` configured
- [ ] `.env` file has SMTP settings (for email OTP)
- [ ] `npm run db:push` completed successfully
- [ ] OTP table exists in database
- [ ] Can send OTP (check email or console)
- [ ] Can verify OTP and login successfully

---

## 📝 Quick Reference

### Database Commands:
```bash
npm run db:generate  # Generate Prisma Client
npm run db:push      # Push schema to database
npm run db:studio    # Open database GUI
npm run db:seed      # Add sample data
```

### Environment Variables Required:
- `DATABASE_URL` - PostgreSQL connection string
- `NEXTAUTH_URL` - Your app URL (http://localhost:3000)
- `NEXTAUTH_SECRET` - Random secret string
- `SMTP_HOST` - Email server (smtp.gmail.com)
- `SMTP_PORT` - Email port (587)
- `SMTP_USER` - Your email address
- `SMTP_PASSWORD` - Email password or app password

---

## 🎉 You're All Set!

Your database and OTP authentication are now configured. Users can:
1. Sign up with email/password
2. Login with password + OTP verification
3. Receive OTP codes via email
4. Complete secure two-factor authentication

**Need help?** Check the console logs for detailed error messages.


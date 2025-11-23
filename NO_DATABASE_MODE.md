# No Database Mode - Development Guide

## Overview

The application now supports a **mock database mode** that allows you to test and use the application **without setting up PostgreSQL**. This is perfect for development and testing.

## How It Works

When the database is not available, the application automatically falls back to an in-memory mock database. This means:

- ✅ **Sign up** works - users are stored in memory
- ✅ **Login** works - you can log in with users you created
- ✅ **OTP authentication** works - OTPs are stored in memory
- ⚠️ **Data is lost on server restart** - this is expected in mock mode

## Using Mock Database Mode

### Option 1: No Database Setup (Automatic)
Just run the app without setting up PostgreSQL. The app will automatically detect the missing database and use mock mode:

```bash
npm run dev
```

### Option 2: Keep Current .env
Your current `.env` file can stay as is. The app will detect if the database connection fails and use mock mode.

## Testing the Application

1. **Sign Up**: Go to `/auth/signup` and create a new account
   - The account will be stored in memory
   - You can use any email and password

2. **Login**: Go to `/auth/signin` and log in
   - Use the email and password you signed up with
   - OTP will be shown in console/response (if email not configured)

3. **OTP Flow**:
   - After entering password, you'll be asked for OTP
   - If email is not configured, the OTP will be shown in:
     - Browser console (check DevTools)
     - API response (in development mode)

## Limitations in Mock Mode

- Data is not persisted (lost on restart)
- Some features may be limited (shop creation, etc.)
- OAuth (Google/Facebook) may have issues without database

## Setting Up Real Database (Optional)

When you're ready to use a real database:

1. Follow `DATABASE_SETUP_QUICK.md` for quick setup
2. Update your `.env` file with the database URL
3. Run migrations: `npx prisma migrate dev`
4. The app will automatically switch to real database mode

## Current Status

✅ **Working without database:**
- User signup
- User login
- OTP generation and verification
- Basic authentication flow

⚠️ **May need database:**
- OAuth (Google/Facebook) - may work with mock but limited
- Shop creation for retailers/wholesalers
- Product listings
- Order management

---

**Note**: The mock database is designed for development only. For production, you must set up a real PostgreSQL database.


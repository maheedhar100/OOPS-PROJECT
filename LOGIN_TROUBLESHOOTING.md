# 🔧 Login Troubleshooting Guide

## Quick Fix for Login Issues

If you're getting database connection errors when trying to login, here's how to test the OTP flow:

### Option 1: Use "Skip Password" Button (Easiest)

1. Go to: **http://localhost:3000/auth/signin**
2. Enter your **email address** (any email works)
3. Click **"Skip Password (Dev Mode - No Database)"** button at the bottom
4. OTP will be generated and shown:
   - In a **toast notification** with the code
   - In the **browser console** (Press F12)
5. Enter the 6-digit OTP code
6. Click "Verify & Sign In"

### Option 2: Let It Auto-Detect Database Error

1. Go to: **http://localhost:3000/auth/signin**
2. Enter **email** and **password** (any values)
3. Click **"Continue"**
4. If database error is detected, it will automatically proceed to OTP step
5. Check console (F12) for OTP code
6. Enter OTP and verify

## Common Issues

### Issue: "Can't reach database server"
**Solution**: This is expected if database isn't set up. Use the "Skip Password" button or the system will auto-detect and proceed to OTP.

### Issue: OTP not showing
**Solution**: 
- Open browser console (F12)
- Look for message: `🔐 OTP for development: XXXXXX`
- The OTP is also shown in the toast notification

### Issue: "Invalid email or password"
**Solution**: 
- This means the error wasn't recognized as a database error
- Use the "Skip Password" button instead
- Or check browser console for the actual error message

### Issue: Login completes but can't access dashboard
**Solution**: 
- Full login requires a database connection
- OTP verification works without database
- To enable full login, set up database (see DATABASE_SETUP_QUICK.md)

## Testing Steps

1. ✅ Open sign-in page
2. ✅ Enter email
3. ✅ Click "Skip Password" button
4. ✅ Get OTP from console/toast
5. ✅ Enter OTP
6. ✅ Verify OTP works

## What Works Without Database

- ✅ OTP generation
- ✅ OTP verification
- ✅ OTP display in console
- ✅ Two-step UI flow
- ✅ Resend OTP

## What Requires Database

- ❌ Actual user login (session creation)
- ❌ Dashboard access
- ❌ User data persistence
- ❌ Product browsing (needs database for products)

---

**The "Skip Password" button is the easiest way to test OTP without database!**


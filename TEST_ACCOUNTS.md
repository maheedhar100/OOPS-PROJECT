# MANAM MART - Test Accounts

## 🎯 Quick Access Test Accounts

### 🔵 Retailer Account
**Email:** `retailer@manammart.com`  
**Password:** `password123`  
**Role:** RETAILER  
**Name:** John Retailer  
**Shop:** John's Electronics Store

**Features Available:**
- Add products to store
- Manage inventory
- View customer orders
- Update order status
- View sales analytics
- Manage shop settings

**Dashboard URL:** `/dashboard/retailer`

---

### 🟢 Wholesaler Account
**Email:** `wholesaler@manammart.com`  
**Password:** `password123`  
**Role:** WHOLESALER  
**Name:** Jane Wholesaler  
**Shop:** Bulk Supply Co.

**Features Available:**
- Add products in bulk
- Approve retailer products
- Manage retailer network
- View wholesale orders
- Analytics and reports
- Pricing management

**Dashboard URL:** `/dashboard/wholesaler`

---

### 🟡 Customer Account (For Testing Orders)
**Email:** `customer@manammart.com` (or create new)  
**Password:** `password123`  
**Role:** CUSTOMER

**Features Available:**
- Browse products
- Add to cart
- Place orders
- Track orders
- View order history
- Leave feedback

---

## 📋 Setup Instructions

### 1. Seed the Database (if not already done)
```bash
npm run db:seed
```

This will create:
- Retailer account: `retailer@manammart.com`
- Wholesaler account: `wholesaler@manammart.com`
- Sample products (140+ items)
- Categories
- Shops

### 2. Sign In Process

**Step 1: Enter Credentials**
1. Go to `/auth/signin`
2. Enter email and password from above
3. Click "Sign In"

**Step 2: Get OTP**
- **Development Mode (Recommended for Video):**
  - OTP appears in **browser console** (Press `F12` to open)
  - Also shown in a **toast notification** at the top-right
  - Copy the 6-digit code (e.g., `123456`)

- **Production Mode:**
  - OTP is sent to email (if SMTP configured)
  - Check email inbox for the code

**Step 3: Enter OTP**
1. Enter the 6-digit OTP code
2. Click "Verify OTP"
3. You'll be redirected to the appropriate dashboard

---

## 🔐 OTP Authentication Guide

### How OTP Works:

1. **Enter Password** → System verifies credentials
2. **OTP Generated** → 6-digit code created (valid for 10 minutes)
3. **OTP Displayed** → 
   - In browser console (F12) during development
   - In toast notification
   - Via email (if SMTP configured)
4. **Enter OTP** → Verify and complete login

### Getting OTP in Development:

**Method 1: Browser Console (Easiest)**
1. Press `F12` to open Developer Tools
2. Click on "Console" tab
3. Look for: `🔐 OTP for development: 123456`
4. Copy the 6-digit number

**Method 2: Toast Notification**
- A green notification appears at top-right
- Shows: `OTP sent! Check console (F12) - Code: 123456`
- Copy the code from the notification

**Method 3: Email (If Configured)**
- Check your email inbox
- Look for email from "MANAM MART"
- Subject: "Your Login OTP - MANAM MART"
- Code is in the email body

### OTP Troubleshooting:

**OTP Not Showing?**
- ✅ Check browser console (F12)
- ✅ Check toast notifications (top-right)
- ✅ Verify email is correct
- ✅ Check if database is connected (`npm run db:seed`)

**OTP Expired?**
- OTPs expire after 10 minutes
- Request a new OTP by clicking "Resend OTP"

**Wrong OTP?**
- Make sure you're copying all 6 digits
- Check for spaces or extra characters
- Request a new OTP if needed

---

## 🎬 Video Recording Checklist

### Retailer Demo:
- [ ] Sign in as `retailer@manammart.com` / `password123`
- [ ] Get OTP from console (F12) or toast
- [ ] Enter OTP and verify
- [ ] Navigate to Products dashboard
- [ ] Add a new product (with image, price, stock)
- [ ] Edit an existing product
- [ ] View orders from customers
- [ ] Update order status (Confirm → Ship → Deliver)
- [ ] View sales analytics

### Wholesaler Demo:
- [ ] Sign in as `wholesaler@manammart.com` / `password123`
- [ ] Get OTP from console (F12) or toast
- [ ] Enter OTP and verify
- [ ] Navigate to Products dashboard
- [ ] Add bulk products
- [ ] Approve/reject retailer products
- [ ] View retailer network
- [ ] View wholesale orders
- [ ] Check analytics and reports

### Customer Flow:
- [ ] Sign in as `customer@manammart.com` / `password123` (or create new)
- [ ] Get OTP from console (F12) or toast
- [ ] Enter OTP and verify
- [ ] Browse products
- [ ] Add products to cart
- [ ] Proceed to checkout
- [ ] Select delivery address
- [ ] Choose payment method
- [ ] Place order
- [ ] Track order status

---

## 📝 Additional Test Accounts (Optional)

If you need more test accounts, you can create them via the signup page:

### Retailer 2
- Email: `retailer2@manammart.com`
- Password: `password123`
- Role: RETAILER

### Wholesaler 2
- Email: `wholesaler2@manammart.com`
- Password: `password123`
- Role: WHOLESALER

### Customer 2
- Email: `customer2@manammart.com`
- Password: `password123`
- Role: CUSTOMER

---

## ⚠️ Important Notes

- **All passwords:** `password123`
- **OTP Required:** Check console (F12) or email after entering password
- **OTP Validity:** 10 minutes
- **Database Required:** Run `npm run db:seed` before using accounts
- **Development Mode:** OTP shown in console and toast (no email needed)
- **Production Mode:** OTP sent via email (requires SMTP configuration)
- **For Video:** Use console method (F12) - it's fastest!

---

## 🚀 Quick Start for Video Recording

1. **Start the server:**
   ```bash
   npm run dev
   ```

2. **Seed database (if not done):**
   ```bash
   npm run db:seed
   ```

3. **Open browser:**
   - Go to `http://localhost:3000`
   - Open Developer Tools (F12)
   - Go to Console tab

4. **Sign in:**
   - Go to `/auth/signin`
   - Enter: `retailer@manammart.com` / `password123`
   - Click "Sign In"
   - **OTP will appear in console** - copy it
   - Enter OTP and verify
   - You're in! 🎉

---

## 📞 Support

If you encounter any issues:
- Check browser console for errors
- Verify database is seeded: `npm run db:seed`
- Check OTP in console (F12) or toast notification
- Ensure server is running: `npm run dev`

**Happy Testing! 🎉**

# ⚡ Quick Setup - Database & OTP

## 🎯 What You Need to Do

### 1. Set Up Database (5 minutes)

**Choose ONE option:**

#### Option A: Supabase (Easiest - FREE)
1. Go to https://supabase.com and sign up
2. Click "New Project"
3. Set a database password (save it!)
4. Wait 2 minutes, then go to **Settings** → **Database**
5. Copy the **Connection string** (URI format)
6. Add to `.env` file:
   ```env
   DATABASE_URL="your-copied-connection-string"
   ```

#### Option B: Railway (FREE)
1. Go to https://railway.app and sign up
2. New Project → Provision PostgreSQL
3. Copy `DATABASE_URL` from Variables tab
4. Add to `.env` file

#### Option C: Neon (FREE)
1. Go to https://neon.tech and sign up
2. Create project
3. Copy connection string
4. Add to `.env` file

---

### 2. Configure Environment Variables

Create a `.env` file in the project root with:

```env
# Database (REQUIRED)
DATABASE_URL="postgresql://user:password@host:5432/database"

# NextAuth (REQUIRED)
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"

# SMTP for OTP Emails (REQUIRED for email OTP)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASSWORD="your-app-password"
```

**Generate NEXTAUTH_SECRET:**
```bash
openssl rand -base64 32
```

**For Gmail SMTP:**
1. Enable 2-Step Verification in Google Account
2. Go to https://myaccount.google.com/apppasswords
3. Generate App Password for "Mail"
4. Use that 16-character password as `SMTP_PASSWORD`

---

### 3. Initialize Database

```bash
# Generate Prisma Client
npm run db:generate

# Push schema to database (creates all tables including OTP table)
npm run db:push

# (Optional) Add sample data
npm run db:seed
```

---

### 4. Start the Server

```bash
npm run dev
```

Visit http://localhost:3000

---

## ✅ How OTP Login Works

1. **User enters email + password** → Password verified
2. **System generates 6-digit OTP** → Stored in database
3. **OTP sent via email** → Check your inbox (or console in dev mode)
4. **User enters OTP** → System verifies code
5. **Login complete** → User redirected to dashboard

**In Development Mode:**
- If email not configured, OTP is shown in browser console (F12)
- Look for: `🔐 OTP for development: [code]`

---

## 🔍 Verify Setup

### Check Database:
```bash
npm run db:studio
```
If Prisma Studio opens, database is connected! ✅

### Check OTP:
1. Go to http://localhost:3000/auth/signin
2. Enter email and password
3. You should receive OTP (email or console)
4. Enter OTP to complete login

---

## 🆘 Troubleshooting

### Database Not Connecting?
- ✅ Check `DATABASE_URL` in `.env` is correct
- ✅ Make sure you replaced `[YOUR-PASSWORD]` with actual password
- ✅ Verify database is accessible (not blocked by firewall)

### OTP Not Sending?
- ✅ Check SMTP settings in `.env`
- ✅ For Gmail, use App Password (not regular password)
- ✅ Check browser console (F12) - OTP might be logged there

### OTP Verification Fails?
- ✅ OTP expires in 10 minutes
- ✅ Each OTP can only be used once
- ✅ Make sure you're entering the correct 6-digit code

---

## 📚 Full Documentation

For detailed instructions, see:
- **DATABASE_AND_OTP_SETUP.md** - Complete setup guide
- **ACTIVATE_DATABASE.md** - Database setup details
- **EMAIL_SETUP.md** - SMTP configuration

---

**That's it! Your database and OTP authentication are now set up! 🎉**


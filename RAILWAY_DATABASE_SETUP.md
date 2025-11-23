# 🚂 Railway Database Setup - Step by Step

## Quick Steps to Add Railway Database URL

### Step 1: Get Your Railway Database URL

1. **Go to [railway.app](https://railway.app)** and sign in
2. **Create a new project** (if you don't have one):
   - Click "New Project"
   - Select "Provision PostgreSQL"
   - Wait for the database to be created

3. **Get the connection string:**
   - Click on the **PostgreSQL** service in your project
   - Go to the **Variables** tab
   - Find the `DATABASE_URL` variable
   - Click the **copy icon** next to it
   - The URL looks like: `postgresql://postgres:password@containers-us-west-xxx.railway.app:5432/railway`

### Step 2: Add to Your `.env` File

1. **Open your `.env` file** in the project root directory

2. **Add or update the `DATABASE_URL` line:**
   ```env
   DATABASE_URL="postgresql://postgres:your-password@containers-us-west-xxx.railway.app:5432/railway"
   ```

   **Important:**
   - Keep the quotes around the connection string
   - Replace the entire URL with your copied Railway URL
   - Don't modify the URL format

3. **Example `.env` file:**
   ```env
   # Database
   DATABASE_URL="postgresql://postgres:abc123xyz@containers-us-west-123.railway.app:5432/railway"

   # NextAuth
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-secret-here"

   # SMTP for OTP
   SMTP_HOST="smtp.gmail.com"
   SMTP_PORT="587"
   SMTP_USER="your-email@gmail.com"
   SMTP_PASSWORD="your-app-password"
   ```

### Step 3: Initialize Database

After adding the URL, run these commands:

```bash
# Generate Prisma Client
npm run db:generate

# Push schema to database
npm run db:push

# (Optional) Add sample data
npm run db:seed
```

### Step 4: Verify Connection

Test if the database is connected:

```bash
npm run db:studio
```

If Prisma Studio opens in your browser, the connection is working! ✅

---

## 🔍 Finding Your Railway Database URL

### Method 1: From Variables Tab (Easiest)

1. Open your Railway project
2. Click on **PostgreSQL** service
3. Go to **Variables** tab
4. Copy the `DATABASE_URL` value

### Method 2: From Connect Tab

1. Open your Railway project
2. Click on **PostgreSQL** service
3. Go to **Connect** tab
4. Select **Postgres Connection URL**
5. Copy the connection string

### Method 3: From Settings

1. Open your Railway project
2. Click on **PostgreSQL** service
3. Go to **Settings** tab
4. Scroll to **Connection Details**
5. Copy the connection string

---

## ⚠️ Important Notes

1. **Keep it Secret:**
   - Never commit your `.env` file to Git
   - The `.env` file should be in `.gitignore`
   - Your database URL contains sensitive credentials

2. **Format:**
   - Always use quotes around the URL: `DATABASE_URL="..."`
   - Don't add extra spaces or characters
   - The URL should start with `postgresql://`

3. **Restart Server:**
   - After updating `.env`, restart your development server:
     ```bash
     # Stop server (Ctrl+C)
     npm run dev
     ```

---

## 🆘 Troubleshooting

### Error: "Can't reach database server"
- ✅ Check if the URL is correct (no typos)
- ✅ Verify the database is running in Railway dashboard
- ✅ Make sure you copied the entire URL including password

### Error: "Authentication failed"
- ✅ Check if the password in the URL is correct
- ✅ Railway generates a random password - make sure you copied it exactly

### Error: "Connection timeout"
- ✅ Check your internet connection
- ✅ Verify Railway database is not paused (free tier pauses after inactivity)
- ✅ Try restarting the database in Railway dashboard

---

## ✅ Quick Checklist

- [ ] Created Railway account
- [ ] Created new project with PostgreSQL
- [ ] Copied `DATABASE_URL` from Variables tab
- [ ] Added `DATABASE_URL` to `.env` file (with quotes)
- [ ] Ran `npm run db:generate`
- [ ] Ran `npm run db:push`
- [ ] Verified with `npm run db:studio`
- [ ] Restarted development server

---

**That's it! Your Railway database is now connected! 🎉**


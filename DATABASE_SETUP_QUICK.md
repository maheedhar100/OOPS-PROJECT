# 🚀 Quick Database Setup Guide

## The Error You're Seeing

If you're getting "Database connection failed" when signing up, you need to set up a PostgreSQL database.

## ⚡ Quickest Solution (5 minutes)

### Option 1: Use Supabase (FREE - Recommended)

1. Go to [supabase.com](https://supabase.com)
2. Click "Start your project" and sign up (free)
3. Create a new project
4. Go to **Settings** → **Database**
5. Copy the **Connection string** (URI format)
6. Update your `.env` file:
   ```
   DATABASE_URL="your-supabase-connection-string-here"
   ```
7. Run these commands:
   ```bash
   npm run db:push
   npm run db:seed
   ```

### Option 2: Use Railway (FREE)

1. Go to [railway.app](https://railway.app)
2. Sign up (free tier available)
3. Click "New Project" → "Provision PostgreSQL"
4. Click on the PostgreSQL service
5. Go to **Variables** tab
6. Copy the `DATABASE_URL`
7. Update your `.env` file with the connection string
8. Run:
   ```bash
   npm run db:push
   npm run db:seed
   ```

### Option 3: Use Neon (FREE)

1. Go to [neon.tech](https://neon.tech)
2. Sign up (free tier available)
3. Create a new project
4. Copy the connection string
5. Update your `.env` file
6. Run:
   ```bash
   npm run db:push
   npm run db:seed
   ```

## 📝 After Setting Up Database

1. **Update `.env` file** with your database connection string
2. **Push the schema:**
   ```bash
   npm run db:push
   ```
3. **Add sample data (optional):**
   ```bash
   npm run db:seed
   ```
4. **Restart the server:**
   - Stop the current server (Ctrl+C)
   - Run `npm run dev` again

## ✅ Test It

After setting up:
1. Go to http://localhost:3000/auth/signup
2. Create an account
3. It should work now!

## 🆘 Still Having Issues?

- Check that your `.env` file has the correct `DATABASE_URL`
- Make sure the database is accessible (not blocked by firewall)
- Check the terminal for any error messages
- Verify the connection string format is correct

---

**Note:** All the cloud options above offer free tiers that are perfect for development!


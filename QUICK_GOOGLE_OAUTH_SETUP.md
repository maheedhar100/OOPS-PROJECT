# ⚡ Quick Google OAuth Setup

## Current Issue
Your `.env` file has placeholder Google OAuth credentials:
```env
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

## ✅ Quick Setup (5 minutes)

### Step 1: Create Google OAuth Credentials

1. **Go to [Google Cloud Console](https://console.cloud.google.com/)**
2. **Create or select a project**
3. **Enable Google+ API:**
   - Go to **APIs & Services** → **Library**
   - Search for **"Google+ API"** or **"Google Identity Services API"**
   - Click **Enable**

4. **Configure OAuth Consent Screen:**
   - Go to **APIs & Services** → **OAuth consent screen**
   - Select **External** → Click **Create**
   - Fill in:
     - App name: `Live MART`
     - User support email: Your email
     - Developer contact: Your email
   - Click **Save and Continue** through all steps

5. **Create OAuth 2.0 Credentials:**
   - Go to **APIs & Services** → **Credentials**
   - Click **+ CREATE CREDENTIALS** → **OAuth client ID**
   - Application type: **Web application**
   - Name: `Live MART Web Client`
   - **Authorized JavaScript origins:**
     ```
     http://localhost:3000
     ```
   - **Authorized redirect URIs:**
     ```
     http://localhost:3000/api/auth/callback/google
     ```
   - Click **Create**
   - **Copy the Client ID and Client Secret**

### Step 2: Update `.env` File

Replace the placeholder values in your `.env` file:

```env
GOOGLE_CLIENT_ID="your-actual-client-id-here.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-actual-client-secret-here"
```

**Important:**
- Remove the quotes if they're already in the values
- Don't add extra spaces
- Keep the format exactly as shown

### Step 3: Restart Server

After updating `.env`:
```bash
# Stop server (Ctrl+C)
npm run dev
```

### Step 4: Test

1. Go to http://localhost:3000/auth/signup
2. Click **"Sign up using Google"**
3. You should be redirected to Google login
4. After login, you'll be redirected back to your app

---

## 🔍 Common Errors & Fixes

### Error: "OAuth client was not found" / "invalid_client"
- ✅ Check `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are correct
- ✅ Make sure there are no extra spaces or quotes
- ✅ Restart your server after updating `.env`

### Error: "Redirect URI mismatch"
- ✅ Make sure `http://localhost:3000/api/auth/callback/google` is in **Authorized redirect URIs**
- ✅ Check the URI matches exactly (no trailing slashes)

### Error: "Access blocked"
- ✅ Make sure OAuth consent screen is configured
- ✅ Add your email to "Test users" if app is in testing mode

---

## 📝 Your `.env` Should Look Like:

```env
# Database
DATABASE_URL="postgresql://..."

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret"

# Google OAuth
GOOGLE_CLIENT_ID="123456789-abcdefghijklmnop.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-abcdefghijklmnopqrstuvwxyz"
```

---

## 🎉 That's It!

Once you've added your Google OAuth credentials and restarted the server, Google sign-in should work!

**Need more details?** See `GOOGLE_OAUTH_SETUP.md` for comprehensive instructions.


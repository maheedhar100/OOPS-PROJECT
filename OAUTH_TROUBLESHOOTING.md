# 🔧 Complete OAuth Troubleshooting Guide

## ❌ Error: "OAuth client was not found" / "Error 401: invalid_client"

This error means Google can't find your OAuth client. Let's fix it step by step.

---

## ✅ **Step 1: Verify Your .env File**

Check that your `.env` file has **REAL credentials** (not placeholders):

```env
GOOGLE_CLIENT_ID=your-actual-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-actual-client-secret-here
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-here
```

**Common mistakes:**
- ❌ Still has `"your-google-client-id"` or `"your-client-id-here"`
- ❌ Has extra spaces or quotes in wrong places
- ❌ Missing `.apps.googleusercontent.com` at the end of Client ID

---

## ✅ **Step 2: Verify Google Cloud Console Setup**

### A. Check OAuth Client Exists

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project
3. Go to **APIs & Services** → **Credentials**
4. Look for **OAuth 2.0 Client IDs**
5. **Make sure at least one exists!** If not, create one (see Step 3)

### B. Check Redirect URI Matches EXACTLY

1. Click on your OAuth 2.0 Client ID
2. Under **Authorized redirect URIs**, verify you have:
   ```
   http://localhost:3000/api/auth/callback/google
   ```
3. **Common mistakes:**
   - ❌ `http://localhost:3000/api/auth/callback/google/` (trailing slash)
   - ❌ `http://localhost:3002/api/auth/callback/google` (wrong port)
   - ❌ `https://localhost:3000/api/auth/callback/google` (wrong protocol)
   - ❌ Missing the URI entirely

### C. Check JavaScript Origins

1. Under **Authorized JavaScript origins**, verify you have:
   ```
   http://localhost:3000
   ```
2. **No trailing slash!**

---

## ✅ **Step 3: Create OAuth Client (If Missing)**

If you don't have an OAuth client, create one:

1. **Go to Google Cloud Console** → **APIs & Services** → **Credentials**
2. Click **+ CREATE CREDENTIALS** → **OAuth client ID**
3. If prompted, configure OAuth consent screen first:
   - Go to **OAuth consent screen**
   - Select **External**
   - Fill in app name, support email
   - Save and continue through all steps
   - Add your email as a test user (if in testing mode)

4. **Back to Credentials**, click **+ CREATE CREDENTIALS** → **OAuth client ID**
5. **Application type**: Web application
6. **Name**: Live MART Web Client
7. **Authorized JavaScript origins**:
   ```
   http://localhost:3000
   ```
8. **Authorized redirect URIs**:
   ```
   http://localhost:3000/api/auth/callback/google
   ```
9. Click **CREATE**
10. **COPY THE CLIENT ID AND CLIENT SECRET** immediately!

---

## ✅ **Step 4: Update .env File**

1. Open your `.env` file
2. Replace the Google credentials with the ones you just copied:

```env
GOOGLE_CLIENT_ID=123456789-abcdefghijklmnop.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-abcdefghijklmnopqrstuvwxyz
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=pXx3aSCVnAPfzoTNX1PORK3UK6RT0y0Rh74X7KgVI6M=
```

**Important:**
- ✅ No quotes needed (but quotes are fine)
- ✅ No extra spaces
- ✅ Client ID should end with `.apps.googleusercontent.com`
- ✅ Client Secret should start with `GOCSPX-`

---

## ✅ **Step 5: Verify APIs Are Enabled**

1. Go to **APIs & Services** → **Library**
2. Search for and enable:
   - ✅ **Google+ API** (or **People API**)
   - ✅ **Google Identity Services API**

---

## ✅ **Step 6: Restart Everything**

1. **Stop your server** (Ctrl+C in terminal)
2. **Clear browser cache** or use **Incognito/Private mode**
3. **Start server again:**
   ```bash
   npm run dev
   ```
4. **Try signing in again**

---

## ✅ **Step 7: Double-Check Everything**

### Checklist:

- [ ] OAuth client exists in Google Cloud Console
- [ ] Client ID and Secret are copied correctly to `.env`
- [ ] Redirect URI is exactly: `http://localhost:3000/api/auth/callback/google`
- [ ] JavaScript origin is exactly: `http://localhost:3000`
- [ ] No trailing slashes in URLs
- [ ] `.env` file is in project root (not in a subfolder)
- [ ] Server was restarted after updating `.env`
- [ ] OAuth consent screen is configured
- [ ] Your email is added as a test user (if in testing mode)
- [ ] APIs (Google+ API or People API) are enabled

---

## 🔍 **Debug Steps**

### 1. Check if .env is being read:

Add a temporary log in your code or check terminal for any env variable warnings.

### 2. Verify exact values:

```bash
# Windows
type .env | findstr GOOGLE

# Should show:
GOOGLE_CLIENT_ID=something.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-something
```

### 3. Test with a new OAuth client:

- Create a completely new OAuth client in Google Cloud Console
- Use the new credentials
- Sometimes old clients can have issues

### 4. Check browser console:

- Open browser DevTools (F12)
- Go to Console tab
- Look for any NextAuth errors
- Check Network tab for failed requests

---

## 🆘 **Still Not Working?**

### Try This:

1. **Delete the OAuth client** in Google Cloud Console
2. **Create a brand new one** with the exact URLs:
   - Origin: `http://localhost:3000`
   - Redirect: `http://localhost:3000/api/auth/callback/google`
3. **Copy the new credentials** to `.env`
4. **Restart server**
5. **Clear browser cache completely**
6. **Try again in incognito mode**

### Common Issues:

- **Wrong project selected** in Google Cloud Console
- **OAuth client was deleted** accidentally
- **Credentials copied incorrectly** (extra spaces, missing characters)
- **Server not restarted** after `.env` changes
- **Browser cache** showing old errors

---

## 📞 **Quick Test**

After following all steps, test:

1. Go to: `http://localhost:3000/auth/signup`
2. Click "Sign up using Google"
3. You should be redirected to Google login
4. After login, you should be redirected back to your app

If you still get "OAuth client was not found", the issue is likely:
- ❌ Wrong Client ID/Secret in `.env`
- ❌ OAuth client doesn't exist in Google Cloud Console
- ❌ Redirect URI mismatch

---

**Follow these steps carefully, and the error should be resolved!**


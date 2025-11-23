# 🔧 Fix: "OAuth client was not found" Error 401

## ❌ **The Problem**

Your `.env` file currently has placeholder values:
```
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

These need to be replaced with **real credentials** from Google Cloud Console.

---

## ✅ **Step-by-Step Fix**

### **Step 1: Get Real Google OAuth Credentials**

1. **Go to [Google Cloud Console](https://console.cloud.google.com/)**
2. **Select or create a project**
3. **Enable APIs:**
   - Go to **APIs & Services** → **Library**
   - Search for **"Google+ API"** or **"People API"**
   - Click **Enable**

4. **Configure OAuth Consent Screen:**
   - Go to **APIs & Services** → **OAuth consent screen**
   - Select **External** → Click **Create**
   - Fill in:
     - App name: `Live MART`
     - User support email: Your email
     - Developer contact: Your email
   - Click **Save and Continue** through all steps
   - Add your email as a test user (if in testing mode)

5. **Create OAuth 2.0 Client ID:**
   - Go to **APIs & Services** → **Credentials**
   - Click **+ CREATE CREDENTIALS** → **OAuth client ID**
   - Application type: **Web application**
   - Name: `Live MART Web Client`
   
   **Authorized JavaScript origins:**
   ```
   http://localhost:3000
   ```
   
   **Authorized redirect URIs:**
   ```
   http://localhost:3000/api/auth/callback/google
   ```
   
   - Click **Create**
   - **COPY THE CLIENT ID AND CLIENT SECRET** (you won't see the secret again!)

---

### **Step 2: Update Your `.env` File**

Replace the placeholder values with your real credentials:

```env
# Remove quotes or keep them - both work
GOOGLE_CLIENT_ID=your-actual-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-actual-client-secret-here

# Make sure NEXTAUTH_URL matches your port
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-here
```

**Example (with real values):**
```env
GOOGLE_CLIENT_ID=123456789-abcdefghijklmnop.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-abcdefghijklmnopqrstuvwxyz
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=iPwbAv5hoJSXeyxIPKtWOCfe5re6vhyX9sM/e0XDqWw=
```

---

### **Step 3: Verify Redirect URI Matches**

**Critical:** The redirect URI in Google Cloud Console **MUST EXACTLY MATCH**:

✅ **Correct:**
```
http://localhost:3000/api/auth/callback/google
```

❌ **Wrong (common mistakes):**
```
http://localhost:3000/api/auth/callback/google/  (trailing slash)
http://localhost:3002/api/auth/callback/google   (wrong port)
https://localhost:3000/api/auth/callback/google  (wrong protocol)
```

---

### **Step 4: Restart Your Server**

After updating `.env`:

1. **Stop your server** (Ctrl+C)
2. **Start it again:**
   ```bash
   npm run dev
   ```
3. **Clear browser cache** (or use incognito mode)
4. **Try signing in again**

---

## 🔍 **Common Issues & Solutions**

### Issue 1: "Redirect URI mismatch"
**Solution:** 
- Check the redirect URI in Google Cloud Console matches exactly: `http://localhost:3000/api/auth/callback/google`
- No trailing slash, correct port (3002), correct protocol (http)

### Issue 2: "OAuth consent screen not configured"
**Solution:**
- Complete the OAuth consent screen setup
- Add your email as a test user if in testing mode
- Wait a few minutes for changes to propagate

### Issue 3: "Invalid client"
**Solution:**
- Double-check you copied the Client ID and Secret correctly
- Make sure there are no extra spaces or quotes in `.env`
- Verify the credentials are for the correct project

### Issue 4: Still not working after all steps
**Solution:**
1. Verify `.env` file is in the project root (not in a subfolder)
2. Check for typos in variable names: `GOOGLE_CLIENT_ID` (not `GOOGLE_CLIENT_ID`)
3. Make sure you restarted the server after changing `.env`
4. Try generating a new OAuth client ID in Google Cloud Console
5. Check browser console for more detailed error messages

---

## 📋 **Quick Checklist**

- [ ] Created OAuth 2.0 Client ID in Google Cloud Console
- [ ] Added `http://localhost:3000` to Authorized JavaScript origins
- [ ] Added `http://localhost:3000/api/auth/callback/google` to Authorized redirect URIs
- [ ] Copied Client ID and Client Secret
- [ ] Updated `.env` file with real credentials (not placeholders)
- [ ] Set `NEXTAUTH_URL=http://localhost:3000` in `.env`
- [ ] Restarted development server
- [ ] Cleared browser cache or used incognito mode
- [ ] OAuth consent screen is configured

---

## 🆘 **Still Having Issues?**

1. **Check your `.env` file:**
   ```bash
   type .env | findstr GOOGLE
   ```

2. **Verify server is reading `.env`:**
   - Check terminal for any environment variable warnings
   - Make sure `.env` is in the root directory

3. **Test with a fresh OAuth client:**
   - Create a new OAuth client ID in Google Cloud Console
   - Use the new credentials

4. **Check Google Cloud Console:**
   - Make sure the OAuth client is not deleted
   - Verify it's enabled and active

---

**Once you update the `.env` file with real credentials from Google Cloud Console, the error should be resolved!**


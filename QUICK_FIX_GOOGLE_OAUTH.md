# 🚨 Quick Fix: Google OAuth "Error 401: invalid_client"

## The Error
```
Access blocked: Authorization Error
The OAuth client was not found.
Error 401: invalid_client
```

This means Google can't find your OAuth client. Here's how to fix it:

---

## ✅ **Quick Fix Steps**

### **Step 1: Check Your `.env` File**

Open your `.env` file and verify you have these variables:

```env
GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret-here
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-here
```

**Common Issues:**
- ❌ Variables are missing
- ❌ Values are placeholders like `"your-client-id-here"`
- ❌ Extra spaces or quotes around values
- ❌ Wrong port number (should match your dev server port)

---

### **Step 2: Get Real Google OAuth Credentials**

If you don't have real credentials yet:

1. **Go to [Google Cloud Console](https://console.cloud.google.com/)**
2. **Create or select a project**
3. **Enable Google+ API:**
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
   - Add your email as a **test user** (if in testing mode)

5. **Create OAuth 2.0 Client ID:**
   - Go to **APIs & Services** → **Credentials**
   - Click **+ CREATE CREDENTIALS** → **OAuth client ID**
   - Application type: **Web application**
   - Name: `Live MART Web Client`
   
   **⚠️ CRITICAL - Authorized JavaScript origins:**
   ```
   http://localhost:3000
   ```
   (Change `3000` to your actual port if different)
   
   **⚠️ CRITICAL - Authorized redirect URIs:**
   ```
   http://localhost:3000/api/auth/callback/google
   ```
   (Change `3000` to your actual port if different)
   
   - Click **Create**
   - **COPY BOTH Client ID and Client Secret** (you won't see the secret again!)

---

### **Step 3: Update `.env` with Real Credentials**

Replace placeholder values with your actual credentials:

```env
# Example format (replace with your actual values)
GOOGLE_CLIENT_ID=123456789-abcdefghijklmnop.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-abcdefghijklmnopqrstuvwxyz
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-generated-secret-here
```

**Important:**
- No quotes needed (but they won't hurt)
- No spaces around the `=` sign
- Make sure `NEXTAUTH_URL` matches your actual port

---

### **Step 4: Generate NEXTAUTH_SECRET**

If you don't have `NEXTAUTH_SECRET`, generate one:

**On Windows (PowerShell):**
```powershell
[Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes((New-Guid).ToString() + (New-Guid).ToString()))
```

**Or use online generator:**
- Go to: https://generate-secret.vercel.app/32
- Copy the generated secret

---

### **Step 5: Restart Your Server**

**CRITICAL:** You MUST restart your development server after changing `.env`:

1. Stop the server (press `Ctrl+C` in the terminal)
2. Start it again:
   ```bash
   npm run dev
   ```
3. Clear your browser cache (or use incognito/private mode)
4. Try signing in again

---

## 🔍 **Common Issues & Solutions**

### Issue 1: "Redirect URI mismatch"
**Solution:**
- Check the redirect URI in Google Cloud Console **EXACTLY matches**: `http://localhost:3000/api/auth/callback/google`
- No trailing slash
- Correct port number (3000, 3002, etc.)
- Use `http://` not `https://` for localhost

### Issue 2: Wrong Port Number
**If your server runs on port 3002 (not 3000):**

1. Update `.env`:
   ```env
   NEXTAUTH_URL=http://localhost:3002
   ```

2. Update Google Cloud Console redirect URI:
   ```
   http://localhost:3002/api/auth/callback/google
   ```

3. Restart server

### Issue 3: OAuth Client Not Found
**Solution:**
- Double-check you copied the Client ID correctly
- Make sure there are no extra spaces in `.env`
- Verify the credentials are from the correct Google Cloud project
- Try creating a new OAuth client ID

### Issue 4: Still Getting Error After Setup
**Solution:**
1. Verify `.env` file is in the project root (not in a subfolder)
2. Check for typos: `GOOGLE_CLIENT_ID` (not `GOOGLE_CLIENT_ID`)
3. Make sure you restarted the server
4. Clear browser cache completely
5. Try in incognito/private window
6. Wait 2-3 minutes (Google caches settings)

---

## 📋 **Quick Checklist**

Before trying to sign in, verify:

- [ ] Google Cloud project created
- [ ] Google+ API enabled
- [ ] OAuth consent screen configured
- [ ] OAuth 2.0 Client ID created
- [ ] Redirect URI added: `http://localhost:3000/api/auth/callback/google` (or your port)
- [ ] JavaScript origin added: `http://localhost:3000` (or your port)
- [ ] Client ID and Secret copied to `.env`
- [ ] `NEXTAUTH_URL` matches your port in `.env`
- [ ] `NEXTAUTH_SECRET` is set in `.env`
- [ ] Development server restarted after `.env` changes
- [ ] Browser cache cleared (or using incognito mode)

---

## 🆘 **Still Not Working?**

1. **Check your `.env` file:**
   ```powershell
   # Windows PowerShell
   Get-Content .env | Select-String "GOOGLE"
   ```

2. **Verify server is reading `.env`:**
   - Check terminal for environment variable warnings
   - Make sure `.env` is in the root directory (same level as `package.json`)

3. **Test with a fresh OAuth client:**
   - Create a new OAuth client ID in Google Cloud Console
   - Use the new credentials

4. **Check Google Cloud Console:**
   - Make sure the OAuth client is not deleted
   - Verify it's enabled and active
   - Check the redirect URI matches exactly

5. **Check browser console:**
   - Open browser DevTools (F12)
   - Look for detailed error messages
   - Check Network tab for failed requests

---

## 💡 **Pro Tips**

- **Use different OAuth clients for development and production**
- **Never commit `.env` file to Git**
- **Keep your Client Secret secure**
- **Wait 2-3 minutes after making changes in Google Cloud Console** (settings cache)

---

**Once you update `.env` with real credentials and restart the server, the error should be resolved!**


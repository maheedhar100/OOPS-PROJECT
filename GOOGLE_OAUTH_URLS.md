# 🔗 Google OAuth URLs to Add

## 📋 URLs for Google Cloud Console

When setting up Google OAuth in Google Cloud Console, you need to add these URLs:

---

## ✅ **Authorized JavaScript Origins**

Add these URLs (one per line):

```
http://localhost:3002
https://yourdomain.com
```

**For Development:**
- `http://localhost:3002`

**For Production:**
- `https://yourdomain.com` (replace with your actual domain)

---

## ✅ **Authorized Redirect URIs**

Add these URLs (one per line):

```
http://localhost:3002/api/auth/callback/google
https://yourdomain.com/api/auth/callback/google
```

**For Development:**
- `http://localhost:3002/api/auth/callback/google`

**For Production:**
- `https://yourdomain.com/api/auth/callback/google` (replace with your actual domain)

---

## 📝 **Step-by-Step in Google Cloud Console**

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project
3. Go to **APIs & Services** → **Credentials**
4. Click on your **OAuth 2.0 Client ID** (or create one)
5. Under **Authorized JavaScript origins**, click **+ ADD URI**
6. Add: `http://localhost:3002`
7. (Optional) Add your production domain: `https://yourdomain.com`
8. Under **Authorized redirect URIs**, click **+ ADD URI**
9. Add: `http://localhost:3002/api/auth/callback/google`
10. (Optional) Add your production redirect: `https://yourdomain.com/api/auth/callback/google`
11. Click **SAVE**

---

## ⚠️ **Important Notes**

1. **No trailing slashes**: Don't add `/` at the end
   - ✅ Correct: `http://localhost:3002/api/auth/callback/google`
   - ❌ Wrong: `http://localhost:3002/api/auth/callback/google/`

2. **Exact match required**: The URLs must match exactly
   - Protocol: `http://` for localhost, `https://` for production
   - Port: `:3002` for localhost (your current port)

3. **For Production**: Replace `yourdomain.com` with your actual domain
   - Example: `https://livemart.com`
   - Example: `https://www.livemart.com` (if using www)

4. **Multiple environments**: You can add both development and production URLs

---

## 🔍 **Quick Checklist**

- [ ] Added `http://localhost:3002` to Authorized JavaScript origins
- [ ] Added `http://localhost:3002/api/auth/callback/google` to Authorized redirect URIs
- [ ] (If deploying) Added production domain to both sections
- [ ] Saved changes in Google Cloud Console
- [ ] Updated `.env` with `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`
- [ ] Restarted development server

---

## 🧪 **Test It**

After adding the URLs:

1. Restart your server: `npm run dev`
2. Go to http://localhost:3002/auth/signup
3. Click "Sign up using Google"
4. You should be redirected to Google login
5. After login, you'll be redirected back to your app

---

## 🆘 **Common Errors**

### Error: "Redirect URI mismatch"
- ✅ Check the redirect URI matches exactly (no trailing slash)
- ✅ Make sure you added both development and production URLs if needed

### Error: "Origin mismatch"
- ✅ Check the JavaScript origin matches your app URL
- ✅ Make sure protocol is correct (`http://` for localhost)

---

**That's it! These are the exact URLs you need to add to Google OAuth configuration.**


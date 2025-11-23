# 🔐 How to Generate NextAuth Secret

## ✅ **Quick Method (Node.js - Works on Windows/Mac/Linux)**

Run this command in your terminal:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

This will generate a random 32-byte secret encoded in base64.

---

## 📝 **Add to `.env` File**

Add the generated secret to your `.env` file:

```env
NEXTAUTH_SECRET=iPwbAv5hoJSXeyxIPKtWOCfe5re6vhyX9sM/e0XDqWw=
```

**Important:**
- ✅ No quotes needed (but quotes are fine if you prefer)
- ✅ Keep it secret - never commit to Git
- ✅ Use a different secret for production

---

## 🔄 **Alternative Methods**

### Method 1: Online Generator
Visit: https://generate-secret.vercel.app/32

### Method 2: OpenSSL (Linux/Mac)
```bash
openssl rand -base64 32
```

### Method 3: PowerShell (Windows)
```powershell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))
```

---

## 🎯 **What is NEXTAUTH_SECRET Used For?**

The `NEXTAUTH_SECRET` is used to:
- ✅ Encrypt JWT tokens
- ✅ Sign cookies
- ✅ Secure session data
- ✅ Protect against CSRF attacks

**Without it, NextAuth.js won't work properly!**

---

## ⚠️ **Security Best Practices**

1. **Never commit to Git**: Add `.env` to `.gitignore`
2. **Use different secrets**: Dev vs Production should have different secrets
3. **Keep it secure**: Don't share your secret publicly
4. **Regenerate if compromised**: If exposed, generate a new one immediately

---

## 🧪 **Verify It's Working**

After adding `NEXTAUTH_SECRET` to `.env`:

1. Restart your server: `npm run dev`
2. Try signing in - it should work without errors
3. Check browser console for any NextAuth errors

---

## 📋 **Complete `.env` Example**

```env
# Database
DATABASE_URL="postgresql://..."

# NextAuth
NEXTAUTH_URL=http://localhost:3002
NEXTAUTH_SECRET=iPwbAv5hoJSXeyxIPKtWOCfe5re6vhyX9sM/e0XDqWw=

# Google OAuth
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret

# Other variables...
```

---

**That's it! Your NextAuth secret is ready to use.**


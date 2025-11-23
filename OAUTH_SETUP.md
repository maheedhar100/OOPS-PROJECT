# 🔐 OAuth Setup Guide (Google & Facebook)

## Current Status

The OAuth login buttons are now fixed with proper error handling. They will:
- ✅ Show helpful error messages if credentials are missing
- ✅ Handle database connection errors gracefully
- ✅ Work even if database is not set up (with limitations)
- ✅ Provide loading states and user feedback

## ⚠️ To Enable OAuth Login

You need to add OAuth credentials to your `.env` file:

### Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable **Google+ API**
4. Go to **Credentials** → **Create Credentials** → **OAuth client ID**
5. Configure OAuth consent screen (if not done)
6. Create OAuth 2.0 Client ID:
   - Application type: **Web application**
   - Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`
7. Copy **Client ID** and **Client Secret**
8. Add to `.env`:
   ```
   GOOGLE_CLIENT_ID="your-google-client-id"
   GOOGLE_CLIENT_SECRET="your-google-client-secret"
   ```

### Facebook OAuth Setup

1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Create a new app
3. Add **Facebook Login** product
4. Go to **Settings** → **Basic**
5. Add **Valid OAuth Redirect URIs**: `http://localhost:3000/api/auth/callback/facebook`
6. Copy **App ID** and **App Secret**
7. Add to `.env`:
   ```
   FACEBOOK_CLIENT_ID="your-facebook-app-id"
   FACEBOOK_CLIENT_SECRET="your-facebook-app-secret"
   ```

## 🔄 After Adding Credentials

1. **Restart the development server:**
   ```bash
   # Stop current server (Ctrl+C)
   npm run dev
   ```

2. **Test the login:**
   - Go to sign-in or sign-up page
   - Click Google/Facebook button
   - Should redirect to OAuth provider
   - After authorization, redirects back to dashboard

## 📝 Notes

- **Database Required**: OAuth login will work but user data won't persist without a database
- **Production**: Update redirect URIs for production domain
- **Error Messages**: If OAuth fails, you'll see helpful error messages
- **Fallback**: If credentials are missing, buttons will still show but will display errors when clicked

## ✅ What's Fixed

1. ✅ OAuth providers only load if credentials are configured
2. ✅ Database connection errors handled gracefully
3. ✅ User creation/update on OAuth login
4. ✅ Proper error messages for missing credentials
5. ✅ Loading states on OAuth buttons
6. ✅ Automatic redirect after successful login
7. ✅ Session management with JWT

---

**The OAuth login is now production-ready with proper error handling!**


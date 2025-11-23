# 🔐 Google OAuth Setup Guide

## Error: "OAuth client was not found" / "Error 401: invalid_client"

This error occurs when Google OAuth credentials are not properly configured. Follow these steps to set it up:

## Step-by-Step Setup

### 1. Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click on the project dropdown at the top
3. Click **"New Project"**
4. Enter project name (e.g., "Live MART")
5. Click **"Create"**

### 2. Enable Google+ API

1. In the Google Cloud Console, go to **"APIs & Services"** → **"Library"**
2. Search for **"Google+ API"** or **"Google Identity Services API"**
3. Click on it and click **"Enable"**

### 3. Configure OAuth Consent Screen

1. Go to **"APIs & Services"** → **"OAuth consent screen"**
2. Select **"External"** (unless you have a Google Workspace)
3. Click **"Create"**
4. Fill in the required information:
   - **App name**: Live MART
   - **User support email**: Your email
   - **Developer contact information**: Your email
5. Click **"Save and Continue"**
6. On **Scopes** page, click **"Save and Continue"**
7. On **Test users** page (if in testing), add your email, then click **"Save and Continue"**
8. Review and click **"Back to Dashboard"**

### 4. Create OAuth 2.0 Credentials

1. Go to **"APIs & Services"** → **"Credentials"**
2. Click **"+ CREATE CREDENTIALS"** → **"OAuth client ID"**
3. Select **"Web application"** as the application type
4. Give it a name (e.g., "Live MART Web Client")
5. **Authorized JavaScript origins**:
   ```
   http://localhost:3000
   https://yourdomain.com (for production)
   ```
6. **Authorized redirect URIs**:
   ```
   http://localhost:3000/api/auth/callback/google
   https://yourdomain.com/api/auth/callback/google (for production)
   ```
7. Click **"Create"**
8. **IMPORTANT**: Copy the **Client ID** and **Client Secret** immediately (you won't see the secret again!)

### 5. Add Credentials to .env File

Add these to your `.env` file in the project root:

```env
# Google OAuth Configuration
GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret-here

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here-generate-a-random-string
```

### 6. Generate NEXTAUTH_SECRET

Run this command to generate a secure secret:

```bash
openssl rand -base64 32
```

Or use an online generator: https://generate-secret.vercel.app/32

### 7. Restart Development Server

After adding the credentials:

```bash
# Stop the server (Ctrl+C)
npm run dev
```

## Testing

1. Go to the sign-in page
2. Click **"Sign in with Google"**
3. You should be redirected to Google's consent screen
4. After authorizing, you'll be redirected back to the dashboard

## Common Issues

### Issue: "OAuth client was not found"
**Solution**: 
- Make sure `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are correctly set in `.env`
- Restart the development server after adding credentials
- Check that there are no extra spaces or quotes in the `.env` file

### Issue: "redirect_uri_mismatch"
**Solution**:
- Make sure the redirect URI in Google Console exactly matches: `http://localhost:3000/api/auth/callback/google`
- Check for trailing slashes or http vs https mismatches

### Issue: "Access blocked: This app's request is invalid"
**Solution**:
- Make sure OAuth consent screen is properly configured
- If in testing mode, add your email to test users
- Wait a few minutes after making changes (Google caches settings)

### Issue: Still getting errors after setup
**Solution**:
1. Double-check all environment variables are set correctly
2. Make sure `.env` file is in the project root (not in a subdirectory)
3. Restart the development server completely
4. Clear browser cache and cookies
5. Try in an incognito/private window

## Production Setup

For production, you'll need to:

1. **Update OAuth consent screen**:
   - Submit for verification (if using sensitive scopes)
   - Add production domain to authorized domains

2. **Update redirect URIs**:
   - Add your production URL: `https://yourdomain.com/api/auth/callback/google`

3. **Update environment variables**:
   ```env
   NEXTAUTH_URL=https://yourdomain.com
   GOOGLE_CLIENT_ID=your-production-client-id
   GOOGLE_CLIENT_SECRET=your-production-client-secret
   ```

## Security Notes

- **Never commit `.env` file to Git**
- Keep your `GOOGLE_CLIENT_SECRET` secure
- Use different OAuth clients for development and production
- Regularly rotate secrets in production

## Quick Checklist

- [ ] Google Cloud project created
- [ ] Google+ API enabled
- [ ] OAuth consent screen configured
- [ ] OAuth 2.0 Client ID created
- [ ] Redirect URI added: `http://localhost:3000/api/auth/callback/google`
- [ ] Credentials added to `.env` file
- [ ] `NEXTAUTH_SECRET` generated and added
- [ ] Development server restarted
- [ ] Tested sign-in flow

## Need Help?

If you're still having issues:
1. Check the browser console for detailed error messages
2. Check the server logs for authentication errors
3. Verify all environment variables are loaded correctly
4. Make sure you're using the correct redirect URI format


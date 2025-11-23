# 🗺️ Google Maps Setup - Step by Step Guide

## Location of .env File
Your `.env` file is located at:
```
C:\Users\Maheedhar\Desktop\live-mart\.env
```

## Quick Setup (10 minutes)

### Step 1: Create Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click the project dropdown at the top
3. Click **"New Project"**
4. Enter project name: **"Live MART"**
5. Click **"Create"**
6. Wait for project creation (few seconds)

### Step 2: Enable Required APIs
1. In the Google Cloud Console, go to **"APIs & Services"** → **"Library"**
2. Search for and enable these APIs:
   - **Maps JavaScript API** - Click it → Click **"Enable"**
   - **Geocoding API** - Click it → Click **"Enable"**
   - **Places API** (Optional, for location search) - Click it → Click **"Enable"**

### Step 3: Create API Key
1. Go to **"APIs & Services"** → **"Credentials"**
2. Click **"+ CREATE CREDENTIALS"** at the top
3. Select **"API key"**
4. **Copy the API key** that appears (it will look like: `AIzaSy...`)
   - ⚠️ **Important**: Copy it now, you can see it again later but it's easier now

### Step 4: (Recommended) Restrict API Key
1. Click on the API key you just created (or click **"Edit API key"** in the popup)
2. Under **"Application restrictions"**:
   - Select **"HTTP referrers (web sites)"**
   - Click **"Add an item"**
   - Add: `http://localhost:3000/*`
   - Add: `http://localhost:3000` (without wildcard)
   - For production, add your domain: `https://yourdomain.com/*`
3. Under **"API restrictions"**:
   - Select **"Restrict key"**
   - Check these APIs:
     - ✅ Maps JavaScript API
     - ✅ Geocoding API
     - ✅ Places API (if you enabled it)
4. Click **"Save"**

### Step 5: Update .env File
1. Open: `C:\Users\Maheedhar\Desktop\live-mart\.env`
2. Find line 25-27 (Google Maps section):
```env
# Google Maps API (Optional - for location services)
# Get this from Google Cloud Console
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="your-google-maps-api-key"
```

3. Update to:
```env
# Google Maps API (Required for location features)
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="AIzaSy...your-actual-api-key"
```

**Example:**
```env
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="AIzaSyAbCdEfGhIjKlMnOpQrStUvWxYz1234567"
```

### Step 6: Save and Restart
1. **Save** the `.env` file
2. **Restart your server**:
   - Stop the current server (Ctrl+C in terminal)
   - Run `npm run dev` again

### Step 7: Test It
1. Go to http://localhost:3000/map
2. You should see a map with shop locations
3. Click **"Use My Location"** to see your location on the map
4. Try searching for an address

## Where Google Maps is Used

✅ **Shop Locations Map** (`/map`) - View all shops on a map
✅ **Product Pages** - See shop location for each product
✅ **Order Tracking** - Map showing delivery location
✅ **Location Filtering** - Auto-detect your location for product filtering
✅ **Address Search** - Search and geocode addresses

## Free Tier Limits

Google Maps provides **$200 free credit per month**, which typically covers:
- **28,000 map loads**
- **40,000 geocoding requests**
- **40,000 places requests**

This is usually **more than enough** for development and small-scale production!

## Troubleshooting

### Map not showing?
1. **Check API key** - Make sure it's correct in `.env`
2. **Check console** - Open browser DevTools (F12) → Console tab
3. **Check API restrictions** - Make sure `localhost:3000` is allowed
4. **Verify APIs enabled** - Check that Maps JavaScript API is enabled

### "API key not valid" error?
- Make sure you copied the **entire** API key
- Check that the API key is not restricted to wrong domains
- Verify the APIs are enabled in your project

### Map shows but no markers?
- This is normal if no shop locations are configured
- The map will still work for address search and geocoding

### Still not working?
- The app will work without Google Maps, just without map features
- Location filtering will still work manually (typing city/state)

## Cost Information

- **Free tier**: $200/month credit (usually enough for testing)
- **After free tier**: Pay-as-you-go pricing
- **Maps JavaScript API**: $7 per 1,000 loads
- **Geocoding API**: $5 per 1,000 requests

For development and testing, you'll likely stay within the free tier!


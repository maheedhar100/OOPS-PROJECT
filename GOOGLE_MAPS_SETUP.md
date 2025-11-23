# Google Maps API Setup Guide

## Step 1: Get Google Maps API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the following APIs:
   - **Maps JavaScript API**
   - **Geocoding API**
   - **Places API** (optional, for location search)

## Step 2: Create API Key

1. Go to **APIs & Services** > **Credentials**
2. Click **Create Credentials** > **API Key**
3. Copy your API key
4. (Recommended) Restrict the API key:
   - Click on the API key
   - Under **Application restrictions**, select **HTTP referrers**
   - Add: `http://localhost:3000/*` and your production domain
   - Under **API restrictions**, select **Restrict key**
   - Choose: Maps JavaScript API, Geocoding API

## Step 3: Add to Environment Variables

Add to your `.env` file:

```env
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your-api-key-here
```

## Step 4: Restart Server

Restart your Next.js development server for the changes to take effect.

## Features Enabled

- **Location-based product filtering** - Filter products by city/state
- **Shop location display** - See shop locations on product pages
- **Order tracking map** - Visual map showing delivery location
- **Distance calculation** - Calculate distance to shops
- **Address geocoding** - Convert addresses to coordinates

## Free Tier Limits

Google Maps API provides $200 free credit per month, which typically covers:
- 28,000 map loads
- 40,000 geocoding requests
- 40,000 places requests

This is usually sufficient for development and small-scale production use.


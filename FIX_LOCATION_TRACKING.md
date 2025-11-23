# 📍 Fix Location Tracking Issues

## Common Issues and Solutions

### Issue 1: "Can't find live location" or "Location unavailable"

#### Solution 1: Allow Location Access
1. **Check browser permissions**:
   - Chrome: Click the lock icon in address bar → Site settings → Location → Allow
   - Firefox: Click the lock icon → Permissions → Location → Allow
   - Edge: Click the lock icon → Permissions → Location → Allow

2. **Check system location settings**:
   - Windows: Settings → Privacy → Location → Make sure it's ON
   - Make sure "Allow apps to access your location" is enabled

#### Solution 2: Use HTTPS or Localhost
- Location tracking works best on:
  - `https://` websites
  - `http://localhost` (development)
- If using a different domain, make sure it's HTTPS

#### Solution 3: Check Browser Console
1. Press **F12** to open Developer Tools
2. Go to **Console** tab
3. Look for error messages
4. Common errors:
   - `Geolocation permission denied` → Allow location access
   - `Geolocation timeout` → Check internet connection
   - `Geolocation position unavailable` → Check device location settings

### Issue 2: Location works but doesn't update

#### Solution: Enable Live Tracking
1. Go to `/map` page
2. Click **"Track Live"** button (green button)
3. Allow location access when prompted
4. Your location will update automatically as you move

### Issue 3: Location is inaccurate

#### Solution: Enable High Accuracy
- The app already uses high accuracy mode
- Make sure:
  - GPS is enabled on your device
  - WiFi is enabled (helps with accuracy)
  - You're in an area with good GPS signal

## How to Test Location Tracking

### Test 1: Basic Location
1. Go to: http://localhost:3000/map
2. Click **"Get Location"** button
3. Allow location access
4. Map should center on your location

### Test 2: Live Tracking
1. Go to: http://localhost:3000/map
2. Click **"Track Live"** button (green)
3. Allow location access
4. Move around (if possible)
5. Map should update in real-time

### Test 3: Products Page
1. Go to: http://localhost:3000/products
2. Click the navigation icon (🧭) next to City filter
3. Allow location access
4. Products should filter by your city

## Browser Compatibility

✅ **Works on:**
- Chrome (recommended)
- Firefox
- Edge
- Safari (macOS/iOS)

❌ **May not work on:**
- Very old browsers
- HTTP sites (needs HTTPS or localhost)

## Manual Location Entry

If automatic location doesn't work:
1. Go to Products page
2. Manually type your city in the "City" filter
3. Type your state in the "State" filter
4. Products will filter accordingly

## Debugging Steps

1. **Check if geolocation is supported**:
   - Open browser console (F12)
   - Type: `navigator.geolocation`
   - Should show an object, not `undefined`

2. **Test geolocation directly**:
   ```javascript
   navigator.geolocation.getCurrentPosition(
     (pos) => console.log('Success:', pos.coords),
     (err) => console.error('Error:', err)
   )
   ```

3. **Check permissions**:
   - Chrome: `chrome://settings/content/location`
   - Firefox: `about:preferences#privacy`
   - Edge: `edge://settings/content/location`

## Still Not Working?

1. **Try a different browser** (Chrome usually works best)
2. **Check firewall/antivirus** - might be blocking location
3. **Restart browser** - sometimes helps
4. **Check device location** - make sure GPS/location is enabled
5. **Use manual entry** - type city/state manually as fallback

## Need More Help?

- Check server console for errors
- Check browser console (F12) for JavaScript errors
- Verify Google Maps API key is set in `.env`
- Make sure you're using `localhost:3000` (not IP address)


'use client'

import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { MapPin, Navigation, Search } from 'lucide-react'
import Navbar from '@/components/Navbar'
import GoogleMap from '@/components/GoogleMap'

// Get current location helper
async function getCurrentLocation(): Promise<{ lat: number; lng: number }> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser'))
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        })
      },
      (error) => {
        reject(error)
      }
    )
  })
}

export default function MapPage() {
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [searchAddress, setSearchAddress] = useState('')
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number } | null>({ lat: 17.3850, lng: 78.4867 }) // Default to Hyderabad, India
  const [isTracking, setIsTracking] = useState(false)
  const [watchId, setWatchId] = useState<number | null>(null)

  const { data: products } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const res = await fetch('/api/products')
      const data = await res.json()
      return Array.isArray(data) ? data : []
    },
  })

  // Get unique shops from products
  const shops = products
    ? Array.from(
        new Map(
          products
            .filter((p: any) => p.shop)
            .map((p: any) => [p.shop.id, p.shop])
        ).values()
      )
    : []

  // Get user's current location (one-time)
  const handleGetLocation = async () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser. Please use a modern browser like Chrome, Firefox, or Edge.')
      return
    }

    // Show loading state
    const loadingMsg = document.createElement('div')
    loadingMsg.textContent = 'Getting your location...'
    loadingMsg.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#333;color:#fff;padding:20px;border-radius:8px;z-index:9999;'
    document.body.appendChild(loadingMsg)

    try {
      const location = await getCurrentLocation()
      setUserLocation(location)
      setMapCenter({ lat: location.lat, lng: location.lng })
      document.body.removeChild(loadingMsg)
    } catch (error: any) {
      document.body.removeChild(loadingMsg)
      let errorMessage = 'Could not get your location. '
      
      if (error.code === 1) {
        errorMessage += 'Please allow location access in your browser settings and try again.'
      } else if (error.code === 2) {
        errorMessage += 'Location unavailable. Please check your device location settings.'
      } else if (error.code === 3) {
        errorMessage += 'Location request timed out. Please try again.'
      } else {
        errorMessage += error.message || 'Unknown error occurred.'
      }
      
      alert(errorMessage)
      console.error('Location error:', error)
    }
  }

  // Start/Stop live location tracking
  const handleToggleTracking = () => {
    if (isTracking) {
      // Stop tracking
      if (watchId !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId)
        setWatchId(null)
      }
      setIsTracking(false)
    } else {
      // Start tracking
      if (!navigator.geolocation) {
        alert('Geolocation is not supported by your browser')
        return
      }

      const id = navigator.geolocation.watchPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          }
          setUserLocation(location)
          setMapCenter({ lat: location.lat, lng: location.lng })
          console.log('Location updated:', location)
        },
        (error) => {
          console.error('Error tracking location:', error)
          let errorMessage = 'Error tracking location: '
          
          if (error.code === 1) {
            errorMessage += 'Location access denied. Please allow location access in your browser settings.'
          } else if (error.code === 2) {
            errorMessage += 'Location unavailable. Please check your device location settings.'
          } else if (error.code === 3) {
            errorMessage += 'Location request timed out.'
          } else {
            errorMessage += error.message || 'Unknown error occurred.'
          }
          
          alert(errorMessage)
          setIsTracking(false)
          if (watchId !== null) {
            navigator.geolocation.clearWatch(watchId)
            setWatchId(null)
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 1000, // Accept cached position if less than 1 second old
        }
      )
      setWatchId(id)
      setIsTracking(true)
    }
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (watchId !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId)
      }
    }
  }, [watchId])

  // Search for address
  const handleSearchAddress = async () => {
    if (!searchAddress.trim()) return

    try {
      const res = await fetch('/api/location', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address: searchAddress }),
      })
      const data = await res.json()
      if (data.lat && data.lng) {
        setMapCenter({ lat: data.lat, lng: data.lng })
      } else {
        alert('Could not find that address')
      }
    } catch (error) {
      alert('Error searching address')
    }
  }

  // Create markers for shops
  const shopMarkers = shops.map((shop: any) => ({
    lat: shop.lat || 0,
    lng: shop.lng || 0,
    label: shop.name,
  })).filter((marker: any) => marker.lat !== 0 && marker.lng !== 0)

  // Add user location marker if available
  const allMarkers = userLocation
    ? [
        ...shopMarkers,
        { lat: userLocation.lat, lng: userLocation.lng, label: 'Your Location' },
      ]
    : shopMarkers

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-4xl font-bold mb-2 gradient-text">Shop Locations Map</h1>
          <p className="text-gray-600">Find shops near you</p>
        </div>

        {/* Location Help */}
        {!userLocation && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
            <p className="text-sm text-yellow-800">
              <strong>💡 Tip:</strong> Click "Get Location" or "Track Live" and allow location access when prompted. 
              If location doesn't work, check browser settings or use the address search below.
            </p>
          </div>
        )}

        {/* Controls */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="grid md:grid-cols-4 gap-4">
            {/* Get Current Location (One-time) */}
            <button
              onClick={handleGetLocation}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors"
            >
              <Navigation className="w-5 h-5" />
              Get Location
            </button>

            {/* Toggle Live Tracking */}
            <button
              onClick={handleToggleTracking}
              className={`flex items-center justify-center gap-2 px-6 py-3 rounded-xl transition-colors ${
                isTracking
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-green-600 text-white hover:bg-green-700'
              }`}
            >
              <div className={`w-3 h-3 rounded-full ${isTracking ? 'bg-white animate-pulse' : 'bg-white'}`} />
              {isTracking ? 'Stop Tracking' : 'Track Live'}
            </button>

            {/* Search Address */}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Search address..."
                value={searchAddress}
                onChange={(e) => setSearchAddress(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearchAddress()}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              <button
                onClick={handleSearchAddress}
                className="px-6 py-3 bg-accent-600 text-white rounded-xl hover:bg-accent-700 transition-colors"
              >
                <Search className="w-5 h-5" />
              </button>
            </div>

            {/* Shop Count */}
            <div className="flex items-center justify-center gap-2 px-6 py-3 bg-gray-100 rounded-xl">
              <MapPin className="w-5 h-5 text-primary-600" />
              <span className="font-semibold">{shops.length} Shops</span>
            </div>

            {/* Location Status */}
            {userLocation && (
              <div className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-50 rounded-xl">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-sm font-semibold text-blue-700">
                  {isTracking ? 'Tracking...' : 'Location Set'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Map */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {mapCenter ? (
            <GoogleMap
              lat={mapCenter.lat}
              lng={mapCenter.lng}
              height="600px"
              zoom={12}
              markers={allMarkers}
            />
          ) : (
            <GoogleMap
              height="600px"
              zoom={10}
              markers={shopMarkers}
            />
          )}
        </div>

        {/* Shop List */}
        {shops.length > 0 && (
          <div className="mt-6">
            <h2 className="text-2xl font-bold mb-4">All Shops</h2>
            <div className="grid md:grid-cols-3 gap-4">
              {shops.map((shop: any) => (
                <div
                  key={shop.id}
                  className="bg-white rounded-xl shadow-lg p-4 hover:shadow-xl transition-shadow cursor-pointer"
                  onClick={() => {
                    if (shop.lat && shop.lng) {
                      setMapCenter({ lat: shop.lat, lng: shop.lng })
                    }
                  }}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-6 h-6 text-primary-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold mb-1">{shop.name}</h3>
                      <p className="text-sm text-gray-600">{shop.address}</p>
                      {shop.city && (
                        <p className="text-sm text-gray-500">
                          {shop.city}, {shop.state}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}


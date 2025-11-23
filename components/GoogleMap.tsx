'use client'

import { useEffect, useRef, useState } from 'react'
import { MapPin } from 'lucide-react'

interface GoogleMapProps {
  lat?: number
  lng?: number
  address?: string
  height?: string
  zoom?: number
  markers?: Array<{ lat: number; lng: number; label?: string }>
}

export default function GoogleMap({
  lat,
  lng,
  address,
  height = '400px',
  zoom = 15,
  markers = [],
}: GoogleMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const [mapLoaded, setMapLoaded] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY

    if (!apiKey) {
      setError('Google Maps API key not configured')
      return
    }

    // Load Google Maps script
    if (!window.google) {
      const script = document.createElement('script')
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`
      script.async = true
      script.defer = true
      script.onload = () => {
        setMapLoaded(true)
        initializeMap()
      }
      script.onerror = () => {
        setError('Failed to load Google Maps')
      }
      document.head.appendChild(script)
    } else {
      setMapLoaded(true)
      initializeMap()
    }

    function initializeMap() {
      if (!mapRef.current || !window.google) return

      let mapLat = lat || 0
      let mapLng = lng || 0

      // If address provided but no coordinates, geocode it
      if (address && (!lat || !lng)) {
        const geocoder = new window.google.maps.Geocoder()
        geocoder.geocode({ address }, (results, status) => {
          if (status === 'OK' && results && results[0]) {
            mapLat = results[0].geometry.location.lat()
            mapLng = results[0].geometry.location.lng()
            createMap(mapLat, mapLng)
          } else {
            setError('Could not geocode address')
          }
        })
      } else if (lat && lng) {
        createMap(mapLat, mapLng)
      } else {
        // Default to a central location
        createMap(17.3850, 78.4867) // Hyderabad, India
      }
    }

    function createMap(centerLat: number, centerLng: number) {
      if (!mapRef.current || !window.google) return

      const map = new window.google.maps.Map(mapRef.current, {
        center: { lat: centerLat, lng: centerLng },
        zoom,
        mapTypeControl: true,
        streetViewControl: true,
        fullscreenControl: true,
      })

      // Add markers
      const allMarkers = markers.length > 0 
        ? markers 
        : (lat && lng ? [{ lat, lng, label: 'Location' }] : [])

      allMarkers.forEach((marker) => {
        // Use different icon for user location
        const isUserLocation = marker.label === 'Your Location'
        new window.google.maps.Marker({
          position: { lat: marker.lat, lng: marker.lng },
          map,
          title: marker.label || 'Location',
          icon: isUserLocation
            ? {
                path: window.google.maps.SymbolPath.CIRCLE,
                scale: 10,
                fillColor: '#4285F4',
                fillOpacity: 1,
                strokeColor: '#FFFFFF',
                strokeWeight: 3,
              }
            : {
                url: 'http://maps.google.com/mapfiles/ms/icons/red-dot.png',
              },
          animation: isUserLocation ? window.google.maps.Animation.DROP : undefined,
        })
      })
    }
  }, [lat, lng, address, zoom, markers])

  if (error) {
    return (
      <div className="w-full bg-gray-100 rounded-lg flex items-center justify-center" style={{ height }}>
        <div className="text-center p-8">
          <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">{error}</p>
          {address && (
            <p className="text-sm text-gray-500 mt-2">{address}</p>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="w-full rounded-lg overflow-hidden border border-gray-200" style={{ height }}>
      <div ref={mapRef} className="w-full h-full" />
      {!mapLoaded && (
        <div className="absolute inset-0 bg-gray-100 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-2"></div>
            <p className="text-gray-600">Loading map...</p>
          </div>
        </div>
      )}
    </div>
  )
}

// Extend Window interface for Google Maps
declare global {
  interface Window {
    google: any
  }
}


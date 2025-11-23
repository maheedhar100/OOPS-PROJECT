// Google Maps API utilities

export interface Location {
  lat: number
  lng: number
  address?: string
  city?: string
  state?: string
  zipCode?: string
}

// Get user's current location using browser geolocation API
export function getCurrentLocation(): Promise<Location> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser'))
      return
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const location: Location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        }

        // Reverse geocode to get address
        if (process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) {
          try {
            const address = await reverseGeocode(location.lat, location.lng)
            resolve({ ...location, ...address })
          } catch {
            resolve(location)
          }
        } else {
          resolve(location)
        }
      },
      (error) => {
        reject(error)
      }
    )
  })
}

// Reverse geocode coordinates to address
export async function reverseGeocode(lat: number, lng: number): Promise<Partial<Location>> {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
  if (!apiKey) {
    throw new Error('Google Maps API key not configured')
  }

  try {
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`
    )
    const data = await response.json()

    if (data.status === 'OK' && data.results.length > 0) {
      const result = data.results[0]
      const addressComponents = result.address_components

      let city = ''
      let state = ''
      let zipCode = ''

      addressComponents.forEach((component: any) => {
        if (component.types.includes('locality')) {
          city = component.long_name
        }
        if (component.types.includes('administrative_area_level_1')) {
          state = component.short_name
        }
        if (component.types.includes('postal_code')) {
          zipCode = component.long_name
        }
      })

      return {
        address: result.formatted_address,
        city,
        state,
        zipCode,
      }
    }

    return {}
  } catch (error) {
    console.error('Error reverse geocoding:', error)
    return {}
  }
}

// Geocode address to coordinates
export async function geocodeAddress(address: string): Promise<Location | null> {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
  if (!apiKey) {
    throw new Error('Google Maps API key not configured')
  }

  try {
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`
    )
    const data = await response.json()

    if (data.status === 'OK' && data.results.length > 0) {
      const result = data.results[0]
      const location = result.geometry.location

      return {
        lat: location.lat,
        lng: location.lng,
        address: result.formatted_address,
      }
    }

    return null
  } catch (error) {
    console.error('Error geocoding address:', error)
    return null
  }
}

// Calculate distance between two points (Haversine formula)
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371 // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c // Distance in km
}

// Get nearby shops based on user location
export async function getNearbyShops(
  userLat: number,
  userLng: number,
  radiusKm: number = 10
): Promise<any[]> {
  // This would typically query your database
  // For now, return empty array - will be implemented with shop data
  return []
}


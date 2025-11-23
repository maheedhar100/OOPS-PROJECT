import { NextResponse } from 'next/server'
import { z } from 'zod'

const locationSchema = z.object({
  address: z.string().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { address, lat, lng } = locationSchema.parse(body)

    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY

    if (!apiKey) {
      return NextResponse.json(
        { error: 'Google Maps API key not configured' },
        { status: 500 }
      )
    }

    // If address provided, geocode it
    if (address && (!lat || !lng)) {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`
      )
      const data = await response.json()

      if (data.status === 'OK' && data.results.length > 0) {
        const result = data.results[0]
        const location = result.geometry.location

        return NextResponse.json({
          lat: location.lat,
          lng: location.lng,
          address: result.formatted_address,
          city: extractComponent(result.address_components, 'locality'),
          state: extractComponent(result.address_components, 'administrative_area_level_1'),
          zipCode: extractComponent(result.address_components, 'postal_code'),
        })
      }

      return NextResponse.json(
        { error: 'Could not geocode address' },
        { status: 400 }
      )
    }

    // If coordinates provided, reverse geocode
    if (lat && lng) {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`
      )
      const data = await response.json()

      if (data.status === 'OK' && data.results.length > 0) {
        const result = data.results[0]

        return NextResponse.json({
          lat,
          lng,
          address: result.formatted_address,
          city: extractComponent(result.address_components, 'locality'),
          state: extractComponent(result.address_components, 'administrative_area_level_1'),
          zipCode: extractComponent(result.address_components, 'postal_code'),
        })
      }

      return NextResponse.json(
        { error: 'Could not reverse geocode coordinates' },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Either address or coordinates required' },
      { status: 400 }
    )
  } catch (error: any) {
    console.error('Error processing location:', error)
    return NextResponse.json(
      { error: 'Failed to process location' },
      { status: 500 }
    )
  }
}

function extractComponent(components: any[], type: string): string {
  const component = components.find((c: any) => c.types.includes(type))
  return component ? component.long_name : ''
}


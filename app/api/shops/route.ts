import { NextResponse } from 'next/server'
import { prisma, isDatabaseAvailable } from '@/lib/prisma'
import { mockDb } from '@/lib/mock-db'
import { calculateDistance } from '@/lib/google-maps'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const lat = parseFloat(searchParams.get('lat') || '0')
    const lng = parseFloat(searchParams.get('lng') || '0')
    const city = searchParams.get('city')
    const state = searchParams.get('state')
    const maxDistance = parseFloat(searchParams.get('maxDistance') || '50') // Default 50km

    let shops = []
    let dbAvailable = false

    try {
      dbAvailable = await isDatabaseAvailable()
    } catch (error: any) {
      console.log('[Shops API] Database check failed, using mock database:', error.message)
      dbAvailable = false
    }

    if (dbAvailable) {
      try {
        const where: any = {
          isActive: true,
        }

        if (city) {
          where.city = { contains: city, mode: 'insensitive' }
        }

        if (state) {
          where.state = { contains: state, mode: 'insensitive' }
        }

        shops = await prisma.shop.findMany({
          where,
          include: {
            retailer: {
              select: {
                name: true,
                email: true,
              },
            },
            wholesaler: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        })

        // Calculate distance if coordinates provided
        if (lat && lng && shops.length > 0) {
          shops = shops.map((shop: any) => {
            if (shop.latitude && shop.longitude) {
              const distance = calculateDistance(lat, lng, shop.latitude, shop.longitude)
              return {
                ...shop,
                distance,
              }
            }
            return {
              ...shop,
              distance: null,
            }
          })

          // Filter by max distance and sort by distance
          shops = shops
            .filter((shop: any) => shop.distance === null || shop.distance <= maxDistance)
            .sort((a: any, b: any) => {
              if (a.distance === null) return 1
              if (b.distance === null) return -1
              return a.distance - b.distance
            })
        }
      } catch (error: any) {
        console.log('[Shops API] Database query failed, falling back to mock:', error.message)
        shops = await mockDb.shops.findMany()
        dbAvailable = false
      }
    } else {
      // Use mock database
      shops = await mockDb.shops.findMany()

      // Calculate distance for mock shops if coordinates provided
      if (lat && lng && shops.length > 0) {
        shops = shops.map((shop: any) => {
          if (shop.latitude && shop.longitude) {
            const distance = calculateDistance(lat, lng, shop.latitude, shop.longitude)
            return {
              ...shop,
              distance,
            }
          }
          return {
            ...shop,
            distance: null,
          }
        })

        // Filter by max distance and sort by distance
        shops = shops
          .filter((shop: any) => shop.distance === null || shop.distance <= maxDistance)
          .sort((a: any, b: any) => {
            if (a.distance === null) return 1
            if (b.distance === null) return -1
            return a.distance - b.distance
          })
      }
    }

    return NextResponse.json(Array.isArray(shops) ? shops : [])
  } catch (error: any) {
    console.error('[Shops API] Error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch shops', message: error.message },
      { status: 500 }
    )
  }
}


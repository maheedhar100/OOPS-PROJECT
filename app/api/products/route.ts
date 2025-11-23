import { NextResponse } from 'next/server'
import { prisma, isDatabaseAvailable } from '@/lib/prisma'
import { mockDb } from '@/lib/mock-db'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search')
    const category = searchParams.get('category')
    const minPrice = parseFloat(searchParams.get('minPrice') || '0')
    const maxPrice = parseFloat(searchParams.get('maxPrice') || '10000000')
    const localOnly = searchParams.get('localOnly') === 'true'
    const city = searchParams.get('city')
    const state = searchParams.get('state')

    let products = []
    let dbAvailable = false
    
    // Try to check database availability with better error handling
    try {
      dbAvailable = await isDatabaseAvailable()
    } catch (error: any) {
      console.log('[API] Database check failed, using mock database:', error.message)
      dbAvailable = false
    }
    
    if (dbAvailable) {
      try {
        const where: any = {
          isActive: true,
          price: {
            gte: minPrice,
            lte: maxPrice,
          },
        }

        if (search) {
          where.OR = [
            { name: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
          ]
        }

        if (category) {
          where.categoryId = category
        }

        if (localOnly) {
          where.isLocal = true
        }

        if (city) {
          where.shop = {
            city: { contains: city, mode: 'insensitive' },
          }
        }

        if (state) {
          where.shop = {
            ...where.shop,
            state: { contains: state, mode: 'insensitive' },
          }
        }

        products = await prisma.product.findMany({
          where,
          include: {
            category: true,
            shop: {
              include: {
                retailer: true,
                wholesaler: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
          take: 200, // Limit to 200 products for performance
        })
        
        console.log(`[API] Found ${products.length} products from database`)
      } catch (error: any) {
        console.log('[API] Database query failed, falling back to mock:', error.message)
        // Fall back to mock on any error
        products = await mockDb.products.findMany()
        dbAvailable = false // Mark as unavailable for filtering
      }
    } else {
      // Use mock database
      console.log('[API] Using mock database')
      products = await mockDb.products.findMany()
    }

    // Apply client-side filtering for mock data (when not using database)
    // Note: Database queries already handle filtering, but we apply it here for mock data
    if (!dbAvailable && products.length > 0) {
      if (search) {
        const searchLower = search.toLowerCase()
        products = products.filter((p: any) => 
          p.name?.toLowerCase().includes(searchLower) || 
          p.description?.toLowerCase().includes(searchLower)
        )
      }
      if (category) {
        products = products.filter((p: any) => p.categoryId === category)
      }
      // Always apply price filter
      products = products.filter((p: any) => {
        const price = parseFloat(p.price) || 0
        return price >= minPrice && price <= maxPrice
      })
      if (localOnly) {
        products = products.filter((p: any) => p.isLocal === true)
      }
      if (city) {
        products = products.filter((p: any) => 
          p.shop?.city?.toLowerCase().includes(city.toLowerCase())
        )
      }
      if (state) {
        products = products.filter((p: any) => 
          p.shop?.state?.toLowerCase().includes(state.toLowerCase())
        )
      }
    }

    // Always return an array
    const productArray = Array.isArray(products) ? products : []
    console.log(`[API] Returning ${productArray.length} products`)
    
    const response = NextResponse.json(productArray)
    // Cache for 30 seconds
    response.headers.set('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60')
    return response
  } catch (error: any) {
    console.error('[API] Error fetching products:', error)
    console.error('[API] Error stack:', error.stack)
    
    // Try to return mock products as last resort
    try {
      const mockProducts = await mockDb.products.findMany()
      console.log(`[API] Returning ${mockProducts.length} mock products as fallback`)
      return NextResponse.json(mockProducts)
    } catch (mockError: any) {
      console.error('[API] Even mock database failed:', mockError)
      // Return empty array with 200 status to prevent frontend errors
      return NextResponse.json([], { status: 200 })
    }
  }
}


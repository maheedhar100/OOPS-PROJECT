import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma, isDatabaseAvailable } from '@/lib/prisma'
import { mockDb } from '@/lib/mock-db'

// GET: Fetch wholesaler products that retailer can add as proxy
export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || session.user.role !== 'RETAILER') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const dbAvailable = await isDatabaseAvailable()
    
    let wholesalerProducts = []
    
    if (dbAvailable) {
      try {
        // Get all wholesaler shops and their products
        const wholesalerShops = await prisma.shop.findMany({
          where: {
            wholesalerId: { not: null },
          },
          include: {
            products: {
              where: {
                isActive: true,
              },
              include: {
                category: true,
                shop: {
                  include: {
                    wholesaler: true,
                  },
                },
              },
            },
            wholesaler: true,
          },
        })

        // Flatten products from all wholesaler shops and add wholesaler info
        wholesalerProducts = wholesalerShops.flatMap(shop => 
          shop.products.map(product => ({
            ...product,
            shop: {
              ...product.shop,
              wholesalerId: shop.wholesalerId,
              wholesaler: shop.wholesaler,
            },
          }))
        )
      } catch (error: any) {
        if (error.code === 'P1001' || error.message?.includes('connect')) {
          // Fall back to mock
          wholesalerProducts = await mockDb.products.findMany()
        } else {
          throw error
        }
      }
    } else {
      // Use mock database
      wholesalerProducts = await mockDb.products.findMany()
    }

    return NextResponse.json(Array.isArray(wholesalerProducts) ? wholesalerProducts : [])
  } catch (error) {
    console.error('Error fetching wholesaler products for proxy:', error)
    return NextResponse.json([])
  }
}

// POST: Add a wholesaler product as proxy product for retailer
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || session.user.role !== 'RETAILER') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { productId, wholesalerId } = body

    if (!productId || !wholesalerId) {
      return NextResponse.json(
        { error: 'Product ID and Wholesaler ID are required' },
        { status: 400 }
      )
    }

    const dbAvailable = await isDatabaseAvailable()
    
    if (dbAvailable) {
      try {
        // Get retailer's shop
        const retailerShop = await prisma.shop.findUnique({
          where: { retailerId: session.user.id },
        })

        if (!retailerShop) {
          return NextResponse.json(
            { error: 'Retailer shop not found. Please create a shop first.' },
            { status: 404 }
          )
        }

        // Get the wholesaler product
        const wholesalerProduct = await prisma.product.findUnique({
          where: { id: productId },
          include: { 
            shop: {
              include: {
                wholesaler: true,
              },
            },
          },
        })

        if (!wholesalerProduct) {
          return NextResponse.json(
            { error: 'Product not found' },
            { status: 404 }
          )
        }

        // Verify it's from the specified wholesaler
        const productWholesalerId = wholesalerProduct.shop?.wholesalerId || wholesalerProduct.shop?.wholesaler?.id
        if (productWholesalerId !== wholesalerId) {
          return NextResponse.json(
            { error: 'Product does not belong to the specified wholesaler' },
            { status: 400 }
          )
        }

        // Create a proxy product in retailer's shop
        const proxyProduct = await prisma.product.create({
          data: {
            name: wholesalerProduct.name,
            description: wholesalerProduct.description,
            price: wholesalerProduct.price, // Retailer can modify price
            stock: 0, // Proxy products have 0 stock (available via wholesaler)
            image: wholesalerProduct.image,
            images: wholesalerProduct.images,
            categoryId: wholesalerProduct.categoryId,
            shopId: retailerShop.id,
            isActive: true,
            isLocal: wholesalerProduct.isLocal,
            isProxyProduct: true,
            proxyWholesalerId: wholesalerId,
            availabilityDate: wholesalerProduct.availabilityDate,
          },
          include: {
            category: true,
            shop: true,
          },
        })

        return NextResponse.json(proxyProduct)
      } catch (error: any) {
        console.error('Error creating proxy product:', error)
        return NextResponse.json(
          { error: error.message || 'Failed to create proxy product' },
          { status: 500 }
        )
      }
    } else {
      // Mock implementation
      return NextResponse.json({
        id: `proxy_${Date.now()}`,
        ...body,
        isProxyProduct: true,
        stock: 0,
        message: 'Mock: Proxy product created (database not available)',
      })
    }
  } catch (error: any) {
    console.error('Error in proxy product creation:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}


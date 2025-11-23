import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma, isDatabaseAvailable } from '@/lib/prisma'
import { mockDb } from '@/lib/mock-db'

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
    
    let products = []
    
    if (dbAvailable) {
      try {
        const shop = await prisma.shop.findUnique({
          where: { retailerId: session.user.id },
        })

        if (!shop) {
          return NextResponse.json([])
        }

        products = await prisma.product.findMany({
          where: {
            shopId: shop.id,
          },
          include: {
            category: true,
            shop: true,
          },
          orderBy: {
            createdAt: 'desc',
          },
        })
      } catch (error: any) {
        if (error.code === 'P1001' || error.message?.includes('connect')) {
          // Fall back to mock
          products = await mockDb.products.findMany()
          // Filter by retailer (in mock, we'll return all for now)
        } else {
          throw error
        }
      }
    } else {
      // Use mock database
      products = await mockDb.products.findMany()
    }

    return NextResponse.json(Array.isArray(products) ? products : [])
  } catch (error) {
    console.error('Error fetching retailer products:', error)
    return NextResponse.json([])
  }
}

// POST: Create a new product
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
    const { name, description, price, stock, categoryId, image, isLocal } = body

    // Validate required fields
    if (!name || price === undefined || stock === undefined) {
      return NextResponse.json(
        { error: 'Name, price, and stock are required' },
        { status: 400 }
      )
    }

    const dbAvailable = await isDatabaseAvailable()

    if (dbAvailable) {
      try {
        // Get retailer's shop
        const shop = await prisma.shop.findUnique({
          where: { retailerId: session.user.id },
        })

        if (!shop) {
          return NextResponse.json(
            { error: 'Shop not found. Please create a shop first.' },
            { status: 404 }
          )
        }

        // Get or create a default category if none provided
        let finalCategoryId = categoryId
        if (!finalCategoryId || finalCategoryId.trim() === '') {
          // Find the first available category (usually Electronics)
          const defaultCategory = await prisma.category.findFirst({
            where: { name: 'Electronics' },
          })
          if (defaultCategory) {
            finalCategoryId = defaultCategory.id
          } else {
            // If no categories exist, create one
            const newCategory = await prisma.category.create({
              data: {
                name: 'Electronics',
                description: 'Electronic devices and accessories',
              },
            })
            finalCategoryId = newCategory.id
          }
        } else {
          // Validate that the provided categoryId exists
          const categoryExists = await prisma.category.findUnique({
            where: { id: finalCategoryId },
          })
          if (!categoryExists) {
            // If category doesn't exist, use default
            const defaultCategory = await prisma.category.findFirst({
              where: { name: 'Electronics' },
            })
            if (defaultCategory) {
              finalCategoryId = defaultCategory.id
            } else {
              const newCategory = await prisma.category.create({
                data: {
                  name: 'Electronics',
                  description: 'Electronic devices and accessories',
                },
              })
              finalCategoryId = newCategory.id
            }
          }
        }

        // Create the product
        const product = await prisma.product.create({
          data: {
            name,
            description: description || '',
            price: parseFloat(price),
            stock: parseInt(stock),
            categoryId: finalCategoryId,
            image: image || null,
            isLocal: isLocal || false,
            shopId: shop.id,
            isActive: true,
          },
          include: {
            category: true,
            shop: true,
          },
        })

        return NextResponse.json(product, { status: 201 })
      } catch (error: any) {
        console.error('Error creating product:', error)
        return NextResponse.json(
          { error: error.message || 'Failed to create product' },
          { status: 500 }
        )
      }
    } else {
      // Mock implementation
      return NextResponse.json({
        id: `prod_${Date.now()}`,
        ...body,
        shopId: 'mock_shop',
        isActive: true,
        createdAt: new Date(),
        message: 'Mock: Product created (database not available)',
      }, { status: 201 })
    }
  } catch (error: any) {
    console.error('Error in product creation:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}


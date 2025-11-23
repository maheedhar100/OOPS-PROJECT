import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma, isDatabaseAvailable } from '@/lib/prisma'

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || session.user.role !== 'WHOLESALER') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const dbAvailable = await isDatabaseAvailable()
    
    if (!dbAvailable) {
      return NextResponse.json(
        { error: 'Database not available' },
        { status: 503 }
      )
    }

    const body = await request.json()
    const { products } = body

    if (!Array.isArray(products) || products.length === 0) {
      return NextResponse.json(
        { error: 'Products array is required and must not be empty' },
        { status: 400 }
      )
    }

    // Get wholesaler's shop
    const shop = await prisma.shop.findUnique({
      where: { wholesalerId: session.user.id },
    })

    if (!shop) {
      return NextResponse.json(
        { error: 'Shop not found. Please create a shop first.' },
        { status: 404 }
      )
    }

    // Get or create default category
    let defaultCategory = await prisma.category.findFirst({
      where: { name: 'Electronics' },
    })

    if (!defaultCategory) {
      defaultCategory = await prisma.category.create({
        data: {
          name: 'Electronics',
          description: 'Electronic devices and accessories',
        },
      })
    }

    // Process products in bulk
    const createdProducts = []
    const errors = []

    for (const productData of products) {
      try {
        const {
          name,
          description = '',
          price,
          stock,
          categoryId,
          image = null,
        } = productData

        if (!name || !name.trim()) {
          errors.push({ product: productData, error: 'Product name is required' })
          continue
        }

        const priceNum = parseFloat(price)
        const stockNum = parseInt(stock)

        if (isNaN(priceNum) || priceNum <= 0) {
          errors.push({ product: productData, error: 'Valid price is required (must be > 0)' })
          continue
        }

        if (isNaN(stockNum) || stockNum < 0) {
          errors.push({ product: productData, error: 'Valid stock quantity is required (must be >= 0)' })
          continue
        }

        // Validate category or use default
        let finalCategoryId = defaultCategory.id
        if (categoryId && categoryId.trim() !== '') {
          const categoryExists = await prisma.category.findUnique({
            where: { id: categoryId },
          })
          if (categoryExists) {
            finalCategoryId = categoryId
          }
        }

        const product = await prisma.product.create({
          data: {
            name: name.trim(),
            description: (description || '').trim() || '',
            price: priceNum,
            stock: stockNum,
            categoryId: finalCategoryId,
            image: (image && image.trim() !== '') ? image.trim() : null,
            shopId: shop.id,
            isLocal: false,
            isActive: true,
          },
          include: {
            category: true,
          },
        })

        createdProducts.push(product)
      } catch (error: any) {
        errors.push({ product: productData, error: error.message })
      }
    }

    return NextResponse.json({
      success: true,
      created: createdProducts.length,
      errors: errors.length,
      products: createdProducts,
      errorDetails: errors,
    })
  } catch (error: any) {
    console.error('Error creating bulk products:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create products' },
      { status: 500 }
    )
  }
}


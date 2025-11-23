import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma, isDatabaseAvailable } from '@/lib/prisma'
import { mockDb } from '@/lib/mock-db'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    console.log(`[Cart API] Fetching cart for user ${session.user.id}`)
    
    let dbAvailable = false
    try {
      dbAvailable = await isDatabaseAvailable()
    } catch (error: any) {
      console.log('[Cart API] Database check failed, using mock database:', error.message)
      dbAvailable = false
    }
    
    let cartItems = []
    
    if (dbAvailable) {
      try {
        cartItems = await prisma.cartItem.findMany({
          where: { userId: session.user.id },
          include: {
            product: {
              include: {
                category: true,
                shop: true,
              },
            },
          },
        })
        console.log(`[Cart API] Found ${cartItems.length} items from database`)
      } catch (error: any) {
        console.log('[Cart API] Database query failed, falling back to mock:', error.message)
        // Fall back to mock on any error
        cartItems = await mockDb.cartItems.findMany({ where: { userId: session.user.id } })
        dbAvailable = false
      }
    }
    
    // If database unavailable or failed, use mock
    if (!dbAvailable || cartItems.length === 0) {
      console.log('[Cart API] Using mock database for cart items')
      cartItems = await mockDb.cartItems.findMany({ where: { userId: session.user.id } })
      console.log(`[Cart API] Found ${cartItems.length} items from mock database`)
    }

    // Ensure all cart items have product data
    const cartItemsWithProducts = await Promise.all(
      cartItems.map(async (item: any) => {
        if (!item.product) {
          // Fetch product if missing
          let product = null
          if (dbAvailable) {
            try {
              product = await prisma.product.findUnique({
                where: { id: item.productId },
                include: { category: true, shop: true },
              })
            } catch (error: any) {
              product = await mockDb.products.findUnique({ where: { id: item.productId } })
            }
          } else {
            product = await mockDb.products.findUnique({ where: { id: item.productId } })
          }
          return { ...item, product }
        }
        return item
      })
    )

    console.log(`[Cart API] Returning ${cartItemsWithProducts.length} cart items`)
    // Always return an array
    return NextResponse.json(Array.isArray(cartItemsWithProducts) ? cartItemsWithProducts : [])
  } catch (error: any) {
    console.error('[Cart API] Error fetching cart:', error)
    console.error('[Cart API] Error stack:', error.stack)
    // Always return an array, even on error
    return NextResponse.json([])
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { productId, quantity } = body

    if (!productId || !quantity || quantity < 1) {
      return NextResponse.json(
        { error: 'Invalid input' },
        { status: 400 }
      )
    }

    console.log(`[Cart API] Adding product ${productId} to cart for user ${session.user.id}`)
    
    let dbAvailable = false
    try {
      dbAvailable = await isDatabaseAvailable()
    } catch (error: any) {
      console.log('[Cart API] Database check failed, using mock database:', error.message)
      dbAvailable = false
    }
    
    // Check if product exists and is in stock
    let product = null
    if (dbAvailable) {
      try {
        product = await prisma.product.findUnique({
          where: { id: productId },
        })
        console.log(`[Cart API] Product from database: ${product ? 'Found' : 'Not found'}`)
      } catch (error: any) {
        console.log('[Cart API] Database query failed, falling back to mock:', error.message)
        // Fall back to mock on any error
        product = await mockDb.products.findUnique({ where: { id: productId } })
        dbAvailable = false
      }
    }
    
    // If not found in database or database unavailable, try mock
    if (!product) {
      console.log('[Cart API] Trying mock database...')
      try {
        product = await mockDb.products.findUnique({ where: { id: productId } })
        console.log(`[Cart API] Product from mock: ${product ? 'Found' : 'Not found'}`)
      } catch (mockError: any) {
        console.error('[Cart API] Mock database error:', mockError)
      }
    }

    if (!product) {
      console.log(`[Cart API] Product ${productId} not found in database or mock`)
      return NextResponse.json(
        { error: 'Product not found or unavailable' },
        { status: 404 }
      )
    }
    
    // Check if product is active (only if property exists)
    if (product.isActive === false) {
      console.log(`[Cart API] Product ${productId} is not active`)
      return NextResponse.json(
        { error: 'Product is not available' },
        { status: 400 }
      )
    }

    // Check stock (handle both number and undefined)
    const stock = product.stock || 0
    if (stock < quantity) {
      console.log(`[Cart API] Insufficient stock: ${stock} < ${quantity}`)
      return NextResponse.json(
        { error: 'Insufficient stock' },
        { status: 400 }
      )
    }

    // Upsert cart item
    let cartItem = null
    if (dbAvailable) {
      try {
        cartItem = await prisma.cartItem.upsert({
          where: {
            userId_productId: {
              userId: session.user.id,
              productId,
            },
          },
          update: {
            quantity: {
              increment: quantity,
            },
          },
          create: {
            userId: session.user.id,
            productId,
            quantity,
          },
          include: {
            product: true,
          },
        })
        console.log(`[Cart API] Cart item created/updated in database`)
      } catch (error: any) {
        console.log('[Cart API] Database upsert failed, falling back to mock:', error.message)
        // Fall back to mock on any error
        cartItem = await mockDb.cartItems.upsert({
          where: {
            userId_productId: {
              userId: session.user.id,
              productId,
            },
          },
          update: {
            quantity: { increment: quantity },
          },
          create: {
            userId: session.user.id,
            productId,
            quantity,
          },
          include: { product: true },
        })
        dbAvailable = false
      }
    }
    
    // If database unavailable or failed, use mock
    if (!cartItem) {
      console.log('[Cart API] Using mock database for cart item')
      cartItem = await mockDb.cartItems.upsert({
        where: {
          userId_productId: {
            userId: session.user.id,
            productId,
          },
        },
        update: {
          quantity: { increment: quantity },
        },
        create: {
          userId: session.user.id,
          productId,
          quantity,
        },
        include: { product: true },
      })
    }

    console.log(`[Cart API] Successfully added product ${productId} to cart`)
    return NextResponse.json(cartItem)
  } catch (error: any) {
    console.error('[Cart API] Error adding to cart:', error)
    console.error('[Cart API] Error stack:', error.stack)
    
    // Try mock database as last resort
    try {
      const product = await mockDb.products.findUnique({ where: { id: productId } })
      if (product) {
        console.log('[Cart API] Trying mock database as fallback...')
        const cartItem = await mockDb.cartItems.upsert({
          where: {
            userId_productId: {
              userId: session.user.id,
              productId,
            },
          },
          update: {
            quantity: { increment: quantity },
          },
          create: {
            userId: session.user.id,
            productId,
            quantity,
          },
          include: { product: true },
        })
        console.log('[Cart API] Successfully added to cart using mock database')
        return NextResponse.json(cartItem)
      }
    } catch (mockError: any) {
      console.error('[Cart API] Even mock database failed:', mockError)
    }
    
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const productId = searchParams.get('productId')

    if (!productId) {
      return NextResponse.json(
        { error: 'Product ID required' },
        { status: 400 }
      )
    }

    const dbAvailable = await isDatabaseAvailable()
    
    if (dbAvailable) {
      try {
        await prisma.cartItem.delete({
          where: {
            userId_productId: {
              userId: session.user.id,
              productId,
            },
          },
        })
      } catch (error: any) {
        if (error.code === 'P1001' || error.message?.includes('connect')) {
          // Fall back to mock
          await mockDb.cartItems.delete({
            where: {
              userId_productId: {
                userId: session.user.id,
                productId,
              },
            },
          })
        } else {
          throw error
        }
      }
    } else {
      // Use mock database
      await mockDb.cartItems.delete({
        where: {
          userId_productId: {
            userId: session.user.id,
            productId,
          },
        },
      })
    }

    return NextResponse.json({ message: 'Item removed from cart' })
  } catch (error) {
    console.error('Error removing from cart:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}


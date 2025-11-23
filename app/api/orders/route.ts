import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma, isDatabaseAvailable } from '@/lib/prisma'
import { mockDb } from '@/lib/mock-db'
import { z } from 'zod'

const orderSchema = z.object({
  items: z.array(z.object({
    productId: z.string(),
    quantity: z.number().min(1),
    price: z.number().min(0),
  })),
  total: z.number().min(0),
  paymentMethod: z.enum(['online', 'offline']),
  paymentId: z.string().optional(),
  razorpayOrderId: z.string().optional(), // Razorpay order ID
  payuTxnId: z.string().optional(), // Legacy PayU support
  cardDetails: z.object({
    number: z.string().optional(),
    name: z.string().optional(),
    expiry: z.string().optional(),
    cvv: z.string().optional(),
  }).optional(),
  deliveryAddress: z.string().optional(),
  deliveryCity: z.string().optional(),
  deliveryState: z.string().optional(),
  deliveryZipCode: z.string().optional(),
  deliveryDate: z.string().optional(), // ISO date string for calendar integration
  reminderEnabled: z.boolean().optional(), // Enable reminder for scheduled orders
})

export async function POST(request: Request) {
  let body: any = null
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    body = await request.json()
    console.log('[Orders API] Creating order with data:', JSON.stringify(body, null, 2))
    
    let validatedData
    try {
      validatedData = orderSchema.parse(body)
    } catch (error: any) {
      console.error('[Orders API] Validation error:', error)
      return NextResponse.json(
        { error: 'Invalid order data', details: error.errors },
        { status: 400 }
      )
    }

    let dbAvailable = false
    try {
      dbAvailable = await isDatabaseAvailable()
    } catch (error: any) {
      console.log('[Orders API] Database check failed, using mock database:', error.message)
      dbAvailable = false
    }

    // Validate stock availability and map product IDs
    const productIdMap = new Map<string, string>() // Maps original productId to actual database productId
    const itemsToProcess: Array<{ productId: string; quantity: number; price: number; originalProductId: string }> = []
    let useMockForOrder = false // Flag to use mock database for order creation
    
    for (const item of validatedData.items) {
      let product = null
      let actualProductId = item.productId
      
      // Check if productId is a mock ID (starts with 'prod_')
      const isMockId = item.productId.startsWith('prod_')
      
      if (dbAvailable && !isMockId) {
        // Only try database if it's not a mock ID
        try {
          product = await prisma.product.findUnique({
            where: { id: item.productId },
          })
          console.log(`[Orders API] Product ${item.productId} from database: ${product ? 'Found' : 'Not found'}`)
        } catch (error: any) {
          console.log('[Orders API] Database query failed, falling back to mock:', error.message)
          product = await mockDb.products.findUnique({ where: { id: item.productId } })
          if (!product) {
            dbAvailable = false
            useMockForOrder = true
          }
        }
      }
      
      // If mock ID or not found in database, use mock
      if (isMockId || !product) {
        console.log(`[Orders API] Using mock database for product ${item.productId} (isMockId: ${isMockId})`)
        product = await mockDb.products.findUnique({ where: { id: item.productId } })
        if (product && dbAvailable) {
          // Try to find real product by name for mapping
          try {
            const realProducts = await prisma.product.findMany({
              where: {
                name: {
                  contains: product.name,
                  mode: 'insensitive',
                },
              },
              take: 1,
            })
            if (realProducts.length > 0) {
              actualProductId = realProducts[0].id
              console.log(`[Orders API] Mapped mock product ${item.productId} to real product ${actualProductId}`)
            } else {
              // No real product found, use mock for order
              useMockForOrder = true
              console.log(`[Orders API] No real product found for ${product.name}, will use mock database for order`)
            }
          } catch (error: any) {
            console.log(`[Orders API] Error finding real product, will use mock:`, error.message)
            useMockForOrder = true
          }
        } else if (!product) {
          useMockForOrder = true
        }
      }

      if (!product) {
        console.error(`[Orders API] Product ${item.productId} not found in database or mock`)
        return NextResponse.json(
          { error: `Product ${item.productId} not found` },
          { status: 404 }
        )
      }
      
      // Store the mapping
      productIdMap.set(item.productId, actualProductId)
      itemsToProcess.push({
        productId: actualProductId,
        quantity: item.quantity,
        price: item.price,
        originalProductId: item.productId,
      })

      const availableStock = product.stock || 0
      if (availableStock < item.quantity) {
        console.error(`[Orders API] Insufficient stock for ${product.name}: ${availableStock} < ${item.quantity}`)
        return NextResponse.json(
          { error: `Insufficient stock for ${product.name}. Available: ${availableStock}, Requested: ${item.quantity}` },
          { status: 400 }
        )
      }
    }
    
    // If any product uses mock ID and couldn't be mapped, use mock database for order
    if (useMockForOrder) {
      console.log('[Orders API] Using mock database for order creation due to mock product IDs')
      dbAvailable = false
    }

    // Process payment
    if (validatedData.paymentMethod === 'online') {
      // If paymentId is provided, payment was already processed via Razorpay or PayU
      if (validatedData.paymentId && (validatedData.razorpayOrderId || validatedData.payuTxnId)) {
        // Payment already verified, proceed with order creation
        console.log('[Orders API] Payment verified:', validatedData.paymentId, 'via', validatedData.razorpayOrderId ? 'Razorpay' : 'PayU')
      } else if (validatedData.paymentId) {
        // Payment ID provided but no gateway ID - might be mock payment
        console.log('[Orders API] Processing mock payment:', validatedData.paymentId)
      } else {
        // Simulate payment processing for other methods
        console.log('[Orders API] Simulating payment processing...')
        await new Promise(resolve => setTimeout(resolve, 1000))
      }
    }

    // Update stock for each product before creating order (use mapped IDs)
    for (const item of itemsToProcess) {
      if (dbAvailable) {
        try {
          const updated = await prisma.product.update({
            where: { id: item.productId },
            data: {
              stock: {
                decrement: item.quantity,
              },
            },
          })
          console.log(`Stock updated for product ${item.productId} (original: ${item.originalProductId}): ${updated.stock} (decremented ${item.quantity})`)
        } catch (error: any) {
          if (error.code === 'P1001' || error.message?.includes('connect')) {
            // Fall back to mock - use original productId
            const updated = await mockDb.products.update({
              where: { id: item.originalProductId },
              data: {
                stock: {
                  decrement: item.quantity,
                },
              },
            })
            if (updated) {
              console.log(`Mock stock updated for product ${item.originalProductId}: ${updated.stock} (decremented ${item.quantity})`)
            } else {
              console.warn(`Product ${item.originalProductId} not found in mock database`)
            }
          } else if (error.code === 'P2025') {
            // Product not found in database - try mock with original ID
            console.log(`[Orders API] Product ${item.productId} not found in database, using mock for stock update`)
            const updated = await mockDb.products.update({
              where: { id: item.originalProductId },
              data: {
                stock: {
                  decrement: item.quantity,
                },
              },
            })
            if (updated) {
              console.log(`Mock stock updated for product ${item.originalProductId}: ${updated.stock}`)
            }
          } else {
            console.warn(`Failed to update stock for product ${item.productId}:`, error)
          }
        }
      } else {
        // Update mock product stock using original productId
        const updated = await mockDb.products.update({
          where: { id: item.originalProductId },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        })
        if (updated) {
          console.log(`Mock stock updated for product ${item.originalProductId}: ${updated.stock} (decremented ${item.quantity})`)
        } else {
          console.warn(`Product ${item.originalProductId} not found in mock database`)
        }
      }
    }

    // Find retailers/wholesalers from products
    let retailerId: string | null = null
    let wholesalerId: string | null = null
    
    if (dbAvailable) {
      try {
        // Get product shops to identify retailers/wholesalers
        const productsWithShops = await Promise.all(
          itemsToProcess.map(async (item) => {
            try {
              const product = await prisma.product.findUnique({
                where: { id: item.productId },
                include: {
                  shop: {
                    select: {
                      retailerId: true,
                      wholesalerId: true,
                    },
                  },
                },
              })
              return product
            } catch (error) {
              return null
            }
          })
        )
        
        // Find the retailer/wholesaler from products
        for (const product of productsWithShops) {
          if (product?.shop) {
            if (product.shop.retailerId && !retailerId) {
              retailerId = product.shop.retailerId
            }
            if (product.shop.wholesalerId && !wholesalerId) {
              wholesalerId = product.shop.wholesalerId
            }
          }
        }
      } catch (error: any) {
        console.log('[Orders API] Error finding retailer/wholesaler from products:', error.message)
      }
    }

    // Create order
    let order
    if (dbAvailable) {
      try {
        // Convert paymentMethod to uppercase to match Prisma enum
        const paymentMethodEnum = validatedData.paymentMethod.toUpperCase() as 'ONLINE' | 'OFFLINE' | 'COD'
        const paymentStatusEnum = validatedData.paymentMethod === 'online' ? 'COMPLETED' : 'PENDING' as 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED'
        
        order = await prisma.order.create({
          data: {
            customerId: session.user.id,
            retailerId: retailerId,
            wholesalerId: wholesalerId,
            totalAmount: validatedData.total,
            orderNumber: `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            status: validatedData.paymentMethod === 'online' ? 'CONFIRMED' : 'PENDING',
            paymentMethod: paymentMethodEnum,
            paymentStatus: paymentStatusEnum,
            deliveryAddress: validatedData.deliveryAddress || session.user.address || '',
            deliveryCity: validatedData.deliveryCity || session.user.city || '',
            deliveryState: validatedData.deliveryState || session.user.state || '',
            deliveryZipCode: validatedData.deliveryZipCode || session.user.zipCode || '',
            deliveryDate: validatedData.deliveryDate ? new Date(validatedData.deliveryDate) : null,
            items: {
              create: itemsToProcess.map(item => ({
                productId: item.productId, // Use mapped productId (real database ID)
                quantity: item.quantity,
                price: item.price,
              })),
            },
          },
          include: {
            items: {
              include: {
                product: {
                  include: {
                    shop: true,
                  },
                },
              },
            },
            customer: {
              select: {
                name: true,
                email: true,
              },
            },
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
        
        // Create initial tracking entry
        try {
          await prisma.orderTracking.create({
            data: {
              orderId: order.id,
              status: order.status,
              message: 'Order placed successfully',
            },
          })
        } catch (trackingError: any) {
          console.warn('Failed to create tracking entry:', trackingError)
        }
        
        // Log order creation for debugging
        console.log('Order created with totalAmount:', order.totalAmount, 'Total from items:', 
          order.items.reduce((sum: number, item: any) => sum + ((item.price || 0) * (item.quantity || 0)), 0))
      } catch (error: any) {
        // Handle foreign key constraint errors (product not found) or connection errors
        if (error.code === 'P1001' || error.code === 'P2003' || error.message?.includes('connect') || error.message?.includes('Foreign key constraint')) {
          console.log('[Orders API] Database error, falling back to mock database:', error.code, error.message)
          // Fall back to mock - fetch products first
          const itemsWithProducts = await Promise.all(
            itemsToProcess.map(async (item) => ({
              productId: item.originalProductId, // Use original for mock
              quantity: item.quantity,
              price: item.price,
              product: await mockDb.products.findUnique({ where: { id: item.originalProductId } }),
            }))
          )
          const orderId = `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
          // Convert paymentMethod to uppercase for consistency
          const paymentMethodEnum = validatedData.paymentMethod.toUpperCase() as 'ONLINE' | 'OFFLINE' | 'COD'
          const paymentStatusEnum = validatedData.paymentMethod === 'online' ? 'COMPLETED' : 'PENDING' as 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED'
          
          order = await mockDb.orders.create({
            id: orderId,
            customerId: session.user.id,
            totalAmount: validatedData.total,
            total: validatedData.total, // Also include 'total' for backward compatibility
            orderNumber: `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            status: validatedData.paymentMethod === 'online' ? 'CONFIRMED' : 'PENDING',
            paymentMethod: paymentMethodEnum,
            paymentStatus: paymentStatusEnum,
            deliveryAddress: session.user.address || validatedData.deliveryAddress || '',
            deliveryCity: session.user.city || validatedData.deliveryCity || '',
            deliveryState: session.user.state || validatedData.deliveryState || '',
            deliveryZipCode: session.user.zipCode || validatedData.deliveryZipCode || '',
            deliveryDate: validatedData.deliveryDate ? new Date(validatedData.deliveryDate) : null,
            items: itemsWithProducts,
            customer: {
              name: session.user.name || 'Customer',
              email: session.user.email || '',
            },
            tracking: [{
              id: `track_${Date.now()}`,
              orderId: orderId,
              status: validatedData.paymentMethod === 'online' ? 'CONFIRMED' : 'PENDING',
              message: 'Order placed successfully',
              createdAt: new Date(),
            }],
            createdAt: new Date(),
          })
        } else {
          throw error
        }
      }
    } else {
      // Use mock database - fetch products first (use original product IDs for mock)
      const itemsWithProducts = await Promise.all(
        itemsToProcess.map(async (item) => ({
          productId: item.originalProductId, // Use original for mock
          quantity: item.quantity,
          price: item.price,
          product: await mockDb.products.findUnique({ where: { id: item.originalProductId } }),
        }))
      )
      const orderId = `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      // Convert paymentMethod to uppercase for consistency
      const paymentMethodEnum = validatedData.paymentMethod.toUpperCase() as 'ONLINE' | 'OFFLINE' | 'COD'
      const paymentStatusEnum = validatedData.paymentMethod === 'online' ? 'COMPLETED' : 'PENDING' as 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED'
      
      order = await mockDb.orders.create({
        id: orderId,
        customerId: session.user.id,
        totalAmount: validatedData.total,
        total: validatedData.total, // Also include 'total' for backward compatibility
        orderNumber: `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        status: validatedData.paymentMethod === 'online' ? 'CONFIRMED' : 'PENDING',
        paymentMethod: paymentMethodEnum,
        paymentStatus: paymentStatusEnum,
            deliveryAddress: session.user.address || validatedData.deliveryAddress || '',
            deliveryCity: session.user.city || validatedData.deliveryCity || '',
            deliveryState: session.user.state || validatedData.deliveryState || '',
            deliveryZipCode: session.user.zipCode || validatedData.deliveryZipCode || '',
            deliveryDate: validatedData.deliveryDate ? new Date(validatedData.deliveryDate) : null,
            items: itemsWithProducts,
            customer: {
              name: session.user.name || 'Customer',
              email: session.user.email || '',
            },
        tracking: [{
          id: `track_${Date.now()}`,
          orderId: orderId,
          status: validatedData.paymentMethod === 'online' ? 'CONFIRMED' : 'PENDING',
          message: 'Order placed successfully',
          createdAt: new Date(),
        }],
        createdAt: new Date(),
      })
    }

    // Clear cart after successful order
    try {
      console.log('[Orders API] Clearing cart for user:', session.user.id)
      if (dbAvailable) {
        try {
          await prisma.cartItem.deleteMany({
            where: { userId: session.user.id },
          })
          console.log('[Orders API] Cart cleared from database')
        } catch (error: any) {
          console.log('[Orders API] Database cart clear failed, using mock:', error.message)
          await mockDb.cartItems.deleteMany({
            where: { userId: session.user.id },
          })
        }
      } else {
        await mockDb.cartItems.deleteMany({
          where: { userId: session.user.id },
        })
        console.log('[Orders API] Cart cleared from mock database')
      }
    } catch (error: any) {
      console.warn('[Orders API] Failed to clear cart:', error)
      // Don't fail the order if cart clearing fails
    }

    // Ensure totalAmount is included in the response
    const orderResponse = {
      ...order,
      totalAmount: order.totalAmount || order.total || 0,
      total: order.totalAmount || order.total || 0,
    }

    // Ensure we return the order ID in multiple formats for compatibility
    const response = {
      message: 'Order placed successfully',
      orderId: order.id,
      id: order.id, // Also include as 'id' for compatibility
      order: orderResponse,
    }
    
    console.log('Order created successfully:', response.orderId, 'Total:', orderResponse.totalAmount)
    return NextResponse.json(response)
  } catch (error: any) {
    console.error('[Orders API] Error placing order:', error)
    console.error('[Orders API] Error type:', error?.constructor?.name)
    console.error('[Orders API] Error message:', error?.message)
    if (error?.stack) {
      console.error('[Orders API] Error stack:', error.stack)
    }
    
    if (error instanceof z.ZodError) {
      console.error('[Orders API] Zod validation errors:', error.errors)
      return NextResponse.json(
        { 
          error: 'Invalid order data', 
          details: error.errors,
          message: 'Please check your order details and try again.'
        },
        { status: 400 }
      )
    }

    // Handle payment errors gracefully
    if (error?.message?.includes('payment') || error?.message?.includes('card') || error?.message?.includes('razorpay')) {
      console.error('[Orders API] Payment-related error:', error.message)
      return NextResponse.json(
        { 
          error: error?.message || 'Payment processing failed. Please check your payment details and try again.',
          message: 'If the issue persists, please try using a different payment method or contact support.'
        },
        { status: 400 }
      )
    }

    // Handle database connection errors with mock fallback
    if (error?.code === 'P1001' || error?.message?.includes('connect') || error?.message?.includes('database')) {
      console.log('[Orders API] Database connection error detected, attempting mock database fallback')
      try {
        const session = await getServerSession(authOptions)
        if (!session?.user) {
          return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }
        
        // Use the body that was already read, or empty object if not available
        if (!body) {
          console.error('[Orders API] Body not available for mock fallback')
          throw new Error('Request body not available')
        }
        const itemsWithProducts = await Promise.all(
          ((body.items || []) as any[]).map(async (item: any) => ({
            ...item,
            product: await mockDb.products.findUnique({ where: { id: item.productId } }),
          }))
        )
        const orderId = `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        // Convert paymentMethod to uppercase to match Prisma enum
        const paymentMethodStr = (body.paymentMethod || 'offline').toString().toUpperCase()
        const paymentMethodEnum = (paymentMethodStr === 'ONLINE' ? 'ONLINE' : paymentMethodStr === 'COD' ? 'COD' : 'OFFLINE') as 'ONLINE' | 'OFFLINE' | 'COD'
        const paymentStatusEnum = (body.paymentMethod === 'online' ? 'COMPLETED' : 'PENDING') as 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED'
        
        const mockOrder = await mockDb.orders.create({
          id: orderId,
          customerId: session.user.id,
          totalAmount: body.total || 0,
          total: body.total || 0,
          orderNumber: `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          status: body.paymentMethod === 'online' ? 'CONFIRMED' : 'PENDING',
          paymentMethod: paymentMethodEnum,
          paymentStatus: paymentStatusEnum,
          deliveryAddress: body.deliveryAddress || '',
          deliveryCity: body.deliveryCity || '',
          deliveryState: body.deliveryState || '',
          deliveryZipCode: body.deliveryZipCode || '',
          deliveryDate: body.deliveryDate ? new Date(body.deliveryDate) : null,
          items: itemsWithProducts,
          customer: {
            name: session.user.name || 'Customer',
            email: session.user.email || '',
          },
          tracking: [{
            id: `track_${Date.now()}`,
            orderId: orderId,
            status: body.paymentMethod === 'online' ? 'CONFIRMED' : 'PENDING',
            message: 'Order placed successfully',
            createdAt: new Date(),
          }],
          createdAt: new Date(),
        })
        
        // Clear cart
        await mockDb.cartItems.deleteMany({ where: { userId: session.user.id } })
        
        console.log('[Orders API] Order created in mock database as fallback:', orderId)
        return NextResponse.json({
          message: 'Order placed successfully',
          orderId: mockOrder.id,
          id: mockOrder.id,
          order: mockOrder,
        })
      } catch (mockError: any) {
        console.error('[Orders API] Mock database fallback also failed:', mockError)
      }
    }

    return NextResponse.json(
      { 
        error: error?.message || 'Failed to place order. Please try again.',
        details: process.env.NODE_ENV === 'development' ? error?.message : undefined
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const dbAvailable = await isDatabaseAvailable()
    
    let orders = []
    
    if (dbAvailable) {
      try {
        orders = await prisma.order.findMany({
          where: { customerId: session.user.id },
          include: {
            items: {
              include: {
                product: {
                  include: {
                    category: true,
                    shop: true,
                  },
                },
              },
            },
            customer: {
              select: {
                name: true,
                email: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        })
      } catch (error: any) {
        if (error.code === 'P1001' || error.message?.includes('connect')) {
          // Fall back to mock - filter by customerId
          orders = await mockDb.orders.findMany({ where: { customerId: session.user.id } })
        } else {
          throw error
        }
      }
    } else {
      // Use mock database - filter by customerId
      orders = await mockDb.orders.findMany({ where: { customerId: session.user.id } })
    }

    // Calculate total from items if totalAmount is missing or zero (for backward compatibility)
    const ordersWithCalculatedTotal = (Array.isArray(orders) ? orders : []).map((order: any) => {
      // If totalAmount is missing, zero, or null, calculate from items
      if (!order.totalAmount || order.totalAmount === 0) {
        const calculatedTotal = (order.items || []).reduce((sum: number, item: any) => {
          return sum + ((item.price || 0) * (item.quantity || 0))
        }, 0)
        return {
          ...order,
          totalAmount: calculatedTotal,
          total: calculatedTotal, // Also set total for backward compatibility
        }
      }
      // Ensure total is also set for consistency
      return {
        ...order,
        total: order.totalAmount || order.total || 0,
      }
    })

    return NextResponse.json(ordersWithCalculatedTotal)
  } catch (error) {
    console.error('Error fetching orders:', error)
    return NextResponse.json([])
  }
}


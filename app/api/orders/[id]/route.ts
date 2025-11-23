import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma, isDatabaseAvailable } from '@/lib/prisma'
import { mockDb } from '@/lib/mock-db'
import { sendDeliveryConfirmation, sendOrderStatusUpdate } from '@/lib/notifications'

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const dbAvailable = await isDatabaseAvailable()
    
    let order = null
    
    if (dbAvailable) {
      try {
        order = await prisma.order.findUnique({
          where: { id: params.id },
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
                phone: true,
              },
            },
            tracking: {
              orderBy: {
                createdAt: 'asc',
              },
            },
          },
        })

        // Check if order belongs to the user
        if (order && order.customerId !== session.user.id) {
          return NextResponse.json(
            { error: 'Order not found' },
            { status: 404 }
          )
        }
      } catch (error: any) {
        if (error.code === 'P1001' || error.message?.includes('connect')) {
          // Fall back to mock
          order = await mockDb.orders.findUnique({ where: { id: params.id } })
        } else {
          throw error
        }
      }
    } else {
      // Use mock database
      order = await mockDb.orders.findUnique({ where: { id: params.id } })
    }

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      )
    }

    // Calculate total from items if totalAmount is missing or zero (for backward compatibility)
    if (!order.totalAmount || order.totalAmount === 0) {
      const calculatedTotal = (order.items || []).reduce((sum: number, item: any) => {
        return sum + ((item.price || 0) * (item.quantity || 0))
      }, 0)
      order = {
        ...order,
        totalAmount: calculatedTotal,
        total: calculatedTotal, // Also set total for backward compatibility
      }
    } else {
      // Ensure total is also set for consistency
      order = {
        ...order,
        total: order.totalAmount || order.total || 0,
      }
    }

    return NextResponse.json(order)
  } catch (error) {
    console.error('Error fetching order:', error)
    return NextResponse.json(
      { error: 'Failed to fetch order' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { status, message } = body

    if (!status) {
      return NextResponse.json(
        { error: 'Status is required' },
        { status: 400 }
      )
    }

    const validStatuses = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status' },
        { status: 400 }
      )
    }

    const dbAvailable = await isDatabaseAvailable()
    
    let order = null
    
    if (dbAvailable) {
      try {
        // Check if user is retailer/wholesaler or customer
        order = await prisma.order.findUnique({
          where: { id: params.id },
          include: {
            customer: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
              },
            },
          },
        })

        if (!order) {
          return NextResponse.json(
            { error: 'Order not found' },
            { status: 404 }
          )
        }

        // Check authorization (retailer/wholesaler can update, customer can only cancel)
        const isRetailer = order.retailerId === session.user.id
        const isWholesaler = order.wholesalerId === session.user.id
        const isCustomer = order.customerId === session.user.id

        if (!isRetailer && !isWholesaler && !(isCustomer && status === 'CANCELLED')) {
          return NextResponse.json(
            { error: 'Unauthorized' },
            { status: 403 }
          )
        }

        // Update order status
        order = await prisma.order.update({
          where: { id: params.id },
          data: {
            status,
            ...(status === 'DELIVERED' && { deliveryDate: new Date() }),
          },
          include: {
            customer: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
              },
            },
            items: {
              include: {
                product: true,
              },
            },
          },
        })

        // Create tracking entry
        await prisma.orderTracking.create({
          data: {
            orderId: order.id,
            status,
            message: message || `${status} status updated`,
          },
        })

        // Send notifications
        if (status === 'DELIVERED') {
          await sendDeliveryConfirmation(order, order.customer)
        } else {
          await sendOrderStatusUpdate(order, order.customer, status, message)
        }
      } catch (error: any) {
        if (error.code === 'P1001' || error.message?.includes('connect')) {
          // Fall back to mock
          order = await mockDb.orders.findUnique({ where: { id: params.id } })
          
          if (!order) {
            return NextResponse.json(
              { error: 'Order not found' },
              { status: 404 }
            )
          }

          // Update in mock
          order = await mockDb.orders.update({
            where: { id: params.id },
            data: {
              status,
              ...(status === 'DELIVERED' && { deliveryDate: new Date() }),
            },
          })

          // Add tracking
          if (!order.tracking) order.tracking = []
          order.tracking.push({
            id: `track_${Date.now()}`,
            orderId: order.id,
            status,
            message: message || `${status} status updated`,
            createdAt: new Date(),
          })

          await mockDb.orders.update({
            where: { id: params.id },
            data: {
              tracking: order.tracking,
            },
          })

          // Send notifications (mock customer data)
          const customer = {
            name: order.customer?.name || 'Customer',
            email: order.customer?.email || '',
            phone: order.customer?.phone || '',
          }

          if (status === 'DELIVERED') {
            await sendDeliveryConfirmation(order, customer)
          } else {
            await sendOrderStatusUpdate(order, customer, status, message)
          }
        } else {
          throw error
        }
      }
    } else {
      // Use mock database
      order = await mockDb.orders.findUnique({ where: { id: params.id } })
      
      if (!order) {
        return NextResponse.json(
          { error: 'Order not found' },
          { status: 404 }
        )
      }

      // Update in mock
      order = await mockDb.orders.update({
        where: { id: params.id },
        data: {
          status,
          ...(status === 'DELIVERED' && { deliveryDate: new Date() }),
        },
      })

      // Add tracking
      if (!order.tracking) order.tracking = []
      order.tracking.push({
        id: `track_${Date.now()}`,
        orderId: order.id,
        status,
        message: message || `${status} status updated`,
        createdAt: new Date(),
      })

      await mockDb.orders.update({
        where: { id: params.id },
        data: {
          tracking: order.tracking,
        },
      })

      // Send notifications
      const customer = {
        name: order.customer?.name || 'Customer',
        email: order.customer?.email || '',
        phone: order.customer?.phone || '',
      }

      if (status === 'DELIVERED') {
        await sendDeliveryConfirmation(order, customer)
      } else {
        await sendOrderStatusUpdate(order, customer, status, message)
      }
    }

    return NextResponse.json({
      message: 'Order status updated successfully',
      order,
    })
  } catch (error: any) {
    console.error('Error updating order status:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to update order status' },
      { status: 500 }
    )
  }
}

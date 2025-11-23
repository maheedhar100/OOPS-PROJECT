import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma, isDatabaseAvailable } from '@/lib/prisma'
import { mockDb } from '@/lib/mock-db'

export async function POST(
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
        })

        if (!order) {
          return NextResponse.json(
            { error: 'Order not found' },
            { status: 404 }
          )
        }

        // Check if order belongs to the user
        if (order.customerId !== session.user.id) {
          return NextResponse.json(
            { error: 'Unauthorized' },
            { status: 403 }
          )
        }

        // Check if order can be cancelled (not delivered or already cancelled)
        if (order.status === 'DELIVERED' || order.status === 'CANCELLED') {
          return NextResponse.json(
            { error: `Order cannot be cancelled. Current status: ${order.status}` },
            { status: 400 }
          )
        }

        // Update order status
        order = await prisma.order.update({
          where: { id: params.id },
          data: {
            status: 'CANCELLED',
          },
        })

        // Create tracking entry
        await prisma.orderTracking.create({
          data: {
            orderId: order.id,
            status: 'CANCELLED',
            message: 'Order cancelled by customer',
          },
        })

        // Restore stock
        const orderItems = await prisma.orderItem.findMany({
          where: { orderId: order.id },
        })

        for (const item of orderItems) {
          await prisma.product.update({
            where: { id: item.productId },
            data: {
              stock: {
                increment: item.quantity,
              },
            },
          })
        }
      } catch (error: any) {
        if (error.code === 'P1001' || error.message?.includes('connect')) {
          // Fall back to mock
          order = await mockDb.orders.findUnique({ where: { id: params.id } })
          
          if (!order || order.customerId !== session.user.id) {
            return NextResponse.json(
              { error: 'Order not found' },
              { status: 404 }
            )
          }

          if (order.status === 'DELIVERED' || order.status === 'CANCELLED') {
            return NextResponse.json(
              { error: `Order cannot be cancelled. Current status: ${order.status}` },
              { status: 400 }
            )
          }

          // Update in mock
          order = await mockDb.orders.update({
            where: { id: params.id },
            data: {
              status: 'CANCELLED',
            },
          })

          if (!order) {
            return NextResponse.json(
              { error: 'Order not found' },
              { status: 404 }
            )
          }

          // Add tracking
          if (!order.tracking) order.tracking = []
          order.tracking.push({
            id: `track_${Date.now()}`,
            orderId: order.id,
            status: 'CANCELLED',
            message: 'Order cancelled by customer',
            createdAt: new Date(),
          })
          
          // Update tracking in mock
          await mockDb.orders.update({
            where: { id: params.id },
            data: {
              tracking: order.tracking,
            },
          })

          // Restore stock in mock
          if (order.items) {
            for (const item of order.items) {
              await mockDb.products.update({
                where: { id: item.productId },
                data: {
                  stock: {
                    increment: item.quantity || 0,
                  },
                },
              })
            }
          }
        } else {
          throw error
        }
      }
    } else {
      // Use mock database
      order = await mockDb.orders.findUnique({ where: { id: params.id } })
      
      if (!order || order.customerId !== session.user.id) {
        return NextResponse.json(
          { error: 'Order not found' },
          { status: 404 }
        )
      }

      if (order.status === 'DELIVERED' || order.status === 'CANCELLED') {
        return NextResponse.json(
          { error: `Order cannot be cancelled. Current status: ${order.status}` },
          { status: 400 }
        )
      }

      // Update in mock
      order = await mockDb.orders.update({
        where: { id: params.id },
        data: {
          status: 'CANCELLED',
        },
      })

      if (!order) {
        return NextResponse.json(
          { error: 'Order not found' },
          { status: 404 }
        )
      }

      // Add tracking
      if (!order.tracking) order.tracking = []
      order.tracking.push({
        id: `track_${Date.now()}`,
        orderId: order.id,
        status: 'CANCELLED',
        message: 'Order cancelled by customer',
        createdAt: new Date(),
      })
      
      // Update tracking in mock
      await mockDb.orders.update({
        where: { id: params.id },
        data: {
          tracking: order.tracking,
        },
      })

      // Restore stock in mock
      if (order.items) {
        for (const item of order.items) {
          await mockDb.products.update({
            where: { id: item.productId },
            data: {
              stock: {
                increment: item.quantity || 0,
              },
            },
          })
        }
      }
    }

    return NextResponse.json({
      message: 'Order cancelled successfully',
      order,
    })
  } catch (error: any) {
    console.error('Error cancelling order:', error)
    return NextResponse.json(
      { error: 'Failed to cancel order' },
      { status: 500 }
    )
  }
}


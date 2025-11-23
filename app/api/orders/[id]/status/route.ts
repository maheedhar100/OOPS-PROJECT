import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma, isDatabaseAvailable } from '@/lib/prisma'
import { mockDb } from '@/lib/mock-db'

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

    // Only retailers and wholesalers can update order status
    if (session.user.role !== 'RETAILER' && session.user.role !== 'WHOLESALER') {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      )
    }

    const { status } = await request.json()

    const validStatuses = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status' },
        { status: 400 }
      )
    }

    const dbAvailable = await isDatabaseAvailable()

    if (dbAvailable) {
      try {
        const order = await prisma.order.update({
          where: { id: params.id },
          data: { 
            status,
            updatedAt: new Date(),
          },
          include: {
            tracking: true,
          },
        })

        // Add tracking entry
        await prisma.orderTracking.create({
          data: {
            orderId: order.id,
            status,
            notes: `Order status updated to ${status}`,
          },
        })

        return NextResponse.json(order)
      } catch (error: any) {
        if (error.code === 'P1001' || error.message?.includes('connect')) {
          // Fall back to mock
          const order = await mockDb.orders.findUnique({ where: { id: params.id } })
          if (!order) {
            return NextResponse.json(
              { error: 'Order not found' },
              { status: 404 }
            )
          }

          const updatedOrder = await mockDb.orders.update({
            where: { id: params.id },
            data: { 
              status,
              updatedAt: new Date(),
            },
          })

          // Add tracking entry
          if (updatedOrder.tracking) {
            updatedOrder.tracking.push({
              id: `track_${Date.now()}`,
              status,
              notes: `Order status updated to ${status}`,
              createdAt: new Date(),
            })
          }

          return NextResponse.json(updatedOrder)
        } else {
          throw error
        }
      }
    } else {
      // Use mock database
      const order = await mockDb.orders.findUnique({ where: { id: params.id } })
      if (!order) {
        return NextResponse.json(
          { error: 'Order not found' },
          { status: 404 }
        )
      }

      const updatedOrder = await mockDb.orders.update({
        where: { id: params.id },
        data: { 
          status,
          updatedAt: new Date(),
        },
      })

      // Add tracking entry
      if (updatedOrder.tracking) {
        updatedOrder.tracking.push({
          id: `track_${Date.now()}`,
          status,
          notes: `Order status updated to ${status}`,
          createdAt: new Date(),
        })
      }

      return NextResponse.json(updatedOrder)
    }
  } catch (error) {
    console.error('Error updating order status:', error)
    return NextResponse.json(
      { error: 'Failed to update order status' },
      { status: 500 }
    )
  }
}


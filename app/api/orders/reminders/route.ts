import { NextResponse } from 'next/server'
import { prisma, isDatabaseAvailable } from '@/lib/prisma'
import { sendOrderStatusUpdate } from '@/lib/notifications'

// This endpoint should be called by a cron job or scheduled task
// to send reminders for orders scheduled for delivery tomorrow
export async function POST(request: Request) {
  try {
    // Verify this is an internal/admin request (in production, add proper auth)
    const authHeader = request.headers.get('authorization')
    if (authHeader !== `Bearer ${process.env.CRON_SECRET || 'internal-secret'}`) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const dbAvailable = await isDatabaseAvailable()
    
    if (!dbAvailable) {
      return NextResponse.json({
        message: 'Database not available',
        remindersSent: 0,
      })
    }

    // Get tomorrow's date
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    tomorrow.setHours(0, 0, 0, 0)
    
    const dayAfter = new Date(tomorrow)
    dayAfter.setDate(dayAfter.getDate() + 1)

    // Find orders scheduled for delivery tomorrow with reminders enabled
    const orders = await prisma.order.findMany({
      where: {
        deliveryDate: {
          gte: tomorrow,
          lt: dayAfter,
        },
        status: {
          in: ['PENDING', 'CONFIRMED', 'PROCESSING'],
        },
      },
      include: {
        customer: {
          select: {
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

    let remindersSent = 0

    for (const order of orders) {
      try {
        // Send reminder notification
        const sent = await sendOrderStatusUpdate(
          order,
          order.customer,
          order.status,
          `Your order ${order.orderNumber} is scheduled for delivery tomorrow (${order.deliveryDate?.toLocaleDateString('en-IN', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}). Please ensure someone is available to receive the order.`
        )

        if (sent) {
          remindersSent++
          console.log(`Reminder sent for order ${order.orderNumber}`)
        }
      } catch (error) {
        console.error(`Failed to send reminder for order ${order.orderNumber}:`, error)
      }
    }

    return NextResponse.json({
      message: 'Reminders processed',
      remindersSent,
      totalOrders: orders.length,
    })
  } catch (error: any) {
    console.error('Error processing reminders:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// GET endpoint to manually trigger reminders (for testing)
export async function GET() {
  try {
    const dbAvailable = await isDatabaseAvailable()
    
    if (!dbAvailable) {
      return NextResponse.json({
        message: 'Database not available',
        remindersSent: 0,
      })
    }

    // Get tomorrow's date
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    tomorrow.setHours(0, 0, 0, 0)
    
    const dayAfter = new Date(tomorrow)
    dayAfter.setDate(dayAfter.getDate() + 1)

    const orders = await prisma.order.findMany({
      where: {
        deliveryDate: {
          gte: tomorrow,
          lt: dayAfter,
        },
        status: {
          in: ['PENDING', 'CONFIRMED', 'PROCESSING'],
        },
      },
      include: {
        customer: {
          select: {
            name: true,
            email: true,
            phone: true,
          },
        },
      },
      take: 10, // Limit for testing
    })

    return NextResponse.json({
      message: 'Orders scheduled for delivery tomorrow',
      count: orders.length,
      orders: orders.map(o => ({
        orderNumber: o.orderNumber,
        deliveryDate: o.deliveryDate,
        customer: o.customer.name,
      })),
    })
  } catch (error: any) {
    console.error('Error fetching scheduled orders:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}


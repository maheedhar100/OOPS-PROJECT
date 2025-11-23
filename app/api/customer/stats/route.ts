import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma, isDatabaseAvailable } from '@/lib/prisma'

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
    
    if (!dbAvailable) {
      // Return default stats when database is not available
      return NextResponse.json({
        totalOrders: 0,
        pendingOrders: 0,
        cartItems: 0,
        localProducts: 0,
      })
    }

    try {
      const [totalOrders, pendingOrders, cartItems, localProducts] = await Promise.all([
        prisma.order.count({
          where: { customerId: session.user.id },
        }),
        prisma.order.count({
          where: {
            customerId: session.user.id,
            status: { in: ['PENDING', 'CONFIRMED', 'PROCESSING'] },
          },
        }),
        prisma.cartItem.count({
          where: { userId: session.user.id },
        }),
        prisma.product.count({
          where: { isLocal: true, isActive: true },
        }),
      ])

      return NextResponse.json({
        totalOrders,
        pendingOrders,
        cartItems,
        localProducts,
      })
    } catch (error: any) {
      if (error.code === 'P1001' || error.message?.includes('connect')) {
        // Return default stats on database connection error
        return NextResponse.json({
          totalOrders: 0,
          pendingOrders: 0,
          cartItems: 0,
          localProducts: 0,
        })
      }
      throw error
    }
  } catch (error) {
    console.error('Error fetching customer stats:', error)
    // Return default stats on any error
    return NextResponse.json({
      totalOrders: 0,
      pendingOrders: 0,
      cartItems: 0,
      localProducts: 0,
    })
  }
}


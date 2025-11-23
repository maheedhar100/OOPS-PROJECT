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
    
    let orders = []
    
    if (dbAvailable) {
      try {
        // Get orders where products belong to retailer's shop
        const shop = await prisma.shop.findUnique({
          where: { retailerId: session.user.id },
          include: { products: { select: { id: true } } },
        })

        if (!shop) {
          return NextResponse.json([])
        }

        const productIds = shop.products.map(p => p.id)
        
        orders = await prisma.order.findMany({
          where: {
            items: {
              some: {
                productId: { in: productIds },
              },
            },
          },
          include: {
            customer: {
              select: {
                name: true,
                email: true,
              },
            },
            items: {
              include: {
                product: {
                  include: {
                    shop: true,
                  },
                },
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        })
      } catch (error: any) {
        if (error.code === 'P1001' || error.message?.includes('connect')) {
          // Fall back to mock - filter orders by retailer's products
          const allOrders = await mockDb.orders.findMany()
          // For mock, return orders that might belong to retailer
          orders = allOrders.filter((o: any) => 
            o.items?.some((item: any) => 
              item.product?.shop?.retailerId === session.user.id
            )
          )
        } else {
          throw error
        }
      }
    } else {
      // Use mock database
      const allOrders = await mockDb.orders.findMany()
      orders = allOrders.filter((o: any) => 
        o.items?.some((item: any) => 
          item.product?.shop?.retailerId === session.user.id
        )
      )
    }

    return NextResponse.json(Array.isArray(orders) ? orders : [])
  } catch (error) {
    console.error('Error fetching retailer orders:', error)
    return NextResponse.json([])
  }
}


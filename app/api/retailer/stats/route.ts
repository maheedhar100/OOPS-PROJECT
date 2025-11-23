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
    
    let stats = {
      totalProducts: 0,
      totalOrders: 0,
      pendingOrders: 0,
      totalRevenue: 0,
    }
    
    if (dbAvailable) {
      try {
        const [shop, allOrders] = await Promise.all([
          prisma.shop.findUnique({
            where: { retailerId: session.user.id },
            include: {
              products: true,
            },
          }),
          prisma.order.findMany({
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
            },
          }),
        ])

        if (shop) {
          const productIds = shop.products.map(p => p.id)
          const orders = allOrders.filter(o =>
            o.items.some(item => productIds.includes(item.productId))
          )

          stats.totalProducts = shop.products.length
          stats.totalOrders = orders.length
          stats.pendingOrders = orders.filter(
            o => ['PENDING', 'CONFIRMED', 'PROCESSING'].includes(o.status)
          ).length
          stats.totalRevenue = orders
            .filter(o => o.status === 'DELIVERED')
            .reduce((sum, o) => sum + (o.total || 0), 0)
        }
      } catch (error: any) {
        if (error.code === 'P1001' || error.message?.includes('connect')) {
          // Use mock
          const products = await mockDb.products.findMany()
          const retailerProducts = products.filter((p: any) => 
            p.shop?.retailerId === session.user.id
          )
          const orders = await mockDb.orders.findMany()
          const retailerOrders = orders.filter((o: any) =>
            o.items?.some((item: any) =>
              retailerProducts.some((p: any) => p.id === item.productId)
            )
          )

          stats.totalProducts = retailerProducts.length
          stats.totalOrders = retailerOrders.length
          stats.pendingOrders = retailerOrders.filter(
            (o: any) => ['PENDING', 'CONFIRMED', 'PROCESSING'].includes(o.status)
          ).length
          stats.totalRevenue = retailerOrders
            .filter((o: any) => o.status === 'DELIVERED')
            .reduce((sum: number, o: any) => sum + (o.total || 0), 0)
        } else {
          throw error
        }
      }
    } else {
      // Use mock database
      const products = await mockDb.products.findMany()
      const retailerProducts = products.filter((p: any) => 
        p.shop?.retailerId === session.user.id
      )
      const orders = await mockDb.orders.findMany()
      const retailerOrders = orders.filter((o: any) =>
        o.items?.some((item: any) =>
          retailerProducts.some((p: any) => p.id === item.productId)
        )
      )

      stats.totalProducts = retailerProducts.length
      stats.totalOrders = retailerOrders.length
      stats.pendingOrders = retailerOrders.filter(
        (o: any) => ['PENDING', 'CONFIRMED', 'PROCESSING'].includes(o.status)
      ).length
      stats.totalRevenue = retailerOrders
        .filter((o: any) => o.status === 'DELIVERED')
        .reduce((sum: number, o: any) => sum + (o.total || 0), 0)
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error('Error fetching retailer stats:', error)
    return NextResponse.json({
      totalProducts: 0,
      totalOrders: 0,
      pendingOrders: 0,
      totalRevenue: 0,
    })
  }
}


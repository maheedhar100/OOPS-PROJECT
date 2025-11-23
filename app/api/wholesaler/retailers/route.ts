import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma, isDatabaseAvailable } from '@/lib/prisma'
import { mockDb } from '@/lib/mock-db'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || session.user.role !== 'WHOLESALER') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const dbAvailable = await isDatabaseAvailable()
    
    let retailers = []
    
    if (dbAvailable) {
      try {
        // Get all retailers (users with RETAILER role)
        const retailerUsers = await prisma.user.findMany({
          where: {
            role: 'RETAILER',
          },
          include: {
            retailerShop: true,
            customerOrders: {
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
            },
          },
        })

        // Get wholesaler's shop to filter orders
        const wholesalerShop = await prisma.shop.findUnique({
          where: { wholesalerId: session.user.id },
          include: { products: { select: { id: true } } },
        })

        const productIds = wholesalerShop?.products.map(p => p.id) || []

        // Process each retailer
        retailers = retailerUsers.map((retailer: any) => {
          // Filter orders that contain products from this wholesaler
          const relevantOrders = retailer.customerOrders.filter((order: any) => {
            return order.items.some((item: any) => 
              productIds.includes(item.productId) ||
              item.product?.shop?.wholesalerId === session.user.id
            )
          })

          const totalRevenue = relevantOrders
            .filter((o: any) => o.status === 'DELIVERED')
            .reduce((sum: number, o: any) => sum + (o.totalAmount || 0), 0)

          return {
            id: retailer.id,
            name: retailer.name,
            email: retailer.email,
            phone: retailer.phone,
            shop: retailer.retailerShop,
            totalOrders: relevantOrders.length,
            totalRevenue,
            isActive: relevantOrders.some((o: any) => 
              ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED'].includes(o.status)
            ) || retailer.retailerShop !== null,
          }
        })
      } catch (error: any) {
        if (error.code === 'P1001' || error.message?.includes('connect')) {
          // Fall back to mock
          const orders = await mockDb.orders.findMany()
          const retailerMap = new Map()
          
          orders.forEach((order: any) => {
            const retailerId = order.customerId
            if (!retailerMap.has(retailerId)) {
              const retailerOrders = orders.filter((o: any) => o.customerId === retailerId)
              const totalRevenue = retailerOrders
                .filter((o: any) => o.status === 'DELIVERED')
                .reduce((sum: number, o: any) => sum + (o.totalAmount || o.total || 0), 0)

              retailerMap.set(retailerId, {
                id: order.customer?.id || retailerId,
                name: order.customer?.name || 'Retailer',
                email: order.customer?.email || '',
                phone: order.customer?.phone || '',
                shop: order.customer?.retailerShop || null,
                totalOrders: retailerOrders.length,
                totalRevenue,
                isActive: retailerOrders.some((o: any) => 
                  ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED'].includes(o.status)
                ),
              })
            }
          })
          
          retailers = Array.from(retailerMap.values())
        } else {
          throw error
        }
      }
    } else {
      // Use mock database
      const orders = await mockDb.orders.findMany()
      const retailerMap = new Map()
      
      orders.forEach((order: any) => {
        const retailerId = order.customerId
        if (!retailerMap.has(retailerId)) {
          const retailerOrders = orders.filter((o: any) => o.customerId === retailerId)
          const totalRevenue = retailerOrders
            .filter((o: any) => o.status === 'DELIVERED')
            .reduce((sum: number, o: any) => sum + (o.totalAmount || o.total || 0), 0)

          retailerMap.set(retailerId, {
            id: order.customer?.id || retailerId,
            name: order.customer?.name || 'Retailer',
            email: order.customer?.email || '',
            phone: order.customer?.phone || '',
            shop: order.customer?.retailerShop || null,
            totalOrders: retailerOrders.length,
            totalRevenue,
            isActive: retailerOrders.some((o: any) => 
              ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED'].includes(o.status)
            ),
          })
        }
      })
      
      retailers = Array.from(retailerMap.values())
    }

    return NextResponse.json(Array.isArray(retailers) ? retailers : [])
  } catch (error) {
    console.error('Error fetching retailers:', error)
    return NextResponse.json([])
  }
}


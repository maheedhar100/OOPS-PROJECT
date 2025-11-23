import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma, isDatabaseAvailable } from '@/lib/prisma'
import { mockDb } from '@/lib/mock-db'

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || session.user.role !== 'WHOLESALER') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const range = searchParams.get('range') || 'month'

    // Calculate date range
    const now = new Date()
    const startDate = new Date()
    switch (range) {
      case 'week':
        startDate.setDate(now.getDate() - 7)
        break
      case 'month':
        startDate.setMonth(now.getMonth() - 1)
        break
      case 'year':
        startDate.setFullYear(now.getFullYear() - 1)
        break
      default:
        startDate.setMonth(now.getMonth() - 1)
    }

    const dbAvailable = await isDatabaseAvailable()
    
    let reportData = {
      totalRevenue: 0,
      totalOrders: 0,
      totalProducts: 0,
      averageOrderValue: 0,
      topProducts: [],
      salesByCategory: [],
      revenueGrowth: 0,
      orderGrowth: 0,
    }
    
    if (dbAvailable) {
      try {
        const shop = await prisma.shop.findUnique({
          where: { wholesalerId: session.user.id },
          include: { products: { select: { id: true } } },
        })

        if (!shop) {
          return NextResponse.json(reportData)
        }

        const productIds = shop.products.map(p => p.id)

        // Get orders in date range
        const orders = await prisma.order.findMany({
          where: {
            items: {
              some: {
                productId: { in: productIds },
              },
            },
            createdAt: {
              gte: startDate,
            },
          },
          include: {
            items: {
              include: {
                product: {
                  include: {
                    category: true,
                  },
                },
              },
            },
          },
        })

        // Get previous period orders for growth calculation
        const previousStartDate = new Date(startDate)
        previousStartDate.setTime(startDate.getTime() - (now.getTime() - startDate.getTime()))
        
        const previousOrders = await prisma.order.findMany({
          where: {
            items: {
              some: {
                productId: { in: productIds },
              },
            },
            createdAt: {
              gte: previousStartDate,
              lt: startDate,
            },
          },
        })

        // Calculate metrics
        const deliveredOrders = orders.filter((o: any) => o.status === 'DELIVERED')
        const totalRevenue = deliveredOrders.reduce((sum: number, o: any) => 
          sum + (o.totalAmount || o.total || 0), 0
        )
        const totalOrders = orders.length
        const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0

        // Previous period metrics
        const previousRevenue = previousOrders
          .filter((o: any) => o.status === 'DELIVERED')
          .reduce((sum: number, o: any) => sum + (o.totalAmount || o.total || 0), 0)
        const previousOrderCount = previousOrders.length

        // Calculate growth
        const revenueGrowth = previousRevenue > 0 
          ? ((totalRevenue - previousRevenue) / previousRevenue) * 100 
          : 0
        const orderGrowth = previousOrderCount > 0
          ? ((totalOrders - previousOrderCount) / previousOrderCount) * 100
          : 0

        // Top products
        const productSales = new Map()
        deliveredOrders.forEach((order: any) => {
          order.items.forEach((item: any) => {
            if (productIds.includes(item.productId)) {
              const productId = item.productId
              if (!productSales.has(productId)) {
                productSales.set(productId, {
                  id: productId,
                  name: item.product?.name || 'Product',
                  quantity: 0,
                  revenue: 0,
                })
              }
              const product = productSales.get(productId)
              product.quantity += item.quantity || 0
              product.revenue += (item.price || 0) * (item.quantity || 0)
            }
          })
        })

        const topProducts = Array.from(productSales.values())
          .sort((a, b) => b.revenue - a.revenue)
          .slice(0, 10)

        // Sales by category
        const categorySales = new Map()
        deliveredOrders.forEach((order: any) => {
          order.items.forEach((item: any) => {
            if (productIds.includes(item.productId)) {
              const categoryId = item.product?.categoryId
              const categoryName = item.product?.category?.name || 'Uncategorized'
              if (!categorySales.has(categoryId)) {
                categorySales.set(categoryId, {
                  id: categoryId,
                  name: categoryName,
                  revenue: 0,
                })
              }
              const category = categorySales.get(categoryId)
              category.revenue += (item.price || 0) * (item.quantity || 0)
            }
          })
        })

        const salesByCategory = Array.from(categorySales.values())
          .sort((a, b) => b.revenue - a.revenue)

        reportData = {
          totalRevenue,
          totalOrders,
          totalProducts: shop.products.length,
          averageOrderValue,
          topProducts,
          salesByCategory,
          revenueGrowth: Math.round(revenueGrowth * 10) / 10,
          orderGrowth: Math.round(orderGrowth * 10) / 10,
        }
      } catch (error: any) {
        if (error.code === 'P1001' || error.message?.includes('connect')) {
          // Fall back to mock
          const orders = await mockDb.orders.findMany()
          const filteredOrders = orders.filter((o: any) => {
            const orderDate = new Date(o.createdAt || Date.now())
            return orderDate >= startDate
          })

          const deliveredOrders = filteredOrders.filter((o: any) => o.status === 'DELIVERED')
          const totalRevenue = deliveredOrders.reduce((sum: number, o: any) => 
            sum + (o.totalAmount || o.total || 0), 0
          )
          const totalOrders = filteredOrders.length
          const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0

          reportData = {
            totalRevenue,
            totalOrders,
            totalProducts: 0,
            averageOrderValue,
            topProducts: [],
            salesByCategory: [],
            revenueGrowth: 0,
            orderGrowth: 0,
          }
        } else {
          throw error
        }
      }
    } else {
      // Use mock database
      const orders = await mockDb.orders.findMany()
      const filteredOrders = orders.filter((o: any) => {
        const orderDate = new Date(o.createdAt || Date.now())
        return orderDate >= startDate
      })

      const deliveredOrders = filteredOrders.filter((o: any) => o.status === 'DELIVERED')
      const totalRevenue = deliveredOrders.reduce((sum: number, o: any) => 
        sum + (o.totalAmount || o.total || 0), 0
      )
      const totalOrders = filteredOrders.length
      const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0

      reportData = {
        totalRevenue,
        totalOrders,
        totalProducts: 0,
        averageOrderValue,
        topProducts: [],
        salesByCategory: [],
        revenueGrowth: 0,
        orderGrowth: 0,
      }
    }

    return NextResponse.json(reportData)
  } catch (error) {
    console.error('Error fetching reports:', error)
    return NextResponse.json({
      totalRevenue: 0,
      totalOrders: 0,
      totalProducts: 0,
      averageOrderValue: 0,
      topProducts: [],
      salesByCategory: [],
      revenueGrowth: 0,
      orderGrowth: 0,
    })
  }
}


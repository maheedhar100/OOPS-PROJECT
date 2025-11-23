import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma, isDatabaseAvailable } from '@/lib/prisma'
import { mockDb } from '@/lib/mock-db'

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
    
    // Get user's order history to recommend products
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
                  },
                },
              },
            },
          },
        })
      } catch (error: any) {
        if (error.code === 'P1001' || error.message?.includes('connect')) {
          orders = await mockDb.orders.findMany()
          orders = orders.filter((o: any) => o.customerId === session.user.id)
        }
      }
    } else {
      orders = await mockDb.orders.findMany()
      orders = orders.filter((o: any) => o.customerId === session.user.id)
    }

    // Get all products
    const allProducts = await mockDb.products.findMany()

    // Get categories user has purchased from
    const purchasedCategories = new Set<string>()
    orders.forEach((order: any) => {
      order.items?.forEach((item: any) => {
        if (item.product?.categoryId) {
          purchasedCategories.add(item.product.categoryId)
        }
      })
    })

    // Recommend products from same categories
    const recommendations = allProducts
      .filter((product: any) => {
        // Don't recommend products user already purchased
        const alreadyPurchased = orders.some((order: any) =>
          order.items?.some((item: any) => item.productId === product.id)
        )
        if (alreadyPurchased) return false

        // Recommend from purchased categories or local products
        return (
          purchasedCategories.has(product.categoryId) ||
          product.isLocal
        )
      })
      .slice(0, 8) // Top 8 recommendations

    // If not enough recommendations, add popular products
    if (recommendations.length < 8) {
      const popularProducts = allProducts
        .filter((p: any) => !recommendations.some((r: any) => r.id === p.id))
        .slice(0, 8 - recommendations.length)
      recommendations.push(...popularProducts)
    }

    return NextResponse.json(Array.isArray(recommendations) ? recommendations : [])
  } catch (error) {
    console.error('Error fetching recommendations:', error)
    // Return popular products as fallback
    const products = await mockDb.products.findMany()
    return NextResponse.json(products.slice(0, 8))
  }
}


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

    let reviews = []

    if (dbAvailable) {
      try {
        reviews = await prisma.feedback.findMany({
          where: {
            userId: session.user.id,
          },
          include: {
            product: {
              include: {
                category: true,
              },
            },
            user: {
              select: {
                name: true,
                image: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        })
      } catch (error: any) {
        if (error.code === 'P1001' || error.message?.includes('connect')) {
          // Fall back to mock
          const mockReviews = await mockDb.feedback.findMany({ where: { userId: session.user.id } })
          // Enrich with product data
          reviews = await Promise.all(
            mockReviews.map(async (review: any) => {
              const product = await mockDb.products.findUnique({ where: { id: review.productId } })
              return {
                ...review,
                product: product ? {
                  ...product,
                  category: product.category || { id: '1', name: 'Electronics' },
                } : null,
                user: {
                  name: session.user.name || 'User',
                  image: session.user.image,
                },
              }
            })
          )
        } else {
          throw error
        }
      }
    } else {
      // Use mock database
      const mockReviews = await mockDb.feedback.findMany({ where: { userId: session.user.id } })
      // Enrich with product data
      reviews = await Promise.all(
        mockReviews.map(async (review: any) => {
          const product = await mockDb.products.findUnique({ where: { id: review.productId } })
          return {
            ...review,
            product: product ? {
              ...product,
              category: product.category || { id: '1', name: 'Electronics' },
            } : null,
            user: {
              name: session.user.name || 'User',
              image: session.user.image,
            },
          }
        })
      )
    }

    return NextResponse.json(Array.isArray(reviews) ? reviews : [])
  } catch (error: any) {
    console.error('Error fetching customer reviews:', error)
    return NextResponse.json(
      { error: 'Failed to fetch reviews', message: error.message },
      { status: 500 }
    )
  }
}


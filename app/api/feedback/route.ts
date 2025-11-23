import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma, isDatabaseAvailable } from '@/lib/prisma'
import { mockDb } from '@/lib/mock-db'
import { z } from 'zod'

const feedbackSchema = z.object({
  productId: z.string(),
  rating: z.number().min(1).max(5),
  comment: z.string().min(1).max(1000),
})

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const validatedData = feedbackSchema.parse(body)

    const dbAvailable = await isDatabaseAvailable()

    // Check if user has purchased this product (must be delivered)
    let hasPurchased = false
    let orderId: string | null = null
    
    if (dbAvailable) {
      try {
        const order = await prisma.order.findFirst({
          where: {
            customerId: session.user.id,
            items: {
              some: {
                productId: validatedData.productId,
              },
            },
            status: 'DELIVERED', // Only allow feedback for delivered orders
          },
          orderBy: {
            createdAt: 'desc',
          },
        })
        hasPurchased = !!order
        orderId = order?.id || null
      } catch (error: any) {
        if (error.code === 'P1001' || error.message?.includes('connect')) {
          // Check mock orders
          const orders = await mockDb.orders.findMany()
          const order = orders.find((o: any) => 
            o.customerId === session.user.id && 
            o.status === 'DELIVERED' &&
            o.items?.some((item: any) => item.productId === validatedData.productId)
          )
          hasPurchased = !!order
          orderId = order?.id || null
        }
      }
    } else {
      const orders = await mockDb.orders.findMany()
      const order = orders.find((o: any) => 
        o.customerId === session.user.id && 
        o.status === 'DELIVERED' &&
        o.items?.some((item: any) => item.productId === validatedData.productId)
      )
      hasPurchased = !!order
      orderId = order?.id || null
    }

    if (!hasPurchased) {
      return NextResponse.json(
        { error: 'You can only provide feedback for products you have purchased and received (delivered orders only)' },
        { status: 403 }
      )
    }

    // Check if user has already submitted feedback for this product
    let existingFeedback = null
    if (dbAvailable) {
      try {
        existingFeedback = await prisma.feedback.findFirst({
          where: {
            userId: session.user.id,
            productId: validatedData.productId,
          },
        })
      } catch (error: any) {
        if (error.code === 'P1001' || error.message?.includes('connect')) {
          const feedbacks = await mockDb.feedback.findMany()
          existingFeedback = feedbacks.find((f: any) => 
            f.userId === session.user.id && f.productId === validatedData.productId
          )
        }
      }
    } else {
      const feedbacks = await mockDb.feedback.findMany()
      existingFeedback = feedbacks.find((f: any) => 
        f.userId === session.user.id && f.productId === validatedData.productId
      )
    }

    if (existingFeedback) {
      return NextResponse.json(
        { error: 'You have already submitted feedback for this product' },
        { status: 400 }
      )
    }

    // Create feedback
    let feedback
    if (dbAvailable) {
      try {
        feedback = await prisma.feedback.create({
          data: {
            userId: session.user.id,
            productId: validatedData.productId,
            orderId: orderId || undefined,
            rating: validatedData.rating,
            comment: validatedData.comment,
          },
          include: {
            user: {
              select: {
                name: true,
                image: true,
              },
            },
          },
        })
      } catch (error: any) {
        if (error.code === 'P1001' || error.message?.includes('connect')) {
          // Use mock
          feedback = await mockDb.feedback.create({
            userId: session.user.id,
            productId: validatedData.productId,
            orderId: orderId || undefined,
            rating: validatedData.rating,
            comment: validatedData.comment,
          })
          feedback.user = {
            name: session.user.name || 'User',
            image: session.user.image,
          }
        } else {
          throw error
        }
      }
    } else {
      // Mock feedback
      feedback = await mockDb.feedback.create({
        userId: session.user.id,
        productId: validatedData.productId,
        orderId: orderId || undefined,
        rating: validatedData.rating,
        comment: validatedData.comment,
      })
      feedback.user = {
        name: session.user.name || 'User',
        image: session.user.image,
      }
    }

    return NextResponse.json({
      message: 'Feedback submitted successfully',
      feedback,
    })
  } catch (error: any) {
    console.error('Error submitting feedback:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid feedback data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to submit feedback' },
      { status: 500 }
    )
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const productId = searchParams.get('productId')

    if (!productId) {
      return NextResponse.json(
        { error: 'Product ID required' },
        { status: 400 }
      )
    }

    const dbAvailable = await isDatabaseAvailable()
    
    let feedbacks = []
    
    if (dbAvailable) {
      try {
        feedbacks = await prisma.feedback.findMany({
          where: { productId },
          include: {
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
          // Use mock
          feedbacks = await mockDb.feedback.findMany({ where: { productId } })
          // Add user info to feedbacks
          feedbacks = feedbacks.map((f: any) => ({
            ...f,
            user: {
              name: 'User',
              image: null,
            },
          }))
        } else {
          throw error
        }
      }
    } else {
      // Use mock database
      feedbacks = await mockDb.feedback.findMany({ where: { productId } })
      // Add user info to feedbacks
      feedbacks = feedbacks.map((f: any) => ({
        ...f,
        user: {
          name: 'User',
          image: null,
        },
      }))
    }

    return NextResponse.json(Array.isArray(feedbacks) ? feedbacks : [])
  } catch (error) {
    console.error('Error fetching feedback:', error)
    return NextResponse.json([])
  }
}


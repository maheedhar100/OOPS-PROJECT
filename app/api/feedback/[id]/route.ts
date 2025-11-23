import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma, isDatabaseAvailable } from '@/lib/prisma'
import { mockDb } from '@/lib/mock-db'

export async function DELETE(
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

    const feedbackId = params.id
    const dbAvailable = await isDatabaseAvailable()

    // Check if feedback exists and belongs to user
    let feedback = null
    if (dbAvailable) {
      try {
        feedback = await prisma.feedback.findUnique({
          where: { id: feedbackId },
        })

        if (!feedback) {
          return NextResponse.json(
            { error: 'Review not found' },
            { status: 404 }
          )
        }

        if (feedback.userId !== session.user.id) {
          return NextResponse.json(
            { error: 'You can only delete your own reviews' },
            { status: 403 }
          )
        }

        await prisma.feedback.delete({
          where: { id: feedbackId },
        })
      } catch (error: any) {
        if (error.code === 'P1001' || error.message?.includes('connect')) {
          // Fall back to mock
          feedback = await mockDb.feedback.findUnique({ where: { id: feedbackId } })

          if (!feedback) {
            return NextResponse.json(
              { error: 'Review not found' },
              { status: 404 }
            )
          }

          if (feedback.userId !== session.user.id) {
            return NextResponse.json(
              { error: 'You can only delete your own reviews' },
              { status: 403 }
            )
          }

          await mockDb.feedback.delete({ where: { id: feedbackId } })
        } else {
          throw error
        }
      }
    } else {
      // Use mock database
      feedback = await mockDb.feedback.findUnique({ where: { id: feedbackId } })

      if (!feedback) {
        return NextResponse.json(
          { error: 'Review not found' },
          { status: 404 }
        )
      }

      if (feedback.userId !== session.user.id) {
        return NextResponse.json(
          { error: 'You can only delete your own reviews' },
          { status: 403 }
        )
      }

      await mockDb.feedback.delete({ where: { id: feedbackId } })
    }

    return NextResponse.json({ success: true, message: 'Review deleted successfully' })
  } catch (error: any) {
    console.error('Error deleting review:', error)
    return NextResponse.json(
      { error: 'Failed to delete review', message: error.message },
      { status: 500 }
    )
  }
}


import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma, isDatabaseAvailable } from '@/lib/prisma'
import { mockDb } from '@/lib/mock-db'

// In-memory wishlist storage
const mockWishlist: any[] = []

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
    
    let wishlist = []
    
    if (dbAvailable) {
      try {
        // In a real implementation, you'd have a Wishlist model
        // For now, return empty or use mock
        wishlist = []
      } catch (error: any) {
        if (error.code === 'P1001' || error.message?.includes('connect')) {
          wishlist = mockWishlist.filter((item: any) => item.userId === session.user.id)
        } else {
          throw error
        }
      }
    } else {
      wishlist = mockWishlist.filter((item: any) => item.userId === session.user.id)
    }

    // Get product details for wishlist items
    const wishlistWithProducts = await Promise.all(
      wishlist.map(async (item: any) => {
        const product = await mockDb.products.findUnique({ where: { id: item.productId } })
        return {
          ...item,
          product,
        }
      })
    )

    return NextResponse.json(Array.isArray(wishlistWithProducts) ? wishlistWithProducts : [])
  } catch (error) {
    console.error('Error fetching wishlist:', error)
    return NextResponse.json([])
  }
}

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
    const { productId } = body

    if (!productId) {
      return NextResponse.json(
        { error: 'Product ID required' },
        { status: 400 }
      )
    }

    // Check if already in wishlist
    const existing = mockWishlist.find(
      (item: any) => item.userId === session.user.id && item.productId === productId
    )

    if (existing) {
      return NextResponse.json(
        { error: 'Product already in wishlist' },
        { status: 400 }
      )
    }

    // Add to wishlist
    const wishlistItem = {
      id: `wishlist_${Date.now()}`,
      userId: session.user.id,
      productId,
      createdAt: new Date(),
    }

    mockWishlist.push(wishlistItem)

    return NextResponse.json({
      message: 'Product added to wishlist',
      wishlistItem,
    })
  } catch (error) {
    console.error('Error adding to wishlist:', error)
    return NextResponse.json(
      { error: 'Failed to add to wishlist' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const productId = searchParams.get('productId')

    if (!productId) {
      return NextResponse.json(
        { error: 'Product ID required' },
        { status: 400 }
      )
    }

    const index = mockWishlist.findIndex(
      (item: any) => item.userId === session.user.id && item.productId === productId
    )

    if (index > -1) {
      mockWishlist.splice(index, 1)
    }

    return NextResponse.json({ message: 'Product removed from wishlist' })
  } catch (error) {
    console.error('Error removing from wishlist:', error)
    return NextResponse.json(
      { error: 'Failed to remove from wishlist' },
      { status: 500 }
    )
  }
}


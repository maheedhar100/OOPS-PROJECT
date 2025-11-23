import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma, isDatabaseAvailable } from '@/lib/prisma'
import { mockDb } from '@/lib/mock-db'
import { z } from 'zod'

const shopUpdateSchema = z.object({
  name: z.string().optional(),
  description: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zipCode: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional(),
})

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
    
    let shop = null
    
    if (dbAvailable) {
      try {
        shop = await prisma.shop.findUnique({
          where: { wholesalerId: session.user.id },
        })
      } catch (error: any) {
        if (error.code === 'P1001' || error.message?.includes('connect')) {
          // Fall back to mock
          shop = await mockDb.shops.findUnique({ where: { wholesalerId: session.user.id } })
        } else {
          throw error
        }
      }
    } else {
      // Use mock database
      shop = await mockDb.shops.findUnique({ where: { wholesalerId: session.user.id } })
    }

    if (!shop) {
      return NextResponse.json(
        { error: 'Shop not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(shop)
  } catch (error) {
    console.error('Error fetching shop:', error)
    return NextResponse.json(
      { error: 'Failed to fetch shop' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || session.user.role !== 'WHOLESALER') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const validatedData = shopUpdateSchema.parse(body)

    const dbAvailable = await isDatabaseAvailable()
    
    let shop = null
    
    if (dbAvailable) {
      try {
        shop = await prisma.shop.update({
          where: { wholesalerId: session.user.id },
          data: validatedData,
        })
      } catch (error: any) {
        if (error.code === 'P1001' || error.message?.includes('connect')) {
          // Fall back to mock
          shop = await mockDb.shops.update({
            where: { wholesalerId: session.user.id },
            data: validatedData,
          })
        } else {
          throw error
        }
      }
    } else {
      // Use mock database
      shop = await mockDb.shops.update({
        where: { wholesalerId: session.user.id },
        data: validatedData,
      })
    }

    if (!shop) {
      return NextResponse.json(
        { error: 'Shop not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      message: 'Shop updated successfully',
      shop,
    })
  } catch (error: any) {
    console.error('Error updating shop:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: error.message || 'Failed to update shop' },
      { status: 500 }
    )
  }
}


import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma, isDatabaseAvailable } from '@/lib/prisma'
import { mockDb } from '@/lib/mock-db'

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || session.user.role !== 'RETAILER') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { stock } = await request.json()

    if (typeof stock !== 'number' || stock < 0) {
      return NextResponse.json(
        { error: 'Invalid stock value' },
        { status: 400 }
      )
    }

    const dbAvailable = await isDatabaseAvailable()

    if (dbAvailable) {
      try {
        // Check if product belongs to retailer's shop
        const shop = await prisma.shop.findUnique({
          where: { retailerId: session.user.id },
          include: { products: { where: { id: params.id } } },
        })

        if (!shop || shop.products.length === 0) {
          return NextResponse.json(
            { error: 'Product not found or unauthorized' },
            { status: 404 }
          )
        }

        const product = await prisma.product.update({
          where: { id: params.id },
          data: { stock },
        })

        return NextResponse.json(product)
      } catch (error: any) {
        if (error.code === 'P1001' || error.message?.includes('connect')) {
          // Fall back to mock
          const products = await mockDb.products.findMany()
          const product = products.find((p: any) => p.id === params.id)
          
          if (!product || product.shop?.retailerId !== session.user.id) {
            return NextResponse.json(
              { error: 'Product not found or unauthorized' },
              { status: 404 }
            )
          }

          // Update in mock
          product.stock = stock
          return NextResponse.json(product)
        } else {
          throw error
        }
      }
    } else {
      // Use mock database
      const products = await mockDb.products.findMany()
      const product = products.find((p: any) => p.id === params.id)
      
      if (!product || product.shop?.retailerId !== session.user.id) {
        return NextResponse.json(
          { error: 'Product not found or unauthorized' },
          { status: 404 }
        )
      }

      // Update stock using mock update method
      await mockDb.products.update({
        where: { id: params.id },
        data: { stock },
      })

      return NextResponse.json({ ...product, stock })
    }
  } catch (error) {
    console.error('Error updating stock:', error)
    return NextResponse.json(
      { error: 'Failed to update stock' },
      { status: 500 }
    )
  }
}


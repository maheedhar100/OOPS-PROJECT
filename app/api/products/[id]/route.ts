import { NextResponse } from 'next/server'
import { prisma, isDatabaseAvailable } from '@/lib/prisma'
import { mockDb } from '@/lib/mock-db'

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const productId = params.id
    console.log(`[API] Fetching product with ID: ${productId}`)
    
    let dbAvailable = false
    try {
      dbAvailable = await isDatabaseAvailable()
    } catch (error: any) {
      console.log('[API] Database check failed, using mock database:', error.message)
      dbAvailable = false
    }
    
    let product = null
    
    if (dbAvailable) {
      try {
        product = await prisma.product.findUnique({
          where: { id: productId },
          include: {
            category: true,
            shop: {
              include: {
                retailer: true,
                wholesaler: true,
              },
            },
            feedbacks: {
              include: {
                user: true,
              },
              take: 10,
              orderBy: {
                createdAt: 'desc',
              },
            },
          },
        })
        console.log(`[API] Product from database: ${product ? 'Found' : 'Not found'}`)
      } catch (error: any) {
        console.log('[API] Database query failed, falling back to mock:', error.message)
        // Fall back to mock on any error
        product = await mockDb.products.findUnique({ where: { id: productId } })
        dbAvailable = false
      }
    }
    
    // If not found in database or database unavailable, try mock
    if (!product) {
      console.log('[API] Trying mock database...')
      try {
        product = await mockDb.products.findUnique({ where: { id: productId } })
        console.log(`[API] Product from mock: ${product ? 'Found' : 'Not found'}`)
      } catch (mockError: any) {
        console.error('[API] Mock database error:', mockError)
      }
    }
    
    // If still not found, try to find by name or other identifier (for debugging)
    if (!product && dbAvailable) {
      console.log('[API] Product not found by ID, checking if it exists in database...')
      try {
        const allProducts = await prisma.product.findMany({ take: 5 })
        console.log('[API] Sample product IDs in database:', allProducts.map(p => p.id))
      } catch (e) {
        // Ignore
      }
    }

    if (!product) {
      console.log(`[API] Product ${productId} not found in database or mock`)
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      )
    }

    console.log(`[API] Returning product: ${product.name}`)
    return NextResponse.json(product)
  } catch (error: any) {
    console.error('[API] Error fetching product:', error)
    console.error('[API] Error stack:', error.stack)
    
    // Try mock database as last resort
    try {
      const productId = params.id
      const product = await mockDb.products.findUnique({ where: { id: productId } })
      if (product) {
        console.log(`[API] Returning product from mock as fallback: ${product.name}`)
        return NextResponse.json(product)
      }
    } catch (mockError: any) {
      console.error('[API] Even mock database failed:', mockError)
    }
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { searchParams } = new URL(request.url)
    // Check if this is a price update from wholesaler pricing page
    const body = await request.json()
    const { price } = body

    if (price === undefined || price < 0) {
      return NextResponse.json(
        { error: 'Invalid price' },
        { status: 400 }
      )
    }

    const dbAvailable = await isDatabaseAvailable()
    
    let product = null
    
    if (dbAvailable) {
      try {
        product = await prisma.product.update({
          where: { id: params.id },
          data: { price },
          include: {
            category: true,
            shop: true,
          },
        })
      } catch (error: any) {
        if (error.code === 'P1001' || error.message?.includes('connect')) {
          // Fall back to mock
          const products = await mockDb.products.findMany()
          const productIndex = products.findIndex((p: any) => p.id === params.id)
          if (productIndex > -1) {
            products[productIndex] = { ...products[productIndex], price }
            product = products[productIndex]
          }
        } else {
          throw error
        }
      }
    } else {
      // Use mock database
      const products = await mockDb.products.findMany()
      const productIndex = products.findIndex((p: any) => p.id === params.id)
      if (productIndex > -1) {
        products[productIndex] = { ...products[productIndex], price }
        product = products[productIndex]
      }
    }

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      message: 'Product updated successfully',
      product,
    })
  } catch (error: any) {
    console.error('Error updating product:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to update product' },
      { status: 500 }
    )
  }
}


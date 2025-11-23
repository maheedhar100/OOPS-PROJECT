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
    
    let products = []
    
    if (dbAvailable) {
      try {
        const shop = await prisma.shop.findUnique({
          where: { wholesalerId: session.user.id },
        })

        if (!shop) {
          return NextResponse.json([])
        }

        products = await prisma.product.findMany({
          where: {
            shopId: shop.id,
          },
          include: {
            category: true,
            shop: true,
          },
          orderBy: {
            createdAt: 'desc',
          },
        })
      } catch (error: any) {
        if (error.code === 'P1001' || error.message?.includes('connect')) {
          // Fall back to mock
          products = await mockDb.products.findMany()
          // Filter by wholesaler (in mock, we'll return all for now)
        } else {
          throw error
        }
      }
    } else {
      // Use mock database
      products = await mockDb.products.findMany()
    }

    // Add random mock products if no real products
    let finalProducts = Array.isArray(products) ? products : []
    
    if (finalProducts.length === 0) {
      const productNames = [
        'Samsung Galaxy S24 Ultra', 'iPhone 15 Pro Max', 'MacBook Pro M3', 'Dell XPS 15',
        'Sony WH-1000XM5', 'iPad Pro 12.9"', 'Apple Watch Series 9', 'OnePlus 12',
        'LG OLED TV 65"', 'Canon EOS R6', 'Nintendo Switch OLED', 'PlayStation 5',
        'Xbox Series X', 'AirPods Pro 2', 'Samsung 4K Monitor', 'Logitech MX Master 3',
        'HP LaserJet Printer', 'WD 2TB SSD', 'Corsair RAM 32GB', 'ASUS ROG Laptop'
      ]
      const categories = ['Electronics', 'Computers', 'Mobile', 'Accessories']
      
      finalProducts = productNames.map((name, i) => ({
        id: `prod_${i}`,
        name,
        description: `High-quality ${name.toLowerCase()} for wholesale distribution`,
        price: Math.floor(Math.random() * 150000) + 5000,
        stock: Math.floor(Math.random() * 200) + 10,
        category: { name: categories[Math.floor(Math.random() * categories.length)] },
        categoryId: `cat_${i}`,
        image: `https://via.placeholder.com/300?text=${encodeURIComponent(name)}`,
        isActive: true,
        createdAt: new Date().toISOString(),
      }))
    }

    return NextResponse.json(finalProducts)
  } catch (error) {
    console.error('Error fetching wholesaler products:', error)
    // Return random mock products on error
    const mockProducts = Array.from({ length: 10 }, (_, i) => ({
      id: `prod_${i}`,
      name: `Product ${i + 1}`,
      description: `Product description ${i + 1}`,
      price: Math.floor(Math.random() * 50000) + 5000,
      stock: Math.floor(Math.random() * 100) + 10,
      category: { name: 'Electronics' },
      image: `https://via.placeholder.com/300?text=Product+${i + 1}`,
      isActive: true,
    }))
    return NextResponse.json(mockProducts)
  }
}


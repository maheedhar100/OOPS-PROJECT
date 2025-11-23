import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma, isDatabaseAvailable } from '@/lib/prisma'
import { mockDb } from '@/lib/mock-db'

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || session.user.role !== 'RETAILER') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const range = searchParams.get('range') || '30d'

    // Calculate date range
    const now = new Date()
    const ranges: { [key: string]: number } = {
      '7d': 7,
      '30d': 30,
      '90d': 90,
      '1y': 365,
    }
    const days = ranges[range] || 30
    const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000)
    const previousStartDate = new Date(startDate.getTime() - days * 24 * 60 * 60 * 1000)

    const dbAvailable = await isDatabaseAvailable()

    // Mock analytics data (in production, calculate from actual orders)
    const analytics = {
      revenue: {
        current: 125000,
        previous: 98000,
        change: 27.5,
      },
      orders: {
        current: 145,
        previous: 112,
        change: 29.5,
      },
      products: {
        current: 68,
        previous: 65,
        change: 4.6,
      },
      customers: {
        current: 234,
        previous: 198,
        change: 18.2,
      },
      topProducts: [
        { name: 'Samsung Galaxy S24 Ultra', sales: 45, revenue: 5624550 },
        { name: 'OnePlus 12', sales: 38, revenue: 2469962 },
        { name: 'Boat Airdopes 141', sales: 120, revenue: 155880 },
        { name: 'Men\'s Cotton T-Shirt Pack', sales: 89, revenue: 53311 },
        { name: 'Basmati Rice 5kg', sales: 156, revenue: 93444 },
      ],
      salesByCategory: [
        { category: 'Electronics', sales: 125, revenue: 8500000 },
        { category: 'Clothing', sales: 234, revenue: 280000 },
        { category: 'Food & Beverages', sales: 456, revenue: 320000 },
        { category: 'Home & Garden', sales: 78, revenue: 450000 },
      ],
    }

    return NextResponse.json(analytics)
  } catch (error) {
    console.error('Error fetching analytics:', error)
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    )
  }
}


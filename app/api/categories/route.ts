import { NextResponse } from 'next/server'
import { prisma, isDatabaseAvailable } from '@/lib/prisma'
import { mockDb } from '@/lib/mock-db'

export async function GET() {
  try {
    const dbAvailable = await isDatabaseAvailable()
    
    let categories = []
    
    if (dbAvailable) {
      try {
        categories = await prisma.category.findMany({
          orderBy: {
            name: 'asc',
          },
        })
      } catch (error: any) {
        if (error.code === 'P1001' || error.message?.includes('connect')) {
          // Fall back to mock
          categories = await mockDb.categories.findMany()
        } else {
          throw error
        }
      }
    } else {
      // Use mock database
      categories = await mockDb.categories.findMany()
    }

    // Always return an array
    return NextResponse.json(Array.isArray(categories) ? categories : [])
  } catch (error) {
    console.error('Error fetching categories:', error)
    // Always return an array, even on error
    return NextResponse.json([])
  }
}


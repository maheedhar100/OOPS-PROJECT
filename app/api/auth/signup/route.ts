import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma, isDatabaseAvailable } from '@/lib/prisma'
import { mockDb } from '@/lib/mock-db'
import { z } from 'zod'

const signupSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zipCode: z.string().optional(),
  role: z.enum(['CUSTOMER', 'RETAILER', 'WHOLESALER']),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validatedData = signupSchema.parse(body)

    // Check if database is available
    const dbAvailable = await isDatabaseAvailable()
    
    if (!dbAvailable && process.env.NODE_ENV === 'development') {
      console.warn('⚠️ Using mock database for signup (development mode)')
    }

    // Check if user already exists
    let existingUser = null
    if (dbAvailable) {
      try {
        existingUser = await prisma.user.findUnique({
          where: { email: validatedData.email },
        })
      } catch (error: any) {
        if (error.code === 'P1001' || error.message?.includes('connect')) {
          // Fall back to mock
          existingUser = await mockDb.users.findUnique({ where: { email: validatedData.email } })
        } else {
          throw error
        }
      }
    } else {
      existingUser = await mockDb.users.findUnique({ where: { email: validatedData.email } })
    }

    if (existingUser) {
      return NextResponse.json(
        { error: 'User already exists' },
        { status: 400 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(validatedData.password, 10)

    // Create user
    let user
    if (dbAvailable) {
      try {
        user = await prisma.user.create({
          data: {
            name: validatedData.name,
            email: validatedData.email,
            password: hashedPassword,
            phone: validatedData.phone,
            address: validatedData.address,
            city: validatedData.city,
            state: validatedData.state,
            zipCode: validatedData.zipCode,
            role: validatedData.role,
          },
        })
      } catch (error: any) {
        if (error.code === 'P1001' || error.message?.includes('connect') || error.message?.includes('ECONNREFUSED')) {
          // Fall back to mock
          console.warn('⚠️ Database connection failed, using mock database for signup')
          user = await mockDb.users.create({
            name: validatedData.name,
            email: validatedData.email,
            password: hashedPassword,
            phone: validatedData.phone,
            address: validatedData.address,
            city: validatedData.city,
            state: validatedData.state,
            zipCode: validatedData.zipCode,
            role: validatedData.role,
          })
        } else {
          throw error
        }
      }
    } else {
      // Use mock database
      console.log('ℹ️ Using mock database for signup')
      user = await mockDb.users.create({
        name: validatedData.name,
        email: validatedData.email,
        password: hashedPassword,
        phone: validatedData.phone,
        address: validatedData.address,
        city: validatedData.city,
        state: validatedData.state,
        zipCode: validatedData.zipCode,
        role: validatedData.role,
      })
    }

    // Create shop if retailer or wholesaler (only if real DB)
    if (dbAvailable && (validatedData.role === 'RETAILER' || validatedData.role === 'WHOLESALER')) {
      try {
        await prisma.shop.create({
          data: {
            name: `${validatedData.name}'s Shop`,
            address: validatedData.address || '',
            city: validatedData.city || '',
            state: validatedData.state || '',
            zipCode: validatedData.zipCode || '',
            ...(validatedData.role === 'RETAILER' ? { retailerId: user.id } : { wholesalerId: user.id }),
          },
        })
      } catch (error) {
        console.warn('Shop creation failed (non-critical):', error)
      }
    }

    return NextResponse.json(
      { message: 'User created successfully', userId: user.id },
      { status: 201 }
    )
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Signup error:', error)
    
    // Check for database connection errors
    if (error.code === 'P1001' || error.message?.includes('connect') || error.message?.includes('ECONNREFUSED')) {
      return NextResponse.json(
        { 
          error: 'Database connection failed. Please set up your database first. See SETUP.md for instructions.',
          code: 'DATABASE_ERROR'
        },
        { status: 503 }
      )
    }

    // Check for Prisma errors
    if (error.code?.startsWith('P')) {
      return NextResponse.json(
        { 
          error: 'Database error occurred. Please check your database connection.',
          code: error.code
        },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { 
        error: error.message || 'Internal server error',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      },
      { status: 500 }
    )
  }
}


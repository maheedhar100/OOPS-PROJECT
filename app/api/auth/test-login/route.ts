import { NextResponse } from 'next/server'
import { signIn } from 'next-auth/react'

// This is a test endpoint to bypass database for development
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email } = body

    // In development, create a mock session without database
    return NextResponse.json({
      success: true,
      message: 'Test login successful (development mode)',
      user: {
        email,
        name: 'Test User',
        role: 'CUSTOMER',
      },
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Test login failed' },
      { status: 500 }
    )
  }
}


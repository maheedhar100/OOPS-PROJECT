import { NextResponse } from 'next/server'
import { verifyOTP } from '@/lib/otp'
import { z } from 'zod'

const verifyOTPSchema = z.object({
  email: z.string().email(),
  code: z.string().length(6),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, code } = verifyOTPSchema.parse(body)

    // Verify OTP
    const isValid = await verifyOTP(email, code)

    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid or expired OTP code' },
        { status: 400 }
      )
    }

    return NextResponse.json({
      message: 'OTP verified successfully',
      verified: true,
    })
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error verifying OTP:', error)
    return NextResponse.json(
      { error: 'Failed to verify OTP' },
      { status: 500 }
    )
  }
}


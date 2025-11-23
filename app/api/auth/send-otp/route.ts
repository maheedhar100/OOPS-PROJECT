import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { generateOTP, sendOTPEmail, storeOTP } from '@/lib/otp'
import { z } from 'zod'

const sendOTPSchema = z.object({
  email: z.string().email(),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email } = sendOTPSchema.parse(body)

    // Check if user exists (only if database is available)
    try {
      if (process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('user:password')) {
        const user = await prisma.user.findUnique({
          where: { email },
        })

        if (!user) {
          return NextResponse.json(
            { error: 'No account found with this email address' },
            { status: 404 }
          )
        }
      }
    } catch (error: any) {
      // If database is not available, skip user check (for development)
      if (error.code === 'P1001' || error.message?.includes('connect')) {
        console.warn('Database not available, skipping user verification for OTP')
        // Continue without user check in development
      } else {
        throw error
      }
    }

    // Generate OTP
    const otpCode = generateOTP()

    // Store OTP
    await storeOTP(email, otpCode)

    // Check if this is a test account
    const testAccounts = [
      'retailer@manammart.com',
      'retailer@livemart.com',
      'wholesaler@manammart.com',
      'wholesaler@livemart.com',
      'customer@manammart.com',
      'customer@livemart.com',
    ]
    const isTestAccount = testAccounts.includes(email.toLowerCase())

    // Always log OTP to terminal for test accounts or in development
    if (isTestAccount || process.env.NODE_ENV === 'development') {
      console.log('\n' + '='.repeat(60))
      console.log('🔐 OTP GENERATED FOR TEST ACCOUNT')
      console.log('='.repeat(60))
      console.log(`📧 Email: ${email}`)
      console.log(`🔑 OTP Code: ${otpCode}`)
      console.log(`⏰ Valid for: 10 minutes`)
      console.log(`🕐 Generated at: ${new Date().toLocaleString()}`)
      console.log('='.repeat(60) + '\n')
    }

    // Send OTP via email
    const emailSent = await sendOTPEmail(email, otpCode)

    if (!emailSent) {
      // If email not configured, return OTP in response for development
      if (process.env.NODE_ENV === 'development') {
        return NextResponse.json({
          message: 'OTP generated. Email not configured. Use this OTP for development:',
          otp: otpCode,
          warning: 'Email service not configured. In production, configure SMTP settings.',
        })
      }
      return NextResponse.json(
        { error: 'Failed to send OTP email. Please check email configuration.' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      message: 'OTP sent to your email address',
    })
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid email address' },
        { status: 400 }
      )
    }

    // Check for database connection errors
    if (error.code === 'P1001' || error.message?.includes('connect')) {
      return NextResponse.json(
        { error: 'Database connection failed. Please set up your database first.' },
        { status: 503 }
      )
    }

    console.error('Error sending OTP:', error)
    return NextResponse.json(
      { error: 'Failed to send OTP' },
      { status: 500 }
    )
  }
}


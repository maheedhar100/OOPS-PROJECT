import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// Initialize Razorpay (lazy load to avoid issues if not configured)
let Razorpay: any = null
let razorpayInstance: any = null

try {
  Razorpay = require('razorpay')
  if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    razorpayInstance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    })
  }
} catch (error) {
  console.warn('Razorpay not available:', error)
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { amount, currency = 'INR', orderId, receipt } = body

    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: 'Invalid amount' },
        { status: 400 }
      )
    }

    // If Razorpay is not configured, return mock order for development
    if (!razorpayInstance || !process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      console.warn('⚠️ Razorpay not configured, using mock payment')
      return NextResponse.json({
        id: `order_mock_${Date.now()}`,
        entity: 'order',
        amount: Math.round(amount * 100), // Amount in paise
        amount_paid: 0,
        amount_due: Math.round(amount * 100),
        currency: currency,
        receipt: receipt || `receipt_${Date.now()}`,
        status: 'created',
        attempts: 0,
        created_at: Math.floor(Date.now() / 1000),
        mock: true,
      })
    }

    // Create Razorpay order
    const options = {
      amount: Math.round(amount * 100), // Convert to paise
      currency: currency,
      receipt: receipt || `receipt_${Date.now()}`,
      payment_capture: 1, // Auto capture
      notes: {
        orderId: orderId,
        userId: session.user.id,
        email: session.user.email,
      },
    }

    const razorpayOrder = await razorpayInstance.orders.create(options)

    return NextResponse.json(razorpayOrder)
  } catch (error: any) {
    console.error('Error creating Razorpay order:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create payment order' },
      { status: 500 }
    )
  }
}

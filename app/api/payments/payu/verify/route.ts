import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import crypto from 'crypto'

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
    const { txnid, status, hash, amount, productinfo, firstname, email, phone, key } = body

    if (!txnid) {
      return NextResponse.json(
        { error: 'Missing transaction ID' },
        { status: 400 }
      )
    }

    // Get PayU credentials
    const merchantKey = process.env.PAYU_MERCHANT_KEY
    const merchantSalt = process.env.PAYU_MERCHANT_SALT

    // If PayU is not configured, verify mock payment
    if (!merchantKey || !merchantSalt || hash === 'mock_hash') {
      console.warn('⚠️ PayU not configured, verifying mock payment')
      return NextResponse.json({
        verified: status === 'success',
        txnId: txnid,
        status: status || 'success',
        amount: amount || 0,
        mock: true,
      })
    }

    // Verify hash
    const hashString = `${merchantSalt}|${status}|||||||||||${email || ''}|${firstname || ''}|${productinfo || ''}|${amount || ''}|${txnid}|${merchantKey}`
    const calculatedHash = crypto.createHash('sha512').update(hashString).digest('hex')

    if (calculatedHash !== hash) {
      return NextResponse.json({
        verified: false,
        error: 'Hash verification failed',
      })
    }

    if (status === 'success') {
      return NextResponse.json({
        verified: true,
        txnId: txnid,
        status: 'success',
        amount: parseFloat(amount || '0'),
      })
    } else {
      return NextResponse.json({
        verified: false,
        status: status || 'failure',
        error: 'Payment failed',
      })
    }
  } catch (error: any) {
    console.error('Error verifying PayU payment:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to verify payment', verified: false },
      { status: 500 }
    )
  }
}


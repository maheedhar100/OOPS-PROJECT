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
    const { amount, currency = 'INR', productInfo, firstName, email, phone } = body

    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: 'Invalid amount' },
        { status: 400 }
      )
    }

    // Get PayU credentials from environment
    const merchantKey = process.env.PAYU_MERCHANT_KEY
    const merchantSalt = process.env.PAYU_MERCHANT_SALT
    const mode = process.env.PAYU_MODE || 'test'

    // If PayU is not configured, return mock payment data for development
    if (!merchantKey || !merchantSalt) {
      console.warn('⚠️ PayU not configured, using mock payment')
      return NextResponse.json({
        merchantKey: 'mock_key',
        txnId: `TXN${Date.now()}`,
        amount: amount,
        productInfo: productInfo || 'Order Payment',
        firstName: firstName || session.user.name || 'User',
        email: email || session.user.email || '',
        phone: phone || session.user.phone || '',
        surl: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/payments/payu/success`,
        furl: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/payments/payu/failure`,
        paymentUrl: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/checkout/success?txnid=TXN${Date.now()}&status=success&mock=true`,
        hash: 'mock_hash',
        mock: true,
      })
    }

    // Generate transaction ID
    const txnId = `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`

    // Round amount to 2 decimal places to avoid floating point precision issues
    // Use Math.round to handle floating point properly
    const roundedAmount = (Math.round(parseFloat(amount.toString()) * 100) / 100).toFixed(2)

    // Prepare hash string according to PayU formula:
    // sha512(key|txnid|amount|productinfo|firstname|email|udf1|udf2|udf3|udf4|udf5||||||SALT)
    // Format: key|txnid|amount|productinfo|firstname|email|udf1|udf2|udf3|udf4|udf5||||||SALT
    // After email: 5 empty UDF fields (5 pipes) + 6 more pipes = 11 pipes total before SALT
    // IMPORTANT: All fields must be trimmed and empty UDF fields must be exactly empty (no spaces)
    const productInfoStr = (productInfo || 'Order Payment').trim()
    const firstNameStr = (firstName || session.user.name || 'User').trim()
    const emailStr = (email || session.user.email || '').trim()
    
    // Build hash string exactly as PayU expects:
    // Formula: sha512(key|txnid|amount|productinfo|firstname|email|udf1|udf2|udf3|udf4|udf5||||||SALT)
    // After email, we need: |udf1|udf2|udf3|udf4|udf5||||||
    // Since udf1-udf5 are empty: ||||| (5 pipes for empty UDFs) + |||||| (6 more pipes) = 11 pipes total
    // Total format: key|txnid|amount|productinfo|firstname|email|||||||||||SALT
    const hashString = `${merchantKey}|${txnId}|${roundedAmount}|${productInfoStr}|${firstNameStr}|${emailStr}|||||||||||${merchantSalt}`
    
    // Verify the hash string format matches PayU's exact requirements
    const parts = hashString.split('|')
    const expectedParts = 18 // key, txnid, amount, productinfo, firstname, email, 5 udf (empty), 6 empty, salt = 18 parts
    if (parts.length !== expectedParts) {
      console.error(`[PayU] ERROR: Hash string has ${parts.length} parts, expected ${expectedParts}`)
      console.error(`[PayU] Hash string parts:`, parts)
    }
    
    // Debug: Log hash string for verification
    console.log('[PayU] ===== Hash Calculation Debug =====')
    console.log('[PayU] Merchant Key:', merchantKey)
    console.log('[PayU] Transaction ID:', txnId)
    console.log('[PayU] Amount:', roundedAmount)
    console.log('[PayU] Product Info:', productInfoStr)
    console.log('[PayU] First Name:', firstNameStr)
    console.log('[PayU] Email:', emailStr)
    console.log('[PayU] Salt:', merchantSalt ? '***' : 'MISSING')
    console.log('[PayU] Hash String:', hashString)
    console.log('[PayU] Hash String Length:', hashString.length)
    console.log('[PayU] Total Pipes:', (hashString.match(/\|/g) || []).length)
    console.log('[PayU] Pipes after email (should be 11):', hashString.split(emailStr + '|')[1]?.split('|').length - 1 || 0)
    console.log('[PayU] ==================================')

    // Generate SHA-512 hash
    const hash = crypto.createHash('sha512').update(hashString, 'utf8').digest('hex')
    
    // PayU expects hash in JSON format: {"v1":"hash_value","v2":"hash_value"}
    const hashValue = JSON.stringify({ v1: hash, v2: hash })
    
    console.log('[PayU] Generated Hash (hex):', hash)
    console.log('[PayU] Hash Value (JSON):', hashValue)

    // Determine payment URL based on mode
    const baseUrl = mode === 'test' 
      ? 'https://test.payu.in/_payment'
      : 'https://secure.payu.in/_payment'

    return NextResponse.json({
      merchantKey,
      txnId,
      amount: roundedAmount,
      productInfo: productInfo || 'Order Payment',
      firstName: firstName || session.user.name || 'User',
      email: email || session.user.email || '',
      phone: phone || session.user.phone || '',
      surl: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/payments/payu/success`,
      furl: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/payments/payu/failure`,
      paymentUrl: baseUrl,
      hash: hashValue, // PayU expects JSON format: {"v1":"hash","v2":"hash"}
      mode,
    })
  } catch (error: any) {
    console.error('Error creating PayU payment:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create payment' },
      { status: 500 }
    )
  }
}


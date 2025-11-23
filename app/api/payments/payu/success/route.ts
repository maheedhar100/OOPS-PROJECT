import { NextResponse } from 'next/server'
import { redirect } from 'next/navigation'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const txnid = searchParams.get('txnid')
  const status = searchParams.get('status')
  
  // Redirect to success page with transaction details
  const redirectUrl = new URL('/checkout/success', request.url)
  if (txnid) redirectUrl.searchParams.set('txnid', txnid)
  if (status) redirectUrl.searchParams.set('status', status)
  
  // Add all PayU response parameters
  searchParams.forEach((value, key) => {
    redirectUrl.searchParams.set(key, value)
  })

  redirect(redirectUrl.toString())
}

export async function POST(request: Request) {
  const formData = await request.formData()
  const txnid = formData.get('txnid')?.toString()
  const status = formData.get('status')?.toString()
  
  // Redirect to success page with transaction details
  const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
  const redirectUrl = new URL('/checkout/success', baseUrl)
  if (txnid) redirectUrl.searchParams.set('txnid', txnid)
  if (status) redirectUrl.searchParams.set('status', status)
  
  // Add all PayU response parameters
  formData.forEach((value, key) => {
    redirectUrl.searchParams.set(key, value.toString())
  })

  redirect(redirectUrl.toString())
}


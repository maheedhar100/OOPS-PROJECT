'use client'

import { useEffect } from 'react'

declare global {
  interface Window {
    Razorpay: any
  }
}

interface RazorpayCheckoutProps {
  orderId: string
  amount: number
  currency?: string
  name: string
  email: string
  phone?: string
  onSuccess: (paymentId: string, orderId: string) => void
  onError: (error: string) => void
  prefill?: {
    name?: string
    email?: string
    contact?: string
  }
}

export default function RazorpayCheckout({
  orderId,
  amount,
  currency = 'INR',
  name,
  email,
  phone,
  onSuccess,
  onError,
  prefill,
}: RazorpayCheckoutProps) {
  useEffect(() => {
    // Load Razorpay script
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    script.onerror = () => {
      console.error('Failed to load Razorpay script')
      onError('Failed to load payment gateway')
    }
    document.body.appendChild(script)

    return () => {
      // Cleanup
      if (document.body.contains(script)) {
        document.body.removeChild(script)
      }
    }
  }, [onError])

  const openRazorpay = () => {
    if (!window.Razorpay) {
      onError('Payment gateway not loaded. Please refresh the page.')
      return
    }

    const options = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '',
      amount: Math.round(amount * 100), // Convert to paise
      currency: currency,
      name: name,
      description: 'Order Payment',
      order_id: orderId,
      handler: async function (response: any) {
        try {
          // Verify payment on server
          const verifyRes = await fetch('/api/payments/razorpay/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          })

          const verifyData = await verifyRes.json()

          if (verifyData.verified) {
            onSuccess(response.razorpay_payment_id, response.razorpay_order_id)
          } else {
            onError('Payment verification failed')
          }
        } catch (error: any) {
          console.error('Payment verification error:', error)
          onError(error.message || 'Payment verification failed')
        }
      },
      prefill: {
        name: prefill?.name || name,
        email: prefill?.email || email,
        contact: prefill?.contact || phone || '',
      },
      theme: {
        color: '#6366f1',
      },
      modal: {
        ondismiss: function () {
          onError('Payment cancelled by user')
        },
      },
    }

    const razorpay = new window.Razorpay(options)
    razorpay.open()
  }

  return { openRazorpay }
}


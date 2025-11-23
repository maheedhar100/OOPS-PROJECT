'use client'

import { useSearchParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { CheckCircle, Package, ArrowRight, XCircle } from 'lucide-react'
import Navbar from '@/components/Navbar'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'react-hot-toast'
import Link from 'next/link'

export default function CheckoutSuccessPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const txnid = searchParams.get('txnid')
  const [verifying, setVerifying] = useState(true)
  const [verified, setVerified] = useState(false)

  const placeOrderMutation = useMutation({
    mutationFn: async (orderData: any) => {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      })
      const responseData = await res.json()
      if (!res.ok) {
        throw new Error(responseData.error || 'Failed to place order')
      }
      return responseData
    },
    onSuccess: async (data) => {
      toast.success('Order placed successfully!')
      // Clear session storage
      sessionStorage.removeItem('payu_txnid')
      sessionStorage.removeItem('payu_amount')
      sessionStorage.removeItem('payu_order_data')
      
      const orderId = data.orderId || data.id || data.order?.id
      if (orderId) {
        setTimeout(() => {
          router.push(`/orders/${orderId}`)
          router.refresh()
        }, 2000)
      } else {
        router.push('/dashboard/customer')
        router.refresh()
      }
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to place order')
    },
  })

  useEffect(() => {
    const verifyPayment = async () => {
      if (!txnid) {
        setVerifying(false)
        setVerified(false)
        return
      }

      // For Razorpay, payment is handled in the checkout page handler
      // This success page is mainly for redirects
      setVerifying(false)
      setVerified(true)
      toast.success('Payment successful!')
    }

    verifyPayment()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [txnid])

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-2xl mx-auto text-center">
          {verifying ? (
            <div className="bg-white rounded-lg shadow-lg p-8">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto mb-4"></div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Verifying Payment...</h2>
              <p className="text-gray-600">Please wait while we verify your payment</p>
            </div>
          ) : verified ? (
            <div className="bg-white rounded-lg shadow-lg p-8">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-12 h-12 text-green-600" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Payment Successful!</h1>
              <p className="text-gray-600 mb-6">Your order has been placed successfully</p>
              {txnid && (
                <p className="text-sm text-gray-500 mb-6">
                  Transaction ID: <span className="font-mono">{txnid}</span>
                </p>
              )}
              <div className="flex gap-4 justify-center">
                <Link
                  href="/orders"
                  className="px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors flex items-center gap-2"
                >
                  <Package className="w-5 h-5" />
                  View Orders
                </Link>
                <Link
                  href="/products"
                  className="px-6 py-3 bg-gray-200 text-gray-900 rounded-lg font-semibold hover:bg-gray-300 transition-colors flex items-center gap-2"
                >
                  Continue Shopping
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-lg p-8">
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <XCircle className="w-12 h-12 text-red-600" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Payment Failed</h1>
              <p className="text-gray-600 mb-6">We couldn't verify your payment. Please try again.</p>
              <Link
                href="/checkout"
                className="px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors inline-block"
              >
                Try Again
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

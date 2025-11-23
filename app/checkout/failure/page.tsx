'use client'

import { useSearchParams } from 'next/navigation'
import { XCircle, ArrowLeft, Phone } from 'lucide-react'
import Navbar from '@/components/Navbar'
import Link from 'next/link'

export default function CheckoutFailurePage() {
  const searchParams = useSearchParams()
  const txnid = searchParams.get('txnid')
  const error = searchParams.get('error')

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-2xl mx-auto text-center">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <XCircle className="w-12 h-12 text-red-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Payment Failed</h1>
            <p className="text-gray-600 mb-6">
              {error || 'We couldn\'t process your payment. Please try again or use a different payment method.'}
            </p>
            {txnid && (
              <p className="text-sm text-gray-500 mb-6">
                Transaction ID: <span className="font-mono">{txnid}</span>
              </p>
            )}
            <div className="flex gap-4 justify-center flex-wrap">
              <Link
                href="/checkout"
                className="px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors flex items-center gap-2"
              >
                <ArrowLeft className="w-5 h-5" />
                Try Again
              </Link>
              <Link
                href="/products"
                className="px-6 py-3 bg-gray-200 text-gray-900 rounded-lg font-semibold hover:bg-gray-300 transition-colors flex items-center gap-2"
              >
                Continue Shopping
              </Link>
            </div>
            <div className="mt-8 pt-8 border-t border-gray-200">
              <p className="text-sm text-gray-600 mb-2">Need help?</p>
              <Link
                href="mailto:support@manammart.com"
                className="text-primary-600 hover:text-primary-700 font-semibold flex items-center justify-center gap-2"
              >
                <Phone className="w-4 h-4" />
                Contact Support
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

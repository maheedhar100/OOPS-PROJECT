'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSession } from 'next-auth/react'
import { useRouter, useParams } from 'next/navigation'
import { useState } from 'react'
import { CheckCircle, Clock, Package, Truck, X, MapPin, Download, RefreshCw } from 'lucide-react'
import { toast } from 'react-hot-toast'
import Navbar from '@/components/Navbar'
import GoogleMap from '@/components/GoogleMap'
import { formatPriceWithDecimals } from '@/lib/format-price'

export default function OrderDetailPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const params = useParams()
  const orderId = params?.id as string
  const queryClient = useQueryClient()
  const [isCancelling, setIsCancelling] = useState(false)

  const { data: orders, isLoading: ordersLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: async () => {
      const res = await fetch('/api/orders')
      const data = await res.json()
      return Array.isArray(data) ? data : []
    },
    enabled: !!session,
  })

  // Helper function to calculate order total
  const getOrderTotal = (order: any): number => {
    const orderTotal = order.totalAmount || order.total || 0
    if (orderTotal === 0 && order.items && order.items.length > 0) {
      return order.items.reduce((sum: number, item: any) => {
        return sum + ((item.price || 0) * (item.quantity || 0))
      }, 0)
    }
    return orderTotal
  }

  // Fetch the order directly by ID with real-time updates
  const { data: directOrder, isLoading: directOrderLoading, isRefetching } = useQuery({
    queryKey: ['order', orderId],
    queryFn: async () => {
      if (!orderId) return null
      // Try to find in orders list first (for faster loading)
      if (orders) {
        const found = orders.find((o: any) => o.id === orderId)
        if (found) return found
      }
      // Fetch directly from API
      const res = await fetch(`/api/orders/${orderId}`)
      if (res.ok) {
        const data = await res.json()
        return data
      }
      return null
    },
    enabled: !!session && !!orderId,
    refetchInterval: (query) => {
      // Poll every 10 seconds if order is not delivered or cancelled
      const order = query.state.data
      if (order && order.status !== 'DELIVERED' && order.status !== 'CANCELLED') {
        return 10000 // 10 seconds
      }
      return false // Stop polling for delivered/cancelled orders
    },
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  })

  const order = directOrder || orders?.find((o: any) => o.id === orderId)

  // Cancel order mutation
  const cancelOrderMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/orders/${orderId}/cancel`, {
        method: 'POST',
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to cancel order')
      }
      return data
    },
    onSuccess: () => {
      toast.success('Order cancelled successfully')
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      queryClient.invalidateQueries({ queryKey: ['order', orderId] })
      router.refresh()
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to cancel order')
      setIsCancelling(false)
    },
  })

  const handleCancelOrder = () => {
    if (confirm('Are you sure you want to cancel this order?')) {
      setIsCancelling(true)
      cancelOrderMutation.mutate()
    }
  }

  // Get tracking timeline
  const tracking = order?.tracking || []
  const statusOrder = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']
  const currentStatusIndex = statusOrder.indexOf(order?.status || 'PENDING')

  if (ordersLoading || directOrderLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Loading order details...</div>
        </div>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-8 text-center">
          <h1 className="text-2xl font-bold mb-4">Please sign in to view orders</h1>
          <button
            onClick={() => router.push('/auth/signin')}
            className="px-6 py-3 bg-primary-600 text-white rounded-xl"
          >
            Sign In
          </button>
        </div>
      </div>
    )
  }

  if (!order && orderId) {
    // Show success page even if order not found in list (might be in mock DB)
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-lg p-8 text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold mb-2">Order Placed Successfully!</h1>
            <p className="text-gray-600 mb-4">Your order has been confirmed.</p>
            <p className="text-sm text-gray-500 mb-6">Order ID: {orderId}</p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => router.push('/dashboard/customer')}
                className="px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700"
              >
                View Dashboard
              </button>
              <button
                onClick={() => router.push('/products')}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
      case 'DELIVERED':
        return <CheckCircle className="w-6 h-6 text-green-600" />
      case 'PROCESSING':
      case 'SHIPPED':
        return <Truck className="w-6 h-6 text-blue-600" />
      default:
        return <Clock className="w-6 h-6 text-orange-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
      case 'DELIVERED':
        return 'bg-green-100 text-green-800'
      case 'PROCESSING':
      case 'SHIPPED':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-orange-100 text-orange-800'
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
          <div className="mb-6">
          <div className="flex items-center gap-4 mb-4">
            <button
              onClick={() => router.back()}
              className="text-primary-600 hover:underline"
            >
              ← Back
            </button>
            <button
              onClick={() => router.push('/orders')}
              className="text-primary-600 hover:underline"
            >
              View All Orders
            </button>
          </div>
          <h1 className="text-4xl font-bold gradient-text">Order Details</h1>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Order Status with Tracking Timeline */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-bold">Order Status</h2>
                  {directOrder && directOrder.status !== 'DELIVERED' && directOrder.status !== 'CANCELLED' && isRefetching && (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Auto-updating...</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <div className={`px-4 py-2 rounded-full font-semibold flex items-center gap-2 ${getStatusColor(order.status)}`}>
                    {getStatusIcon(order.status)}
                    {order.status}
                  </div>
                  {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
                    <button
                      onClick={handleCancelOrder}
                      disabled={isCancelling || cancelOrderMutation.isPending}
                      className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors flex items-center gap-2 disabled:opacity-50"
                    >
                      <X className="w-4 h-4" />
                      {isCancelling || cancelOrderMutation.isPending ? 'Cancelling...' : 'Cancel Order'}
                    </button>
                  )}
                </div>
              </div>
              <div className="space-y-2 mb-6">
                <p className="text-gray-600">
                  Order ID: <span className="font-mono">{order.id}</span>
                </p>
                {order.orderNumber && (
                  <p className="text-gray-600">
                    Order Number: <span className="font-mono">{order.orderNumber}</span>
                  </p>
                )}
                <p className="text-gray-600">
                  <span className="font-semibold">Order Date:</span>{' '}
                  <span className="font-medium">
                    {new Date(order.createdAt).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                </p>
                <p className="text-sm text-gray-500">
                  {new Date(order.createdAt).toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>

              {/* Amazon-like Tracking Timeline */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">Tracking Information</h3>
                <div className="space-y-4">
                  {statusOrder.map((status, index) => {
                    const isCompleted = index <= currentStatusIndex
                    const isCurrent = index === currentStatusIndex
                    const trackingEntry = tracking.find((t: any) => t.status === status)
                    
                    return (
                      <div key={status} className="flex items-start gap-4">
                        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                          isCompleted ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500'
                        }`}>
                          {isCompleted ? (
                            <CheckCircle className="w-5 h-5" />
                          ) : (
                            <Clock className="w-5 h-5" />
                          )}
                        </div>
                        <div className="flex-1 pb-4 border-l-2 border-gray-200 pl-4">
                          <div className={`font-semibold ${isCompleted ? 'text-green-700' : 'text-gray-500'}`}>
                            {status}
                          </div>
                          {trackingEntry && (
                            <div className="text-sm text-gray-600 mt-1">
                              {trackingEntry.message || `${status} status updated`}
                            </div>
                          )}
                          {trackingEntry?.createdAt && (
                            <div className="text-xs text-gray-500 mt-1">
                              {new Date(trackingEntry.createdAt).toLocaleString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </div>
                          )}
                          {isCurrent && !trackingEntry && (
                            <div className="text-sm text-gray-500 mt-1">
                              Current status
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
              <h2 className="text-2xl font-bold mb-4">Order Items</h2>
              <div className="space-y-4">
                {(Array.isArray(order.items) ? order.items : []).map((item: any, index: number) => (
                  <div key={index} className="flex justify-between items-center py-4 border-b">
                    <div>
                      <p className="font-semibold">{item.product?.name || 'Product'}</p>
                      <p className="text-sm text-gray-600">Quantity: {item.quantity || 0}</p>
                    </div>
                    <p className="font-semibold">
                      {formatPriceWithDecimals((item.price || 0) * (item.quantity || 0))}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery Address */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <MapPin className="w-6 h-6" />
                Delivery Address
              </h2>
              <div className="space-y-2">
                <p className="text-gray-800 font-medium">{order.deliveryAddress || 'Address not specified'}</p>
                <p className="text-gray-600">
                  {order.deliveryCity || ''}, {order.deliveryState || ''} {order.deliveryZipCode || ''}
                </p>
              </div>
            </div>

            {/* Delivery Location Map */}
            {order.items?.[0]?.product?.shop && (
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h2 className="text-2xl font-bold mb-4">Shop Location</h2>
                <GoogleMap
                  address={`${order.items[0].product.shop.address || ''}, ${order.items[0].product.shop.city || ''}, ${order.items[0].product.shop.state || ''}`}
                  height="300px"
                />
                <div className="mt-4 p-4 bg-gray-50 rounded-xl">
                  <p className="font-semibold mb-1">{order.items[0].product.shop.name}</p>
                  <p className="text-sm text-gray-600">{order.items[0].product.shop.address}</p>
                  <p className="text-sm text-gray-600">
                    {order.items[0].product.shop.city}, {order.items[0].product.shop.state} {order.items[0].product.shop.zipCode}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
              <h2 className="text-2xl font-bold mb-4">Order Summary</h2>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-semibold">{formatPriceWithDecimals(getOrderTotal(order))}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-semibold">{formatPriceWithDecimals(0)}</span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between">
                    <span className="text-xl font-bold">Total</span>
                    <span className="text-2xl font-bold text-primary-600">
                      {formatPriceWithDecimals(getOrderTotal(order))}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t space-y-4">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Order Date</p>
                  <p className="font-semibold">
                    {new Date(order.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(order.createdAt).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Payment Method</p>
                  <p className="font-semibold capitalize">{order.paymentMethod || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Payment Status</p>
                  <p className="font-semibold capitalize">{order.paymentStatus || 'N/A'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


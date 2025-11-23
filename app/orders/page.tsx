'use client'

import { useQuery } from '@tanstack/react-query'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState, useMemo, useRef } from 'react'
import { Package, Clock, CheckCircle, Truck, MapPin, Calendar, RefreshCw, Search, Filter, X, Bell } from 'lucide-react'
import Navbar from '@/components/Navbar'
import Link from 'next/link'
import { formatPriceWithDecimals } from '@/lib/format-price'

export default function OrdersPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [newOrderNotification, setNewOrderNotification] = useState(false)
  const previousOrderCountRef = useRef(0)

  const { data: orders, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['orders'],
    queryFn: async () => {
      const res = await fetch('/api/orders')
      const data = await res.json()
      return Array.isArray(data) ? data : []
    },
    enabled: !!session,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    staleTime: 0, // Always consider data stale to ensure fresh data
    refetchInterval: 5000, // Auto-refetch every 5 seconds to catch new orders
  })

  // Refetch orders when component mounts or when navigating to this page
  useEffect(() => {
    if (session) {
      refetch()
    }
  }, [session, refetch])

  // Also refetch when page becomes visible (user switches back to tab)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && session) {
        refetch()
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [session, refetch])

  // Detect new orders and show notification
  useEffect(() => {
    if (orders && Array.isArray(orders)) {
      const currentOrderCount = orders.length
      if (previousOrderCountRef.current > 0 && currentOrderCount > previousOrderCountRef.current) {
        // New order detected!
        setNewOrderNotification(true)
        // Auto-hide notification after 5 seconds
        setTimeout(() => {
          setNewOrderNotification(false)
        }, 5000)
      }
      previousOrderCountRef.current = currentOrderCount
    }
  }, [orders])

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

  // Filter orders
  const filteredOrders = useMemo(() => {
    if (!orders) return []
    
    let filtered = Array.isArray(orders) ? orders : []
    
    // Filter by status
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter((order: any) => order.status === statusFilter)
    }
    
    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter((order: any) => {
        const orderId = order.id?.toLowerCase() || ''
        const orderNumber = order.orderNumber?.toLowerCase() || ''
        const productNames = (order.items || [])
          .map((item: any) => item.product?.name?.toLowerCase() || '')
          .join(' ')
        return orderId.includes(query) || 
               orderNumber.includes(query) || 
               productNames.includes(query)
      })
    }
    
    return filtered
  }, [orders, statusFilter, searchQuery])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
      case 'DELIVERED':
        return <CheckCircle className="w-5 h-5 text-green-600" />
      case 'PROCESSING':
      case 'SHIPPED':
        return <Truck className="w-5 h-5 text-blue-600" />
      default:
        return <Clock className="w-5 h-5 text-orange-600" />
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

  if (!session) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-primary-50/20 to-accent-50/20">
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

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          {/* New Order Notification */}
          {newOrderNotification && (
            <div className="mb-4 bg-green-50 border border-green-200 rounded-lg p-4 flex items-center justify-between animate-slide-down">
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-green-600" />
                <div>
                  <p className="font-semibold text-green-800">New order received!</p>
                  <p className="text-sm text-green-600">Your order has been placed successfully.</p>
                </div>
              </div>
              <button
                onClick={() => setNewOrderNotification(false)}
                className="text-green-600 hover:text-green-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          )}

          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-4xl font-bold mb-2 gradient-text">Order History</h1>
              <p className="text-gray-600">
                View and track all your orders
                {isRefetching && (
                  <span className="ml-2 text-sm text-primary-600 flex items-center gap-1">
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    Auto-updating...
                  </span>
                )}
              </p>
            </div>
            <button
              onClick={() => refetch()}
              disabled={isRefetching}
              className="px-4 py-2 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-colors flex items-center gap-2 disabled:opacity-50"
              title="Refresh orders"
            >
              <RefreshCw className={`w-4 h-4 ${isRefetching ? 'animate-spin' : ''}`} />
              {isRefetching ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>

          {/* Search and Filter */}
          <div className="bg-white rounded-2xl shadow-lg p-4 mb-6">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search */}
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search by order ID, order number, or product name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              
              {/* Status Filter */}
              <div className="flex items-center gap-2">
                <Filter className="w-5 h-5 text-gray-400" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="ALL">All Status</option>
                  <option value="PENDING">Pending</option>
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="PROCESSING">Processing</option>
                  <option value="SHIPPED">Shipped</option>
                  <option value="DELIVERED">Delivered</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
            </div>
            
            {/* Results count */}
            {filteredOrders.length !== orders?.length && (
              <div className="mt-3 text-sm text-gray-600">
                Showing {filteredOrders.length} of {orders?.length || 0} orders
              </div>
            )}
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading orders...</p>
          </div>
        ) : !orders || orders.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <Package className="w-24 h-24 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">No orders yet</h2>
            <p className="text-gray-600 mb-6">Start shopping to see your orders here</p>
            <Link
              href="/products"
              className="px-6 py-3 bg-gradient-to-r from-primary-600 to-accent-600 text-white rounded-xl font-semibold hover:shadow-lg inline-block"
            >
              Browse Products
            </Link>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <Package className="w-24 h-24 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">No orders found</h2>
            <p className="text-gray-600 mb-6">
              {searchQuery || statusFilter !== 'ALL' 
                ? 'Try adjusting your search or filter criteria' 
                : 'Start shopping to see your orders here'}
            </p>
            {(searchQuery || statusFilter !== 'ALL') && (
              <button
                onClick={() => {
                  setSearchQuery('')
                  setStatusFilter('ALL')
                }}
                className="px-6 py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {filteredOrders.map((order: any) => (
              <div key={order.id} className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold">Order #{order.id.slice(-8).toUpperCase()}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 ${getStatusColor(order.status)}`}>
                        {getStatusIcon(order.status)}
                        {order.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span className="font-medium">
                          {new Date(order.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                        <span className="text-gray-400">
                          {new Date(order.createdAt).toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      {order.items?.[0]?.product?.shop && (
                        <div className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {order.items[0].product.shop.city || order.items[0].product.shop.name}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary-600">
                      {formatPriceWithDecimals(getOrderTotal(order))}
                    </p>
                    <p className="text-sm text-gray-600 capitalize">{order.paymentMethod}</p>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="space-y-3">
                    {(Array.isArray(order.items) ? order.items : []).map((item: any, index: number) => (
                      <div key={index} className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          {item.product?.image ? (
                            <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover rounded-lg" />
                          ) : (
                            <Package className="w-8 h-8 text-gray-400" />
                          )}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold">{item.product?.name || 'Product'}</h4>
                          <p className="text-sm text-gray-600">Quantity: {item.quantity || 0}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">{formatPriceWithDecimals((item.price || 0) * (item.quantity || 0))}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t flex justify-end">
                  <Link
                    href={`/orders/${order.id}`}
                    className="px-6 py-2 text-primary-600 hover:bg-primary-50 rounded-xl font-semibold transition-colors"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}


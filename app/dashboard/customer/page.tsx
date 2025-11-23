'use client'

import { useSession } from 'next-auth/react'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { ShoppingBag, Package, MapPin, TrendingUp, Star, Search, Clock, CheckCircle, Truck, Heart, CreditCard, User, Settings, ArrowRight, Eye, Plus } from 'lucide-react'
import { useState, useMemo, memo } from 'react'
import { formatPrice, formatPriceWithDecimals } from '@/lib/format-price'
import Chatbot from '@/components/Chatbot'

export default function CustomerDashboard() {
  const { data: session } = useSession()
  const [searchQuery, setSearchQuery] = useState('')

  const { data: products, isLoading } = useQuery({
    queryKey: ['products', searchQuery],
    queryFn: async () => {
      const res = await fetch(`/api/products${searchQuery ? `?search=${searchQuery}` : ''}`)
      const data = await res.json()
      return Array.isArray(data) ? data : []
    },
    staleTime: 30000, // Cache for 30 seconds
  })

  const { data: stats } = useQuery({
    queryKey: ['customer-stats'],
    queryFn: async () => {
      const res = await fetch('/api/customer/stats')
      return res.json()
    },
    staleTime: 60000, // Cache for 1 minute
  })

  const { data: recentOrders } = useQuery({
    queryKey: ['orders'],
    queryFn: async () => {
      const res = await fetch('/api/orders')
      const data = await res.json()
      return Array.isArray(data) ? data : []
    },
    staleTime: 0, // Always consider data stale to ensure fresh data
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    refetchInterval: 5000, // Auto-refetch every 5 seconds to catch new orders
  })

  const recentOrdersList = useMemo(() => {
    return (recentOrders || []).slice(0, 5)
  }, [recentOrders])

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-8 py-12 max-w-7xl">
        {/* Header - Colorful Modern */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-primary-600 via-secondary-500 to-accent-600 bg-clip-text text-transparent">
            Welcome back, {session?.user?.name?.split(' ')[0] || 'User'}! 👋
          </h1>
          <p className="text-gray-600 mt-2">Here's what's happening with your orders</p>
        </div>

        <div className="space-y-12">
          {/* Main Content */}
          <div className="space-y-8">
            {/* Quick Actions - Clean Minimal */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold mb-8 text-black uppercase tracking-wide">Your Account</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                <Link
                  href="/orders"
                  className="p-6 border border-gray-200 hover:border-primary-500 transition-all group bg-white rounded-xl hover:shadow-lg"
                >
                  <div className="flex flex-col gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Package className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-gray-900 mb-1">Your Orders</p>
                      <p className="text-xs text-gray-600">{stats?.totalOrders || 0} orders</p>
                    </div>
                  </div>
                </Link>

                <Link
                  href="/wishlist"
                  className="p-6 border border-gray-200 hover:border-secondary-500 transition-all group bg-white rounded-xl hover:shadow-lg"
                >
                  <div className="flex flex-col gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-secondary-500 to-secondary-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Heart className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-gray-900 mb-1">Your Wishlist</p>
                      <p className="text-xs text-gray-600">Saved items</p>
                    </div>
                  </div>
                </Link>

                <Link
                  href="/dashboard/customer/addresses"
                  className="p-6 border border-gray-200 hover:border-accent-500 transition-all group bg-white rounded-xl hover:shadow-lg"
                >
                  <div className="flex flex-col gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-accent-500 to-accent-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                      <MapPin className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-gray-900 mb-1">Your Addresses</p>
                      <p className="text-xs text-gray-600">Manage</p>
                    </div>
                  </div>
                </Link>

                <Link
                  href="/dashboard/customer/payments"
                  className="p-6 border border-gray-200 hover:border-purple-500 transition-all group bg-white rounded-xl hover:shadow-lg"
                >
                  <div className="flex flex-col gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                      <CreditCard className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-gray-900 mb-1">Payment Methods</p>
                      <p className="text-xs text-gray-600">Manage</p>
                    </div>
                  </div>
                </Link>

                <Link
                  href="/dashboard/customer/reviews"
                  className="p-6 border border-gray-200 hover:border-tertiary-500 transition-all group bg-white rounded-xl hover:shadow-lg"
                >
                  <div className="flex flex-col gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-tertiary-500 to-tertiary-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Star className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-gray-900 mb-1">Reviews & Feedback</p>
                      <p className="text-xs text-gray-600">View all</p>
                    </div>
                  </div>
                </Link>
              </div>
            </div>

            {/* Recent Orders - Modern Clean Style */}
            <div className="modern-card p-6 mb-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Your Orders</h2>
                <Link href="/orders" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                  View all orders
                  <ArrowRight className="w-4 h-4 inline ml-1" />
                </Link>
              </div>
              {recentOrdersList.length > 0 ? (
                <div className="space-y-4">
                  {recentOrdersList.map((order: any) => (
                    <div key={order.id} className="modern-card p-5 hover:border-primary-500 transition-all mb-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="text-sm font-semibold text-gray-900">
                              Order #{order.orderNumber || (order.id ? order.id.slice(-8).toUpperCase() : 'N/A')}
                            </span>
                            <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                              order.status === 'DELIVERED' ? 'bg-green-100 text-green-700' :
                              order.status === 'SHIPPED' ? 'bg-blue-100 text-blue-700' :
                              order.status === 'PROCESSING' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-gray-100 text-gray-700'
                            }`}>
                              {order.status}
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 mb-1">
                            Placed on {new Date(order.createdAt).toLocaleDateString('en-US', {
                              month: 'long',
                              day: 'numeric',
                              year: 'numeric'
                            })}
                          </p>
                          <p className="text-xs text-gray-600">
                            Total: <span className="font-semibold">{formatPriceWithDecimals(order.totalAmount || order.total || 0)}</span>
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {order.status === 'DELIVERED' && (
                            <button className="px-3 py-1.5 text-sm border border-gray-300 rounded-md hover:bg-gray-50">
                              Buy again
                            </button>
                          )}
                          <Link
                            href={`/orders/${order.id}`}
                            className="px-3 py-1.5 text-sm border border-gray-300 rounded-md hover:bg-gray-50"
                          >
                            View order
                          </Link>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 pt-3 border-t">
                        {(order.items || []).slice(0, 3).map((item: any, idx: number) => (
                          <div key={idx} className="flex items-center gap-2">
                            <div className="w-16 h-16 bg-gray-100 rounded flex items-center justify-center flex-shrink-0">
                              {item.product?.image ? (
                                <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover rounded" />
                              ) : (
                                <Package className="w-6 h-6 text-gray-400" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">{item.product?.name || 'Product'}</p>
                              <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                            </div>
                          </div>
                        ))}
                        {(order.items || []).length > 3 && (
                          <p className="text-sm text-gray-500">+{(order.items || []).length - 3} more</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Package className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-600 mb-4">You haven't placed any orders yet</p>
                  <Link
                    href="/products"
                    className="inline-block px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
                  >
                    Start Shopping
                  </Link>
                </div>
              )}
            </div>

            {/* Recommended Products - Enhanced Style */}
            <RecommendedProducts products={products || []} isLoading={isLoading} />
          </div>

          {/* Sidebar - Modern Clean Style */}
          <div className="lg:col-span-1 space-y-6">
            {/* Account Summary */}
            <div className="modern-card p-6">
              <h3 className="font-bold text-xl mb-4 text-gray-900">Account Summary</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Orders</span>
                  <span className="font-semibold">{stats?.totalOrders || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Pending Orders</span>
                  <span className="font-semibold text-orange-600">{stats?.pendingOrders || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Cart Items</span>
                  <span className="font-semibold">{stats?.cartItems || 0}</span>
                </div>
              </div>
              <Link
                href="/dashboard/customer/account"
                className="mt-4 block text-sm text-primary-600 hover:text-primary-700 font-medium"
              >
                Manage account
                <ArrowRight className="w-3 h-3 inline ml-1" />
              </Link>
            </div>

            {/* Keep Shopping */}
            <div className="modern-card p-6">
              <h3 className="font-bold text-xl mb-4 text-gray-900">Keep Shopping For</h3>
              <div className="space-y-3">
                {((products || []) as any[]).slice(0, 3).map((product: any) => (
                  <Link
                    key={product.id}
                    href={`/products/${product.id}`}
                    className="flex items-center gap-3 group"
                  >
                    <div className="w-16 h-16 bg-gray-100 rounded flex items-center justify-center flex-shrink-0">
                      {product.image ? (
                        <img src={product.image} alt={product.name} className="w-full h-full object-cover rounded" />
                      ) : (
                        <Package className="w-6 h-6 text-gray-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate group-hover:text-primary-600">{product.name}</p>
                      <p className="text-sm font-semibold text-primary-600">{formatPrice(product.price || 0)}</p>
                    </div>
                  </Link>
                ))}
              </div>
              <Link
                href="/products"
                className="mt-4 block text-sm text-primary-600 hover:text-primary-700 font-medium text-center"
              >
                View all products
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Chatbot */}
      <Chatbot />
    </div>
  )
}

const RecommendedProducts = memo(function RecommendedProducts({ products, isLoading }: { products: any[], isLoading: boolean }) {
  const { data: session } = useSession()
  const recommendedProducts = (products || []).slice(0, 4)

  if (!session || recommendedProducts.length === 0) {
    return null
  }

  return (
    <div className="modern-card p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Recommended for You</h2>
        <Link href="/products" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
          View all
          <ArrowRight className="w-4 h-4 inline ml-1" />
        </Link>
      </div>
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="w-full h-32 bg-gray-200 rounded-lg mb-2"></div>
              <div className="h-4 bg-gray-200 rounded mb-1"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {recommendedProducts.map((product: any) => (
            <Link
              key={product.id}
              href={`/products/${product.id}`}
              className="group"
            >
              <div className="bg-gray-50 rounded-lg overflow-hidden mb-2 aspect-square flex items-center justify-center">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <Package className="w-12 h-12 text-gray-400" />
                )}
              </div>
              <p className="text-sm font-medium line-clamp-2 mb-1 group-hover:text-primary-600">{product.name}</p>
              <div className="flex items-center gap-2 mb-1">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3 h-3 ${
                        i < 4 ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs text-gray-500">(123)</span>
              </div>
              <p className="text-sm font-semibold text-primary-600">{formatPrice(product.price || 0)}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
})

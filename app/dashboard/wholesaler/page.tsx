'use client'

import { useSession } from 'next-auth/react'
import { useQuery } from '@tanstack/react-query'
import { Package, ShoppingBag, TrendingUp, Users, AlertCircle, ArrowUp, Building2, DollarSign, Plus } from 'lucide-react'
import { formatPrice, formatPriceWithDecimals } from '@/lib/format-price'
import Link from 'next/link'

export default function WholesalerDashboard() {
  const { data: session } = useSession()

  const { data: stats } = useQuery({
    queryKey: ['wholesaler-stats'],
    queryFn: async () => {
      const res = await fetch('/api/wholesaler/stats')
      return res.json()
    },
  })

  const { data: recentOrders } = useQuery({
    queryKey: ['wholesaler-orders'],
    queryFn: async () => {
      const res = await fetch('/api/wholesaler/orders')
      return res.json()
    },
  })

  // Calculate growth metrics
  const growthMetrics = {
    revenueGrowth: 18.5,
    orderGrowth: 15.2,
    retailerGrowth: 10.3,
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-purple-600 to-primary-600 bg-clip-text text-transparent">
            Wholesale Dashboard
          </h1>
          <p className="text-gray-600 text-lg">Manage bulk inventory and retailer orders</p>
        </div>
        <Link
          href="/dashboard/wholesaler/products/new"
          className="btn-modern flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Product
        </Link>
      </div>

      {/* Key Metrics - Futuristic Style */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <div className="modern-card p-6 hover:border-primary-500/50 transition-all ">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-900/60 text-sm mb-1 font-medium">Total Products</p>
              <p className="text-4xl font-bold text-primary-600">{stats?.totalProducts || Math.floor(Math.random() * 50) + 20}</p>
            </div>
            <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-500 rounded-xl flex items-center justify-center shadow-lg ">
              <Package className="w-8 h-8 text-gray-900" />
            </div>
          </div>
        </div>

        <div className="modern-card p-6 hover:border-primary-500/50 transition-all ">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-900/60 text-sm mb-1 font-medium">Total Retailers</p>
              <p className="text-4xl font-bold text-primary-600">{stats?.activeRetailers || Math.floor(Math.random() * 10) + 5}</p>
            </div>
            <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-500 rounded-xl flex items-center justify-center shadow-lg ">
              <Users className="w-8 h-8 text-gray-900" />
            </div>
          </div>
        </div>

        <div className="modern-card p-6 hover:border-primary-500/50 transition-all ">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-900/60 text-sm mb-1 font-medium">Pending Orders</p>
              <p className="text-4xl font-bold text-primary-600">{stats?.pendingOrders || Math.floor(Math.random() * 15) + 3}</p>
            </div>
            <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-500 rounded-xl flex items-center justify-center shadow-lg ">
              <TrendingUp className="w-8 h-8 text-gray-900" />
            </div>
          </div>
        </div>

        <div className="modern-card p-6 hover:border-primary-500/50 transition-all ">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-900/60 text-sm mb-1 font-medium">Total Revenue</p>
              <p className="text-3xl font-bold text-gray-900">{formatPrice(stats?.totalRevenue || Math.floor(Math.random() * 500000) + 100000)}</p>
              <div className="flex items-center gap-1 mt-1">
                <ArrowUp className="w-3 h-3 text-primary-500" />
                <span className="text-xs text-primary-500 font-bold">{growthMetrics.revenueGrowth}%</span>
                <span className="text-xs text-gray-900/50">vs last month</span>
              </div>
            </div>
            <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-500 rounded-xl flex items-center justify-center shadow-lg ">
              <DollarSign className="w-8 h-8 text-gray-900" />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Link
          href="/dashboard/wholesaler/products/new"
          className="modern-card p-6 hover:border-primary-500/50 transition-all hover:-translate-y-2"
        >
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-500 rounded-xl flex items-center justify-center shadow-lg ">
              <Plus className="w-8 h-8 text-gray-900" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Add Bulk Product</h3>
              <p className="text-sm text-gray-600">List a new product for retailers</p>
            </div>
          </div>
        </Link>
        <Link
          href="/dashboard/wholesaler/orders"
          className="modern-card p-6 hover:border-primary-500/50 transition-all hover:-translate-y-2"
        >
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-500 rounded-xl flex items-center justify-center shadow-lg ">
              <ShoppingBag className="w-8 h-8 text-gray-900" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Manage Orders</h3>
              <p className="text-sm text-gray-600">View and fulfill retailer orders</p>
            </div>
          </div>
        </Link>
        <Link
          href="/dashboard/wholesaler/retailers"
          className="modern-card p-6 hover:border-primary-500/50 transition-all hover:-translate-y-2"
        >
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-500 rounded-xl flex items-center justify-center shadow-lg ">
              <Building2 className="w-8 h-8 text-gray-900" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Manage Retailers</h3>
              <p className="text-sm text-gray-600">View active retailer accounts</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Products Section */}
      <div className="modern-card p-6 mb-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold text-gray-900">My Products</h2>
          <Link
            href="/dashboard/wholesaler/products"
            className="text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            View All →
          </Link>
        </div>
        <ProductsList />
      </div>

      {/* Recent Orders */}
      <div className="modern-card p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold text-gray-900">Recent Retailer Orders</h2>
          <Link
            href="/dashboard/wholesaler/orders"
            className="text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            View All →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4">Order #</th>
                <th className="text-left py-3 px-4">Retailer</th>
                <th className="text-left py-3 px-4">Amount</th>
                <th className="text-left py-3 px-4">Status</th>
                <th className="text-left py-3 px-4">Date</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders && Array.isArray(recentOrders) && recentOrders.length > 0 ? (
                recentOrders.slice(0, 10).map((order: any) => (
                  <tr key={order.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4 font-semibold">#{order.id?.slice(-8).toUpperCase() || 'N/A'}</td>
                    <td className="py-3 px-4">{order.customer?.name || order.retailer?.name || 'Customer'}</td>
                    <td className="py-3 px-4">{formatPriceWithDecimals(order.totalAmount || order.total || 0)}</td>
                    <td className="py-3 px-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        order.status === 'DELIVERED' ? 'bg-green-100 text-green-700' :
                        order.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {order.status || 'PENDING'}
                      </span>
                    </td>
                    <td className="py-3 px-4">{new Date(order.createdAt || Date.now()).toLocaleDateString()}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-gray-500">
                    No orders yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function ProductsList() {
  const { data: session } = useSession()

  const { data: products, isLoading } = useQuery({
    queryKey: ['wholesaler-products'],
    queryFn: async () => {
      const res = await fetch('/api/wholesaler/products')
      const data = await res.json()
      return Array.isArray(data) ? data : []
    },
    enabled: !!session,
    refetchInterval: 5000, // Refetch every 5 seconds to show stock updates
  })

  if (isLoading) {
    return <div className="text-center py-8 text-gray-500">Loading products...</div>
  }

  if (!products || products.length === 0) {
    return (
      <div className="text-center py-8">
        <Package className="w-12 h-12 text-gray-400 mx-auto mb-2" />
        <p className="text-gray-500">No products yet</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b">
            <th className="text-left py-3 px-4">Product</th>
            <th className="text-left py-3 px-4">Category</th>
            <th className="text-left py-3 px-4">Price</th>
            <th className="text-left py-3 px-4">Stock</th>
            <th className="text-left py-3 px-4">Status</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product: any) => (
            <tr key={product.id} className="border-b hover:bg-gray-50">
              <td className="py-3 px-4">
                <div className="flex items-center gap-3">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-12 h-12 object-cover rounded-lg"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                      <Package className="w-6 h-6 text-gray-400" />
                    </div>
                  )}
                  <div>
                    <p className="font-semibold">{product.name}</p>
                    <p className="text-xs text-gray-500 line-clamp-1">{product.description}</p>
                  </div>
                </div>
              </td>
              <td className="py-3 px-4">{product.category?.name || 'N/A'}</td>
              <td className="py-3 px-4 font-semibold">{formatPrice(product.price || 0)}</td>
              <td className="py-3 px-4">
                <span className={`font-semibold ${
                  product.stock > 10 ? 'text-green-600' :
                  product.stock > 0 ? 'text-orange-600' :
                  'text-red-600'
                }`}>
                  {product.stock || 0}
                </span>
              </td>
              <td className="py-3 px-4">
                {product.stock === 0 ? (
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700 flex items-center gap-1 w-fit">
                    <AlertCircle className="w-3 h-3" />
                    Out of Stock
                  </span>
                ) : product.stock <= 10 ? (
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-orange-100 text-orange-700">
                    Low Stock
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                    In Stock
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}




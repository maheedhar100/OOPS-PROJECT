'use client'

import { useSession } from 'next-auth/react'
import { useQuery } from '@tanstack/react-query'
import { BarChart3, TrendingUp, TrendingDown, DollarSign, ShoppingBag, Package, Users } from 'lucide-react'
import { formatPrice } from '@/lib/format-price'
import { useState } from 'react'

export default function WholesalerAnalyticsPage() {
  const { data: session } = useSession()
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d')

  const { data: analytics, isLoading } = useQuery({
    queryKey: ['wholesaler-analytics', timeRange],
    queryFn: async () => {
      const res = await fetch(`/api/wholesaler/analytics?range=${timeRange}`)
      return res.json()
    },
    enabled: !!session,
  })

  // Mock analytics data for wholesaler
  const mockAnalytics = {
    revenue: {
      current: 2500000,
      previous: 1980000,
      change: 26.3,
    },
    orders: {
      current: 89,
      previous: 72,
      change: 23.6,
    },
    products: {
      current: 68,
      previous: 65,
      change: 4.6,
    },
    retailers: {
      current: 45,
      previous: 38,
      change: 18.4,
    },
    topProducts: [
      { name: 'Basmati Rice 5kg', sales: 450, revenue: 269550 },
      { name: 'Toor Dal 1kg', sales: 380, revenue: 68020 },
      { name: 'Men\'s Cotton T-Shirt Pack', sales: 320, revenue: 191680 },
      { name: 'Organic Honey 500g', sales: 280, revenue: 111720 },
      { name: 'Cashew Nuts 500g', sales: 195, revenue: 155805 },
    ],
    salesByCategory: [
      { category: 'Food & Beverages', sales: 1250, revenue: 850000 },
      { category: 'Clothing', sales: 890, revenue: 680000 },
      { category: 'Electronics', sales: 234, revenue: 1200000 },
      { category: 'Home & Garden', sales: 456, revenue: 320000 },
    ],
  }

  const data = analytics || mockAnalytics

  return (
    <div className="container mx-auto px-6 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Analytics Dashboard</h1>
          <p className="text-gray-600">Track your wholesale sales performance and insights</p>
        </div>
        <select
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value as any)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        >
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
          <option value="90d">Last 90 days</option>
          <option value="1y">Last year</option>
        </select>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
            {data.revenue.change > 0 ? (
              <div className="flex items-center gap-1 text-green-600">
                <TrendingUp className="w-4 h-4" />
                <span className="text-sm font-semibold">+{data.revenue.change}%</span>
              </div>
            ) : (
              <div className="flex items-center gap-1 text-red-600">
                <TrendingDown className="w-4 h-4" />
                <span className="text-sm font-semibold">{data.revenue.change}%</span>
              </div>
            )}
          </div>
          <p className="text-sm text-gray-600 mb-1">Total Revenue</p>
          <p className="text-2xl font-bold text-gray-900">{formatPrice(data.revenue.current)}</p>
          <p className="text-xs text-gray-500 mt-1">vs {formatPrice(data.revenue.previous)} previous period</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <ShoppingBag className="w-6 h-6 text-blue-600" />
            </div>
            {data.orders.change > 0 ? (
              <div className="flex items-center gap-1 text-green-600">
                <TrendingUp className="w-4 h-4" />
                <span className="text-sm font-semibold">+{data.orders.change}%</span>
              </div>
            ) : (
              <div className="flex items-center gap-1 text-red-600">
                <TrendingDown className="w-4 h-4" />
                <span className="text-sm font-semibold">{data.orders.change}%</span>
              </div>
            )}
          </div>
          <p className="text-sm text-gray-600 mb-1">Total Orders</p>
          <p className="text-2xl font-bold text-gray-900">{data.orders.current}</p>
          <p className="text-xs text-gray-500 mt-1">vs {data.orders.previous} previous period</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Package className="w-6 h-6 text-purple-600" />
            </div>
            {data.products.change > 0 ? (
              <div className="flex items-center gap-1 text-green-600">
                <TrendingUp className="w-4 h-4" />
                <span className="text-sm font-semibold">+{data.products.change}%</span>
              </div>
            ) : (
              <div className="flex items-center gap-1 text-red-600">
                <TrendingDown className="w-4 h-4" />
                <span className="text-sm font-semibold">{data.products.change}%</span>
              </div>
            )}
          </div>
          <p className="text-sm text-gray-600 mb-1">Active Products</p>
          <p className="text-2xl font-bold text-gray-900">{data.products.current}</p>
          <p className="text-xs text-gray-500 mt-1">vs {data.products.previous} previous period</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-orange-600" />
            </div>
            {data.retailers.change > 0 ? (
              <div className="flex items-center gap-1 text-green-600">
                <TrendingUp className="w-4 h-4" />
                <span className="text-sm font-semibold">+{data.retailers.change}%</span>
              </div>
            ) : (
              <div className="flex items-center gap-1 text-red-600">
                <TrendingDown className="w-4 h-4" />
                <span className="text-sm font-semibold">{data.retailers.change}%</span>
              </div>
            )}
          </div>
          <p className="text-sm text-gray-600 mb-1">Active Retailers</p>
          <p className="text-2xl font-bold text-gray-900">{data.retailers.current}</p>
          <p className="text-xs text-gray-500 mt-1">vs {data.retailers.previous} previous period</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Top Products */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Top Selling Products</h2>
          <div className="space-y-4">
            {data.topProducts.map((product: any, index: number) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                    <span className="text-sm font-bold text-primary-600">#{index + 1}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{product.name}</p>
                    <p className="text-sm text-gray-500">{product.sales} units sold</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{formatPrice(product.revenue)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sales by Category */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Sales by Category</h2>
          <div className="space-y-4">
            {data.salesByCategory.map((category: any, index: number) => {
              const totalRevenue = data.salesByCategory.reduce((sum: number, c: any) => sum + c.revenue, 0)
              const percentage = (category.revenue / totalRevenue) * 100
              
              return (
                <div key={index}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-gray-900">{category.category}</span>
                    <span className="text-sm text-gray-600">{formatPrice(category.revenue)}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-primary-600 h-2 rounded-full transition-all"
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-gray-500">{category.sales} orders</span>
                    <span className="text-xs text-gray-500">{percentage.toFixed(1)}%</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}


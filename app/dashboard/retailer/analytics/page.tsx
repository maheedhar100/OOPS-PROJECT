'use client'

import { useQuery } from '@tanstack/react-query'
import { useSession } from 'next-auth/react'
import { useState } from 'react'
import { TrendingUp, TrendingDown, DollarSign, ShoppingBag, Package, Users, Calendar, Download, BarChart3, PieChart, LineChart } from 'lucide-react'
import { formatPrice } from '@/lib/format-price'

export default function RetailerAnalyticsPage() {
  const { data: session } = useSession()
  const [timeRange, setTimeRange] = useState<'today' | 'week' | 'month' | 'year'>('month')

  const { data: stats } = useQuery({
    queryKey: ['retailer-stats'],
    queryFn: async () => {
      const res = await fetch('/api/retailer/stats')
      return res.json()
    },
    enabled: !!session,
  })

  // Mock analytics data - in production, fetch from API
  const analyticsData = {
    revenue: {
      today: 12500,
      yesterday: 11800,
      thisWeek: 87500,
      lastWeek: 82000,
      thisMonth: 325000,
      lastMonth: 280000,
      thisYear: 3850000,
      lastYear: 3200000,
    },
    orders: {
      today: 12,
      yesterday: 10,
      thisWeek: 85,
      lastWeek: 78,
      thisMonth: 320,
      lastMonth: 285,
      thisYear: 3850,
      lastYear: 3200,
    },
    topProducts: [
      { name: 'Samsung Galaxy S24 Ultra', sales: 45, revenue: 5624955, growth: 12.5 },
      { name: 'OnePlus 12', sales: 38, revenue: 2469962, growth: 8.3 },
      { name: 'Boat Airdopes 141', sales: 120, revenue: 155880, growth: 15.2 },
      { name: 'Men\'s Cotton T-Shirt Pack', sales: 95, revenue: 56905, growth: 5.7 },
      { name: 'Basmati Rice 5kg', sales: 80, revenue: 47920, growth: 3.2 },
    ],
    salesByCategory: [
      { category: 'Electronics', revenue: 8500000, percentage: 45, orders: 450 },
      { category: 'Clothing', revenue: 4200000, percentage: 22, orders: 680 },
      { category: 'Food & Beverages', revenue: 3800000, percentage: 20, orders: 920 },
      { category: 'Home & Garden', revenue: 2500000, percentage: 13, orders: 320 },
    ],
    dailySales: [
      { day: 'Mon', sales: 12500 },
      { day: 'Tue', sales: 18900 },
      { day: 'Wed', sales: 15200 },
      { day: 'Thu', sales: 22100 },
      { day: 'Fri', sales: 19800 },
      { day: 'Sat', sales: 24500 },
      { day: 'Sun', sales: 19200 },
    ],
  }

  const calculateGrowth = (current: number, previous: number) => {
    if (previous === 0) return 100
    return ((current - previous) / previous) * 100
  }

  const getCurrentValue = (type: 'revenue' | 'orders') => {
    switch (timeRange) {
      case 'today':
        return analyticsData[type].today
      case 'week':
        return analyticsData[type].thisWeek
      case 'month':
        return analyticsData[type].thisMonth
      case 'year':
        return analyticsData[type].thisYear
      default:
        return analyticsData[type].thisMonth
    }
  }

  const getPreviousValue = (type: 'revenue' | 'orders') => {
    switch (timeRange) {
      case 'today':
        return analyticsData[type].yesterday
      case 'week':
        return analyticsData[type].lastWeek
      case 'month':
        return analyticsData[type].lastMonth
      case 'year':
        return analyticsData[type].lastYear
      default:
        return analyticsData[type].lastMonth
    }
  }

  const currentRevenue = getCurrentValue('revenue')
  const previousRevenue = getPreviousValue('revenue')
  const currentOrders = getCurrentValue('orders')
  const previousOrders = getPreviousValue('orders')
  const revenueGrowth = calculateGrowth(currentRevenue, previousRevenue)
  const ordersGrowth = calculateGrowth(currentOrders, previousOrders)

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Analytics & Reports</h1>
          <p className="text-gray-600">Track your sales performance and business insights</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as any)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="year">This Year</option>
          </select>
          <button className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2 text-sm font-medium">
            <Download className="w-4 h-4" />
            Export Report
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">Total Revenue</span>
            <DollarSign className="w-5 h-5 text-primary-600" />
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-2">{formatPrice(currentRevenue)}</p>
          <div className="flex items-center gap-1">
            {revenueGrowth >= 0 ? (
              <>
                <TrendingUp className="w-4 h-4 text-green-600" />
                <span className="text-sm font-semibold text-green-600">
                  {revenueGrowth.toFixed(1)}%
                </span>
              </>
            ) : (
              <>
                <TrendingDown className="w-4 h-4 text-red-600" />
                <span className="text-sm font-semibold text-red-600">
                  {Math.abs(revenueGrowth).toFixed(1)}%
                </span>
              </>
            )}
            <span className="text-xs text-gray-500 ml-1">vs previous period</span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">Total Orders</span>
            <ShoppingBag className="w-5 h-5 text-primary-600" />
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-2">{currentOrders}</p>
          <div className="flex items-center gap-1">
            {ordersGrowth >= 0 ? (
              <>
                <TrendingUp className="w-4 h-4 text-green-600" />
                <span className="text-sm font-semibold text-green-600">
                  {ordersGrowth.toFixed(1)}%
                </span>
              </>
            ) : (
              <>
                <TrendingDown className="w-4 h-4 text-red-600" />
                <span className="text-sm font-semibold text-red-600">
                  {Math.abs(ordersGrowth).toFixed(1)}%
                </span>
              </>
            )}
            <span className="text-xs text-gray-500 ml-1">vs previous period</span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">Average Order Value</span>
            <BarChart3 className="w-5 h-5 text-primary-600" />
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-2">
            {formatPrice(currentRevenue / Math.max(currentOrders, 1))}
          </p>
          <p className="text-xs text-gray-500">Per order</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">Total Products</span>
            <Package className="w-5 h-5 text-primary-600" />
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-2">{stats?.totalProducts || 0}</p>
          <p className="text-xs text-gray-500">Active listings</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        {/* Daily Sales Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <LineChart className="w-5 h-5 text-primary-600" />
              Daily Sales Trend
            </h2>
          </div>
          <div className="space-y-3">
            {analyticsData.dailySales.map((day, index) => {
              const maxSales = Math.max(...analyticsData.dailySales.map(d => d.sales))
              const percentage = (day.sales / maxSales) * 100
              return (
                <div key={index}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">{day.day}</span>
                    <span className="text-sm font-semibold text-gray-900">{formatPrice(day.sales)}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-gradient-to-r from-primary-600 to-secondary-500 h-3 rounded-full transition-all"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Sales by Category */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <PieChart className="w-5 h-5 text-primary-600" />
              Sales by Category
            </h2>
          </div>
          <div className="space-y-4">
            {analyticsData.salesByCategory.map((item, index) => (
              <div key={index}>
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <span className="text-sm font-medium text-gray-700">{item.category}</span>
                    <span className="text-xs text-gray-500 ml-2">({item.orders} orders)</span>
                  </div>
                  <span className="text-sm font-semibold text-gray-900">{formatPrice(item.revenue)}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div
                    className="bg-gradient-to-r from-primary-600 to-secondary-500 h-2.5 rounded-full"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">{item.percentage}% of total sales</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Products */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Top Selling Products</h2>
          <button className="text-sm text-primary-600 hover:text-primary-700 font-medium">
            View All →
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">Rank</th>
                <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">Product</th>
                <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">Units Sold</th>
                <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">Revenue</th>
                <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">Growth</th>
              </tr>
            </thead>
            <tbody>
              {analyticsData.topProducts.map((product, index) => (
                <tr key={index} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary-100 text-primary-700 font-semibold text-sm">
                      {index + 1}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-medium text-gray-900">{product.name}</span>
                  </td>
                  <td className="py-3 px-4 text-gray-600">{product.sales} units</td>
                  <td className="py-3 px-4">
                    <span className="font-semibold text-gray-900">{formatPrice(product.revenue)}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-green-600">
                      <TrendingUp className="w-4 h-4" />
                      {product.growth}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Performance Summary */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-xl border border-primary-200 p-6">
          <h3 className="text-sm font-semibold text-primary-900 mb-4">Conversion Rate</h3>
          <p className="text-3xl font-bold text-primary-600 mb-2">3.2%</p>
          <p className="text-xs text-primary-700">Above industry average</p>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl border border-green-200 p-6">
          <h3 className="text-sm font-semibold text-green-900 mb-4">Customer Satisfaction</h3>
          <p className="text-3xl font-bold text-green-600 mb-2">4.7/5</p>
          <p className="text-xs text-green-700">Based on 320 reviews</p>
        </div>
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl border border-purple-200 p-6">
          <h3 className="text-sm font-semibold text-purple-900 mb-4">Repeat Customers</h3>
          <p className="text-3xl font-bold text-purple-600 mb-2">68%</p>
          <p className="text-xs text-purple-700">Customer retention rate</p>
        </div>
      </div>
    </div>
  )
}


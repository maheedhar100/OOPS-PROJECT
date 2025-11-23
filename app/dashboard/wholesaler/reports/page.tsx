'use client'

import { useQuery } from '@tanstack/react-query'
import { useSession } from 'next-auth/react'
import { FileText, Download, TrendingUp, TrendingDown, DollarSign, ShoppingBag, Calendar } from 'lucide-react'
import { formatPrice, formatPriceWithDecimals } from '@/lib/format-price'
import { useState } from 'react'

export default function ReportsPage() {
  const { data: session } = useSession()
  const [dateRange, setDateRange] = useState<'week' | 'month' | 'year'>('month')

  const { data: reportData, isLoading } = useQuery({
    queryKey: ['wholesaler-reports', dateRange],
    queryFn: async () => {
      const res = await fetch(`/api/wholesaler/reports?range=${dateRange}`)
      if (!res.ok) {
        return {
          totalRevenue: 0,
          totalOrders: 0,
          totalProducts: 0,
          averageOrderValue: 0,
          topProducts: [],
          salesByCategory: [],
          revenueGrowth: 0,
          orderGrowth: 0,
        }
      }
      return res.json()
    },
    enabled: !!session,
  })

  const handleExport = () => {
    // In a real implementation, this would generate and download a PDF/CSV
    alert('Export functionality will be implemented soon')
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2 text-gray-900">Reports & Analytics</h1>
          <p className="text-gray-600">View detailed business reports and insights</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as 'week' | 'month' | 'year')}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="week">Last Week</option>
            <option value="month">Last Month</option>
            <option value="year">Last Year</option>
          </select>
          <button
            onClick={handleExport}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Export Report
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600 text-sm">Total Revenue</p>
            <DollarSign className="w-5 h-5 text-green-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900 mb-1">
            {formatPrice(reportData?.totalRevenue || 0)}
          </p>
          <div className="flex items-center gap-1">
            {reportData?.revenueGrowth && reportData.revenueGrowth >= 0 ? (
              <>
                <TrendingUp className="w-4 h-4 text-green-600" />
                <span className="text-sm text-green-600 font-medium">+{reportData.revenueGrowth}%</span>
              </>
            ) : (
              <>
                <TrendingDown className="w-4 h-4 text-red-600" />
                <span className="text-sm text-red-600 font-medium">{reportData?.revenueGrowth || 0}%</span>
              </>
            )}
            <span className="text-xs text-gray-500">vs previous period</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600 text-sm">Total Orders</p>
            <ShoppingBag className="w-5 h-5 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900 mb-1">
            {reportData?.totalOrders || 0}
          </p>
          <div className="flex items-center gap-1">
            {reportData?.orderGrowth && reportData.orderGrowth >= 0 ? (
              <>
                <TrendingUp className="w-4 h-4 text-green-600" />
                <span className="text-sm text-green-600 font-medium">+{reportData.orderGrowth}%</span>
              </>
            ) : (
              <>
                <TrendingDown className="w-4 h-4 text-red-600" />
                <span className="text-sm text-red-600 font-medium">{reportData?.orderGrowth || 0}%</span>
              </>
            )}
            <span className="text-xs text-gray-500">vs previous period</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600 text-sm">Average Order Value</p>
            <TrendingUp className="w-5 h-5 text-purple-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {formatPrice(reportData?.averageOrderValue || 0)}
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600 text-sm">Active Products</p>
            <FileText className="w-5 h-5 text-orange-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {reportData?.totalProducts || 0}
          </p>
        </div>
      </div>

      {/* Top Products */}
      {reportData?.topProducts && reportData.topProducts.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Top Selling Products</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">Product</th>
                  <th className="text-left py-3 px-4">Quantity Sold</th>
                  <th className="text-left py-3 px-4">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {reportData.topProducts.map((product: any, index: number) => (
                  <tr key={product.id || index} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4 font-semibold">{product.name || 'Product'}</td>
                    <td className="py-3 px-4">{product.quantity || 0}</td>
                    <td className="py-3 px-4">{formatPrice(product.revenue || 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sales by Category */}
      {reportData?.salesByCategory && reportData.salesByCategory.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-4">Sales by Category</h2>
          <div className="space-y-4">
            {reportData.salesByCategory.map((category: any, index: number) => (
              <div key={category.id || index} className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-gray-900">{category.name || 'Category'}</span>
                    <span className="text-sm text-gray-600">{formatPrice(category.revenue || 0)}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-primary-600 h-2 rounded-full"
                      style={{
                        width: `${Math.min((category.revenue / (reportData.totalRevenue || 1)) * 100, 100)}%`,
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {isLoading && (
        <div className="text-center py-12 text-gray-500">Loading reports...</div>
      )}

      {!isLoading && (!reportData || (reportData.totalOrders === 0 && reportData.totalRevenue === 0)) && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 mb-2">No data available for this period</p>
          <p className="text-sm text-gray-400">Reports will be generated as you receive orders</p>
        </div>
      )}
    </div>
  )
}


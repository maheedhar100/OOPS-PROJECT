'use client'

import { useSession } from 'next-auth/react'
import { useQuery } from '@tanstack/react-query'
import { FileText, Download, Calendar, TrendingUp, DollarSign } from 'lucide-react'
import { formatPrice } from '@/lib/format-price'
import { useState } from 'react'
import toast from 'react-hot-toast'

export default function RetailerReportsPage() {
  const { data: session } = useSession()
  const [reportType, setReportType] = useState<'sales' | 'products' | 'customers' | 'inventory'>('sales')
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d' | 'custom'>('30d')

  const { data: report, isLoading } = useQuery({
    queryKey: ['retailer-report', reportType, dateRange],
    queryFn: async () => {
      // In production, fetch from API
      return {
        sales: {
          totalRevenue: 125000,
          totalOrders: 145,
          averageOrderValue: 862,
          topProducts: [
            { name: 'Samsung Galaxy S24 Ultra', sales: 45, revenue: 5624550 },
            { name: 'OnePlus 12', sales: 38, revenue: 2469962 },
          ],
        },
        products: {
          totalProducts: 68,
          activeProducts: 65,
          outOfStock: 3,
          lowStock: 8,
        },
        customers: {
          totalCustomers: 234,
          newCustomers: 36,
          returningCustomers: 198,
          averageOrderValue: 862,
        },
        inventory: {
          totalValue: 12500000,
          totalItems: 4567,
          lowStockItems: 8,
          outOfStockItems: 3,
        },
      }
    },
    enabled: !!session,
  })

  const handleExport = () => {
    toast.success('Report exported successfully')
  }

  return (
    <div className="container mx-auto px-6 py-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Reports</h1>
          <p className="text-gray-600">Generate and download business reports</p>
        </div>
        <button
          onClick={handleExport}
          className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          Export Report
        </button>
      </div>

      {/* Report Type Selector */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { id: 'sales', label: 'Sales Report', icon: DollarSign },
          { id: 'products', label: 'Products Report', icon: FileText },
          { id: 'customers', label: 'Customers Report', icon: TrendingUp },
          { id: 'inventory', label: 'Inventory Report', icon: Calendar },
        ].map((type) => {
          const Icon = type.icon
          return (
            <button
              key={type.id}
              onClick={() => setReportType(type.id as any)}
              className={`p-4 rounded-lg border-2 transition-colors ${
                reportType === type.id
                  ? 'border-primary-600 bg-primary-50'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <Icon className={`w-6 h-6 mb-2 ${reportType === type.id ? 'text-primary-600' : 'text-gray-400'}`} />
              <p className={`font-semibold ${reportType === type.id ? 'text-primary-600' : 'text-gray-700'}`}>
                {type.label}
              </p>
            </button>
          )
        })}
      </div>

      {/* Date Range */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex items-center gap-4">
          <label className="font-semibold text-gray-700">Date Range:</label>
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as any)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="custom">Custom Range</option>
          </select>
        </div>
      </div>

      {/* Report Content */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            <p className="mt-4 text-gray-500">Generating report...</p>
          </div>
        ) : (
          <div>
            {reportType === 'sales' && report?.sales && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Sales Report</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-1">Total Revenue</p>
                    <p className="text-2xl font-bold text-gray-900">{formatPrice(report.sales.totalRevenue)}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-1">Total Orders</p>
                    <p className="text-2xl font-bold text-gray-900">{report.sales.totalOrders}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-1">Average Order Value</p>
                    <p className="text-2xl font-bold text-gray-900">₹{report.sales.averageOrderValue}</p>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Products</h3>
                  <div className="space-y-2">
                    {report.sales.topProducts.map((product: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-semibold text-gray-900">{product.name}</p>
                          <p className="text-sm text-gray-500">{product.sales} units sold</p>
                        </div>
                        <p className="font-semibold text-gray-900">{formatPrice(product.revenue)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {reportType === 'products' && report?.products && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Products Report</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-1">Total Products</p>
                    <p className="text-2xl font-bold text-gray-900">{report.products.totalProducts}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-1">Active Products</p>
                    <p className="text-2xl font-bold text-green-600">{report.products.activeProducts}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-1">Out of Stock</p>
                    <p className="text-2xl font-bold text-red-600">{report.products.outOfStock}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-1">Low Stock</p>
                    <p className="text-2xl font-bold text-orange-600">{report.products.lowStock}</p>
                  </div>
                </div>
              </div>
            )}

            {reportType === 'customers' && report?.customers && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Customers Report</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-1">Total Customers</p>
                    <p className="text-2xl font-bold text-gray-900">{report.customers.totalCustomers}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-1">New Customers</p>
                    <p className="text-2xl font-bold text-green-600">{report.customers.newCustomers}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-1">Returning Customers</p>
                    <p className="text-2xl font-bold text-blue-600">{report.customers.returningCustomers}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-1">Average Order Value</p>
                    <p className="text-2xl font-bold text-gray-900">₹{report.customers.averageOrderValue}</p>
                  </div>
                </div>
              </div>
            )}

            {reportType === 'inventory' && report?.inventory && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Inventory Report</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-1">Total Inventory Value</p>
                    <p className="text-2xl font-bold text-gray-900">{formatPrice(report.inventory.totalValue)}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-1">Total Items</p>
                    <p className="text-2xl font-bold text-gray-900">{report.inventory.totalItems}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-1">Low Stock Items</p>
                    <p className="text-2xl font-bold text-orange-600">{report.inventory.lowStockItems}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-1">Out of Stock Items</p>
                    <p className="text-2xl font-bold text-red-600">{report.inventory.outOfStockItems}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}



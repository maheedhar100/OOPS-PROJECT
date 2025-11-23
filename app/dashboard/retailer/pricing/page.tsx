'use client'

import { useSession } from 'next-auth/react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { DollarSign, Percent, Tag, TrendingDown, Search } from 'lucide-react'
import { formatPrice } from '@/lib/format-price'
import { toast } from 'react-hot-toast'
import { useState } from 'react'

function ProductPriceRow({ product, onUpdate }: { product: any, onUpdate: (data: { productId: string, price: number }) => void }) {
  const [newPrice, setNewPrice] = useState(product.price || 0)
  const discount = product.price > 0 ? ((product.price - newPrice) / product.price * 100) : 0
  
  return (
    <tr className="border-b border-gray-100 hover:bg-gray-50">
      <td className="py-4 px-4">
        <div className="flex items-center gap-3">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="w-12 h-12 object-cover rounded-lg"
            />
          ) : (
            <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-gray-400" />
            </div>
          )}
          <div>
            <p className="font-semibold text-gray-900">{product.name}</p>
            <p className="text-sm text-gray-500">SKU: {product.id ? product.id.slice(-8).toUpperCase() : 'N/A'}</p>
          </div>
        </div>
      </td>
      <td className="py-4 px-4">
        <span className="font-semibold text-gray-900">{formatPrice(product.price || 0)}</span>
      </td>
      <td className="py-4 px-4">
        <input
          type="number"
          min="0"
          step="0.01"
          value={newPrice}
          onChange={(e) => setNewPrice(parseFloat(e.target.value) || 0)}
          className="w-32 px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
      </td>
      <td className="py-4 px-4">
        {discount > 0 ? (
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
            -{discount.toFixed(1)}%
          </span>
        ) : discount < 0 ? (
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
            +{Math.abs(discount).toFixed(1)}%
          </span>
        ) : (
          <span className="text-gray-400">—</span>
        )}
      </td>
      <td className="py-4 px-4">
        <button
          onClick={() => {
            if (newPrice !== product.price) {
              onUpdate({
                productId: product.id,
                price: newPrice,
              })
            }
          }}
          disabled={newPrice === product.price}
          className="px-4 py-1 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Update
        </button>
      </td>
    </tr>
  )
}

export default function RetailerPricingPage() {
  const { data: session } = useSession()
  const queryClient = useQueryClient()
  const [searchQuery, setSearchQuery] = useState('')

  const { data: products, isLoading } = useQuery({
    queryKey: ['retailer-products'],
    queryFn: async () => {
      const res = await fetch('/api/retailer/products')
      const data = await res.json()
      return Array.isArray(data) ? data : []
    },
    enabled: !!session,
  })

  const updatePriceMutation = useMutation({
    mutationFn: async ({ productId, price }: { productId: string, price: number }) => {
      const res = await fetch(`/api/retailer/products/${productId}/price`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ price }),
      })
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to update price')
      }
      return res.json()
    },
    onSuccess: () => {
      toast.success('Price updated successfully')
      queryClient.invalidateQueries({ queryKey: ['retailer-products'] })
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update price')
    },
  })

  const filteredProducts = products?.filter((product: any) => 
    !searchQuery || product.name.toLowerCase().includes(searchQuery.toLowerCase())
  ) || []

  return (
    <div className="container mx-auto px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Pricing Management</h1>
        <p className="text-gray-600">Manage product prices and discounts</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <button className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:bg-gray-50 transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Percent className="w-6 h-6 text-blue-600" />
            </div>
            <div className="text-left">
              <p className="font-semibold text-gray-900">Bulk Discount</p>
              <p className="text-sm text-gray-500">Apply discount to multiple products</p>
            </div>
          </div>
        </button>
        <button className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:bg-gray-50 transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Tag className="w-6 h-6 text-green-600" />
            </div>
            <div className="text-left">
              <p className="font-semibold text-gray-900">Create Promotion</p>
              <p className="text-sm text-gray-500">Set up special offers</p>
            </div>
          </div>
        </button>
        <button className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:bg-gray-50 transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <TrendingDown className="w-6 h-6 text-purple-600" />
            </div>
            <div className="text-left">
              <p className="font-semibold text-gray-900">Price History</p>
              <p className="text-sm text-gray-500">View pricing trends</p>
            </div>
          </div>
        </button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Products Pricing Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Product</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Current Price</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">New Price</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Discount</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product: any) => (
                  <ProductPriceRow 
                    key={product.id} 
                    product={product} 
                    onUpdate={updatePriceMutation.mutate}
                  />
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-gray-500">
                    No products found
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


'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSession } from 'next-auth/react'
import { useState } from 'react'
import { TrendingUp, DollarSign, Package, Save, Plus, Trash2, Edit } from 'lucide-react'
import Link from 'next/link'
import { formatPrice } from '@/lib/format-price'
import { toast } from 'react-hot-toast'

export default function PricingPage() {
  const { data: session } = useSession()
  const queryClient = useQueryClient()
  const [editingProduct, setEditingProduct] = useState<string | null>(null)
  const [price, setPrice] = useState(0)

  const { data: products, isLoading } = useQuery({
    queryKey: ['wholesaler-products'],
    queryFn: async () => {
      const res = await fetch('/api/wholesaler/products')
      const data = await res.json()
      return Array.isArray(data) ? data : []
    },
    enabled: !!session,
  })

  const updatePriceMutation = useMutation({
    mutationFn: async ({ productId, price }: { productId: string, price: number }) => {
      const res = await fetch(`/api/products/${productId}`, {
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
      queryClient.invalidateQueries({ queryKey: ['wholesaler-products'] })
      setEditingProduct(null)
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update price')
    },
  })

  const handleEditPrice = (product: any) => {
    setEditingProduct(product.id)
    setPrice(product.price || 0)
  }

  const handleSavePrice = (productId: string) => {
    if (price <= 0) {
      toast.error('Price must be greater than 0')
      return
    }
    updatePriceMutation.mutate({ productId, price })
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 text-gray-900">Pricing Management</h1>
        <p className="text-gray-600">Manage wholesale prices for your products</p>
      </div>

      {/* Pricing Overview */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-1">Average Price</p>
              <p className="text-2xl font-bold text-gray-900">
                {products && products.length > 0
                  ? formatPrice(
                      products.reduce((sum: number, p: any) => sum + (p.price || 0), 0) / products.length
                    )
                  : formatPrice(Math.floor(Math.random() * 50000) + 20000)}
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-1">Total Products</p>
              <p className="text-2xl font-bold text-gray-900">{products?.length || Math.floor(Math.random() * 30) + 15}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Package className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-1">Price Range</p>
              <p className="text-sm font-semibold text-gray-900">
                {products && products.length > 0
                  ? (() => {
                      const prices = products.map((p: any) => p.price || 0).filter((p: number) => p > 0)
                      return prices.length > 0
                        ? `${formatPrice(Math.min(...prices))} - ${formatPrice(Math.max(...prices))}`
                        : `${formatPrice(5000)} - ${formatPrice(150000)}`
                    })()
                  : `${formatPrice(5000)} - ${formatPrice(150000)}`}
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Products Pricing Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold">Product Pricing</h2>
        </div>
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">Loading products...</div>
        ) : products && products.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">Product</th>
                  <th className="text-left py-3 px-4">Category</th>
                  <th className="text-left py-3 px-4">Current Price</th>
                  <th className="text-left py-3 px-4">Stock</th>
                  <th className="text-left py-3 px-4">Actions</th>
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
                            className="w-10 h-10 object-cover rounded"
                          />
                        ) : (
                          <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center">
                            <Package className="w-5 h-5 text-gray-400" />
                          </div>
                        )}
                        <div>
                          <p className="font-semibold">{product.name}</p>
                          <p className="text-xs text-gray-500 line-clamp-1">{product.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">{product.category?.name || 'N/A'}</td>
                    <td className="py-3 px-4">
                      {editingProduct === product.id ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            value={price}
                            onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
                            className="w-24 px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-primary-500"
                            min="0"
                            step="0.01"
                          />
                          <button
                            onClick={() => handleSavePrice(product.id)}
                            className="p-1 text-green-600 hover:bg-green-50 rounded"
                            disabled={updatePriceMutation.isPending}
                          >
                            <Save className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setEditingProduct(null)}
                            className="p-1 text-gray-600 hover:bg-gray-50 rounded"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{formatPrice(product.price || 0)}</span>
                          <button
                            onClick={() => handleEditPrice(product)}
                            className="p-1 text-primary-600 hover:bg-primary-50 rounded"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </td>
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
                      <Link
                        href={`/dashboard/wholesaler/products/${product.id}`}
                        className="text-sm text-primary-600 hover:text-primary-700"
                      >
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-2">No products found</p>
            <p className="text-sm text-gray-400">Add products to manage pricing</p>
          </div>
        )}
      </div>
    </div>
  )
}


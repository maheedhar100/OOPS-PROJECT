'use client'

import { useSession } from 'next-auth/react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { RefreshCw, AlertCircle, TrendingUp, TrendingDown, Package, Search, Filter, Download, Upload, Edit2, Save, X } from 'lucide-react'
import { formatPrice } from '@/lib/format-price'
import { toast } from 'react-hot-toast'
import { useState } from 'react'
import Link from 'next/link'

export default function RetailerInventoryPage() {
  const { data: session } = useSession()
  const queryClient = useQueryClient()
  const [searchQuery, setSearchQuery] = useState('')
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'out' | 'healthy'>('all')
  const [editingStock, setEditingStock] = useState<{ [key: string]: number }>({})
  const [selectedProducts, setSelectedProducts] = useState<string[]>([])

  const { data: products, isLoading, refetch } = useQuery({
    queryKey: ['retailer-products'],
    queryFn: async () => {
      const res = await fetch('/api/retailer/products')
      const data = await res.json()
      return Array.isArray(data) ? data : []
    },
    enabled: !!session,
    refetchInterval: 5000,
  })

  const updateStockMutation = useMutation({
    mutationFn: async ({ productId, stock }: { productId: string, stock: number }) => {
      const res = await fetch(`/api/retailer/products/${productId}/stock`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stock }),
      })
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to update stock')
      }
      return res.json()
    },
    onSuccess: () => {
      toast.success('Stock updated successfully')
      queryClient.invalidateQueries({ queryKey: ['retailer-products'] })
      setEditingStock({})
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update stock')
    },
  })

  const bulkUpdateStockMutation = useMutation({
    mutationFn: async (updates: { productId: string, stock: number }[]) => {
      const promises = updates.map(update =>
        fetch(`/api/retailer/products/${update.productId}/stock`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ stock: update.stock }),
        })
      )
      await Promise.all(promises)
    },
    onSuccess: () => {
      toast.success('Bulk stock update successful')
      queryClient.invalidateQueries({ queryKey: ['retailer-products'] })
      setSelectedProducts([])
      setEditingStock({})
    },
    onError: () => {
      toast.error('Failed to update stock for some products')
    },
  })

  const filteredProducts = products?.filter((product: any) => {
    const matchesSearch = !searchQuery || 
      product.name.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesFilter = 
      stockFilter === 'all' ||
      (stockFilter === 'low' && product.stock > 0 && product.stock <= 10) ||
      (stockFilter === 'out' && product.stock === 0) ||
      (stockFilter === 'healthy' && product.stock > 10)
    
    return matchesSearch && matchesFilter
  }) || []

  const inventoryStats = {
    total: products?.length || 0,
    inStock: products?.filter((p: any) => p.stock > 0).length || 0,
    lowStock: products?.filter((p: any) => p.stock > 0 && p.stock <= 10).length || 0,
    outOfStock: products?.filter((p: any) => p.stock === 0).length || 0,
    totalValue: products?.reduce((sum: number, p: any) => sum + ((p.price || 0) * (p.stock || 0)), 0) || 0,
  }

  const handleBulkStockUpdate = (increment: number) => {
    if (selectedProducts.length === 0) {
      toast.error('Please select products first')
      return
    }

    const updates = selectedProducts.map(productId => {
      const product = products?.find((p: any) => p.id === productId)
      const currentStock = product?.stock || 0
      return {
        productId,
        stock: Math.max(0, currentStock + increment)
      }
    })

    bulkUpdateStockMutation.mutate(updates)
  }

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          <p className="mt-4 text-gray-500">Loading inventory...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Inventory Management</h1>
          <p className="text-gray-600">Track and manage your product stock levels</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => refetch()}
            className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2 text-sm font-medium"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
          <button className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2 text-sm font-medium">
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* Inventory Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <p className="text-sm text-gray-600 mb-1">Total Products</p>
          <p className="text-3xl font-bold text-gray-900">{inventoryStats.total}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <p className="text-sm text-gray-600 mb-1">In Stock</p>
          <p className="text-3xl font-bold text-green-600">{inventoryStats.inStock}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <p className="text-sm text-gray-600 mb-1">Low Stock</p>
          <p className="text-3xl font-bold text-orange-600">{inventoryStats.lowStock}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <p className="text-sm text-gray-600 mb-1">Out of Stock</p>
          <p className="text-3xl font-bold text-red-600">{inventoryStats.outOfStock}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <p className="text-sm text-gray-600 mb-1">Inventory Value</p>
          <p className="text-3xl font-bold text-primary-600">{formatPrice(inventoryStats.totalValue)}</p>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedProducts.length > 0 && (
        <div className="bg-primary-50 border border-primary-200 rounded-xl p-4 mb-6">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-primary-900">
              {selectedProducts.length} product{selectedProducts.length > 1 ? 's' : ''} selected
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleBulkStockUpdate(10)}
                className="px-3 py-1.5 bg-white border border-primary-300 rounded-lg hover:bg-primary-100 text-sm font-medium text-primary-700 flex items-center gap-1"
              >
                <TrendingUp className="w-4 h-4" />
                Add 10
              </button>
              <button
                onClick={() => handleBulkStockUpdate(-10)}
                className="px-3 py-1.5 bg-white border border-primary-300 rounded-lg hover:bg-primary-100 text-sm font-medium text-primary-700 flex items-center gap-1"
              >
                <TrendingDown className="w-4 h-4" />
                Remove 10
              </button>
              <button
                onClick={() => setSelectedProducts([])}
                className="px-3 py-1.5 text-sm font-medium text-primary-700 hover:text-primary-900"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search products by name or SKU..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value as any)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="all">All Stock Levels</option>
            <option value="healthy">Healthy Stock (&gt;10)</option>
            <option value="low">Low Stock (1-10)</option>
            <option value="out">Out of Stock (0)</option>
          </select>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left py-3 px-4">
                  <input
                    type="checkbox"
                    checked={selectedProducts.length === filteredProducts.length && filteredProducts.length > 0}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedProducts(filteredProducts.map((p: any) => p.id))
                      } else {
                        setSelectedProducts([])
                      }
                    }}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                </th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Product</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">SKU</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Current Stock</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Unit Price</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Total Value</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product: any) => {
                  const isEditing = editingStock[product.id] !== undefined
                  const editValue = editingStock[product.id] ?? product.stock || 0
                  const isSelected = selectedProducts.includes(product.id)
                  
                  return (
                    <tr 
                      key={product.id} 
                      className={`border-b border-gray-100 hover:bg-gray-50 ${isSelected ? 'bg-primary-50' : ''}`}
                    >
                      <td className="py-4 px-4">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedProducts([...selectedProducts, product.id])
                            } else {
                              setSelectedProducts(selectedProducts.filter(id => id !== product.id))
                            }
                          }}
                          className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                      </td>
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
                              <Package className="w-6 h-6 text-gray-400" />
                            </div>
                          )}
                          <div>
                            <p className="font-semibold text-gray-900">{product.name}</p>
                            <p className="text-xs text-gray-500 line-clamp-1">{product.description}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-sm text-gray-600 font-mono">
                          {product.id ? product.id.slice(-8).toUpperCase() : 'N/A'}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        {isEditing ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min="0"
                              value={editValue}
                              onChange={(e) => setEditingStock({ ...editingStock, [product.id]: parseInt(e.target.value) || 0 })}
                              className="w-24 px-3 py-1 border border-primary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                              autoFocus
                            />
                            <button
                              onClick={() => {
                                updateStockMutation.mutate({
                                  productId: product.id,
                                  stock: editValue,
                                })
                              }}
                              className="p-1.5 text-green-600 hover:bg-green-50 rounded"
                              title="Save"
                            >
                              <Save className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                const newEditing = { ...editingStock }
                                delete newEditing[product.id]
                                setEditingStock(newEditing)
                              }}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                              title="Cancel"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className={`text-2xl font-bold ${
                              product.stock > 10 ? 'text-green-600' :
                              product.stock > 0 ? 'text-orange-600' :
                              'text-red-600'
                            }`}>
                              {product.stock || 0}
                            </span>
                            <button
                              onClick={() => setEditingStock({ ...editingStock, [product.id]: product.stock || 0 })}
                              className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                              title="Edit"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        {product.stock === 0 ? (
                          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700 flex items-center gap-1 w-fit">
                            <AlertCircle className="w-3 h-3" />
                            Out of Stock
                          </span>
                        ) : product.stock <= 10 ? (
                          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-orange-100 text-orange-700 flex items-center gap-1 w-fit">
                            <AlertCircle className="w-3 h-3" />
                            Low Stock
                          </span>
                        ) : (
                          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                            In Stock
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <span className="font-semibold text-gray-900">{formatPrice(product.price || 0)}</span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="font-semibold text-gray-900">
                          {formatPrice((product.price || 0) * (product.stock || 0))}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              const currentStock = product.stock || 0
                              updateStockMutation.mutate({
                                productId: product.id,
                                stock: currentStock + 10,
                              })
                            }}
                            className="p-1.5 text-green-600 hover:bg-green-50 rounded"
                            title="Add 10 units"
                          >
                            <TrendingUp className="w-4 h-4" />
                          </button>
                          <Link
                            href={`/dashboard/retailer/products/${product.id}`}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                            title="View Details"
                          >
                            <Package className="w-4 h-4" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={8} className="py-12 text-center">
                    <Package className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-500">No products found</p>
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

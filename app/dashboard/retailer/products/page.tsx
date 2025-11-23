'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSession } from 'next-auth/react'
import { useState } from 'react'
import { Package, Plus, Edit, Trash2, Search, Filter, MoreVertical, Eye, AlertCircle, ShoppingBag, X } from 'lucide-react'
import { formatPrice } from '@/lib/format-price'
import { toast } from 'react-hot-toast'
import Link from 'next/link'

export default function RetailerProductsPage() {
  const { data: session } = useSession()
  const queryClient = useQueryClient()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [stockFilter, setStockFilter] = useState<'all' | 'in-stock' | 'low-stock' | 'out-of-stock'>('all')

  const { data: products, isLoading } = useQuery({
    queryKey: ['retailer-products'],
    queryFn: async () => {
      const res = await fetch('/api/retailer/products')
      const data = await res.json()
      return Array.isArray(data) ? data : []
    },
    enabled: !!session,
  })

  const deleteProductMutation = useMutation({
    mutationFn: async (productId: string) => {
      const res = await fetch(`/api/retailer/products/${productId}`, {
        method: 'DELETE',
      })
      if (!res.ok) throw new Error('Failed to delete product')
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['retailer-products'] })
      toast.success('Product deleted successfully')
    },
    onError: () => {
      toast.error('Failed to delete product')
    },
  })

  const filteredProducts = products?.filter((product: any) => {
    const matchesSearch = product.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = !selectedCategory || product.categoryId === selectedCategory
    const matchesStock = 
      stockFilter === 'all' ||
      (stockFilter === 'in-stock' && product.stock > 10) ||
      (stockFilter === 'low-stock' && product.stock > 0 && product.stock <= 10) ||
      (stockFilter === 'out-of-stock' && product.stock === 0)
    
    return matchesSearch && matchesCategory && matchesStock
  }) || []

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Products</h1>
          <p className="text-gray-600 mt-1">Add, edit, and manage your product listings</p>
        </div>
        <div className="flex gap-3">
          <ProxyProductsButton />
          <Link
            href="/dashboard/retailer/products/new"
            className="px-4 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Product
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="grid md:grid-cols-3 gap-4">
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
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="">All Categories</option>
            <option value="1">Electronics</option>
            <option value="2">Clothing</option>
            <option value="3">Food & Beverages</option>
            <option value="4">Home & Garden</option>
          </select>
          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value as any)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="all">All Stock Status</option>
            <option value="in-stock">In Stock</option>
            <option value="low-stock">Low Stock</option>
            <option value="out-of-stock">Out of Stock</option>
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">Loading products...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-8 text-center">
            <Package className="w-12 h-12 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-500">No products found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">Product</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">Category</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">Price</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">Stock</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product: any) => (
                  <tr key={product.id} className="border-b hover:bg-gray-50">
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
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-gray-900">{product.name}</p>
                            {(product as any).isProxyProduct && (
                              <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold flex items-center gap-1">
                                <ShoppingBag className="w-3 h-3" />
                                Proxy
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 line-clamp-1">{product.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-600">
                      {product.category?.name || 'N/A'}
                    </td>
                    <td className="py-4 px-4">
                      <span className="font-semibold text-gray-900">{formatPrice(product.price || 0)}</span>
                    </td>
                    <td className="py-4 px-4">
                      {(product as any).isProxyProduct ? (
                        <span className="text-sm text-blue-600 font-medium">Via Wholesaler</span>
                      ) : (
                        <span className={`font-semibold ${
                          product.stock > 10 ? 'text-green-600' :
                          product.stock > 0 ? 'text-orange-600' :
                          'text-red-600'
                        }`}>
                          {product.stock || 0}
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      {product.stock === 0 ? (
                        <span className="px-2 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700 flex items-center gap-1 w-fit">
                          <AlertCircle className="w-3 h-3" />
                          Out of Stock
                        </span>
                      ) : product.stock <= 10 ? (
                        <span className="px-2 py-1 rounded-full text-xs font-semibold bg-orange-100 text-orange-700">
                          Low Stock
                        </span>
                      ) : (
                        <span className="px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                          In Stock
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/products/${product.id}`}
                          className="p-2 text-gray-600 hover:text-primary-600 hover:bg-gray-100 rounded-lg"
                          title="View"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <Link
                          href={`/dashboard/retailer/products/${product.id}/edit`}
                          className="p-2 text-gray-600 hover:text-blue-600 hover:bg-gray-100 rounded-lg"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => {
                            if (confirm('Are you sure you want to delete this product?')) {
                              deleteProductMutation.mutate(product.id)
                            }
                          }}
                          className="p-2 text-gray-600 hover:text-red-600 hover:bg-gray-100 rounded-lg"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="mt-4 text-sm text-gray-600">
        Showing {filteredProducts.length} of {products?.length || 0} products
      </div>
    </div>
  )
}

// Proxy Products Button Component
function ProxyProductsButton() {
  const [isOpen, setIsOpen] = useState(false)
  const queryClient = useQueryClient()
  
  const { data: wholesalerProducts, isLoading } = useQuery({
    queryKey: ['wholesaler-products-for-proxy'],
    queryFn: async () => {
      const res = await fetch('/api/retailer/proxy-products')
      const data = await res.json()
      return Array.isArray(data) ? data : []
    },
    enabled: isOpen,
  })

  const addProxyMutation = useMutation({
    mutationFn: async ({ productId, wholesalerId }: { productId: string; wholesalerId: string }) => {
      const res = await fetch('/api/retailer/proxy-products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, wholesalerId }),
      })
      if (!res.ok) throw new Error('Failed to add proxy product')
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['retailer-products'] })
      toast.success('Proxy product added successfully!')
      setIsOpen(false)
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to add proxy product')
    },
  })

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center gap-2"
      >
        <ShoppingBag className="w-5 h-5" />
        Add from Wholesaler
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-2xl font-bold">Add Products from Wholesalers</h2>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6">
              {isLoading ? (
                <div className="text-center py-8">Loading wholesaler products...</div>
              ) : wholesalerProducts && wholesalerProducts.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-4">
                  {wholesalerProducts.map((product: any) => (
                    <div key={product.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-semibold text-lg">{product.name}</h3>
                        <span className="text-sm text-blue-600 font-medium">₹{formatPrice(product.price)}</span>
                      </div>
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.description}</p>
                      <div className="flex items-center justify-between">
                        <span className={`text-xs px-2 py-1 rounded ${
                          product.stock > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {product.stock > 0 ? `Stock: ${product.stock}` : 'Out of Stock'}
                        </span>
                        <button
                          onClick={() => {
                            // Get wholesaler ID from product
                            const wholesalerId = product.shop?.wholesalerId || 
                                                 product.shop?.wholesaler?.id || 
                                                 product.wholesalerId
                            
                            if (!wholesalerId) {
                              toast.error('Unable to identify wholesaler for this product')
                              return
                            }
                            
                            addProxyMutation.mutate({
                              productId: product.id,
                              wholesalerId: wholesalerId
                            })
                          }}
                          disabled={addProxyMutation.isPending}
                          className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:opacity-50"
                        >
                          {addProxyMutation.isPending ? 'Adding...' : 'Add as Proxy'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No wholesaler products available
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

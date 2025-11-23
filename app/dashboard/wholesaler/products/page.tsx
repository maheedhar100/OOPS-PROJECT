'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSession } from 'next-auth/react'
import { useState } from 'react'
import { Package, Plus, Edit, Trash2, Search, Filter, Eye, AlertCircle, Building2, Upload, X } from 'lucide-react'
import { formatPrice } from '@/lib/format-price'
import { toast } from 'react-hot-toast'
import Link from 'next/link'

export default function WholesalerProductsPage() {
  const { data: session } = useSession()
  const queryClient = useQueryClient()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [stockFilter, setStockFilter] = useState<'all' | 'in-stock' | 'low-stock' | 'out-of-stock'>('all')

  const { data: products, isLoading } = useQuery({
    queryKey: ['wholesaler-products'],
    queryFn: async () => {
      const res = await fetch('/api/wholesaler/products')
      const data = await res.json()
      return Array.isArray(data) ? data : []
    },
    enabled: !!session,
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
          <h1 className="text-2xl font-bold text-gray-900">Bulk Product Management</h1>
          <p className="text-gray-600 mt-1">Manage your wholesale inventory for retailers</p>
        </div>
        <div className="flex items-center gap-3">
          <BulkUploadButton />
          <Link
            href="/dashboard/wholesaler/products/new"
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
                  <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">Wholesale Price</th>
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
                          <p className="font-semibold text-gray-900">{product.name}</p>
                          <p className="text-xs text-gray-500 line-clamp-1">{product.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-600">
                      {product.category?.name || 'N/A'}
                    </td>
                    <td className="py-4 px-4">
                      <span className="font-semibold text-gray-900">{formatPrice(product.price || 0)}</span>
                      <p className="text-xs text-gray-500">Bulk pricing</p>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`font-semibold ${
                        product.stock > 10 ? 'text-green-600' :
                        product.stock > 0 ? 'text-orange-600' :
                        'text-red-600'
                      }`}>
                        {product.stock || 0}
                      </span>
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
                          href={`/dashboard/wholesaler/products/${product.id}/edit`}
                          className="p-2 text-gray-600 hover:text-blue-600 hover:bg-gray-100 rounded-lg"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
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

function BulkUploadButton() {
  const [isOpen, setIsOpen] = useState(false)
  const [products, setProducts] = useState([{ name: '', description: '', price: '', stock: '', categoryId: '', image: '' }])
  const queryClient = useQueryClient()
  const { data: session } = useSession()

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await fetch('/api/categories')
      const data = await res.json()
      return Array.isArray(data) ? data : []
    },
  })

  const bulkCreateMutation = useMutation({
    mutationFn: async (productsData: any[]) => {
      try {
        const res = await fetch('/api/wholesaler/products/bulk', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ products: productsData }),
        })
        
        const data = await res.json()
        
        if (!res.ok) {
          throw new Error(data.error || `Server error: ${res.status}`)
        }
        
        return data
      } catch (error: any) {
        console.error('Bulk upload error:', error)
        throw error
      }
    },
    onSuccess: (data) => {
      if (data.created > 0) {
        toast.success(`Successfully created ${data.created} product${data.created > 1 ? 's' : ''}!`)
      }
      if (data.errors > 0) {
        toast.error(`${data.errors} product${data.errors > 1 ? 's' : ''} failed to create`)
        if (data.errorDetails && data.errorDetails.length > 0) {
          console.error('Product creation errors:', data.errorDetails)
        }
      }
      queryClient.invalidateQueries({ queryKey: ['wholesaler-products'] })
      setIsOpen(false)
      setProducts([{ name: '', description: '', price: '', stock: '', categoryId: '', image: '' }])
    },
    onError: (error: any) => {
      console.error('Bulk upload mutation error:', error)
      toast.error(error.message || 'Failed to create products. Please check the console for details.')
    },
  })

  const addProductRow = () => {
    setProducts([...products, { name: '', description: '', price: '', stock: '', categoryId: '', image: '' }])
  }

  const removeProductRow = (index: number) => {
    setProducts(products.filter((_, i) => i !== index))
  }

  const updateProduct = (index: number, field: string, value: string) => {
    const updated = [...products]
    updated[index] = { ...updated[index], [field]: value }
    setProducts(updated)
  }

  const handleSubmit = () => {
    const validProducts = products
      .filter(p => p.name && p.name.trim() && p.price && p.stock)
      .map(p => ({
        name: p.name.trim(),
        description: p.description?.trim() || '',
        price: parseFloat(p.price) || 0,
        stock: parseInt(p.stock) || 0,
        categoryId: p.categoryId && p.categoryId.trim() !== '' ? p.categoryId : null,
        image: p.image && p.image.trim() !== '' ? p.image.trim() : null,
      }))
      .filter(p => p.name && p.price > 0 && p.stock >= 0)
    
    if (validProducts.length === 0) {
      toast.error('Please add at least one valid product with name, price, and stock')
      return
    }
    bulkCreateMutation.mutate(validProducts)
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center gap-2"
      >
        <Upload className="w-5 h-5" />
        Bulk Upload
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Bulk Product Upload</h2>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm text-gray-600">Add multiple products at once</p>
                <button
                  onClick={addProductRow}
                  className="px-3 py-1 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700"
                >
                  + Add Row
                </button>
              </div>

              <div className="space-y-4 mb-6">
                {products.map((product, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold text-gray-900">Product {index + 1}</h3>
                      {products.length > 1 && (
                        <button
                          onClick={() => removeProductRow(index)}
                          className="p-1 text-red-600 hover:bg-red-50 rounded"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <div className="grid md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Name *</label>
                        <input
                          type="text"
                          value={product.name}
                          onChange={(e) => updateProduct(index, 'name', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          placeholder="Product name"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Price (₹) *</label>
                        <input
                          type="number"
                          value={product.price}
                          onChange={(e) => updateProduct(index, 'price', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          placeholder="0.00"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Stock *</label>
                        <input
                          type="number"
                          value={product.stock}
                          onChange={(e) => updateProduct(index, 'stock', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          placeholder="0"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Category</label>
                        <select
                          value={product.categoryId}
                          onChange={(e) => updateProduct(index, 'categoryId', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        >
                          <option value="">Default (Electronics)</option>
                          {categories?.map((cat: any) => (
                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-medium text-gray-700 mb-1">Description</label>
                        <input
                          type="text"
                          value={product.description}
                          onChange={(e) => updateProduct(index, 'description', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          placeholder="Product description"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-medium text-gray-700 mb-1">Image URL</label>
                        <input
                          type="url"
                          value={product.image}
                          onChange={(e) => updateProduct(index, 'image', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          placeholder="https://example.com/image.jpg"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={bulkCreateMutation.isPending}
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
                >
                  {bulkCreateMutation.isPending ? 'Uploading...' : `Upload ${products.filter(p => p.name && p.price && p.stock).length} Products`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

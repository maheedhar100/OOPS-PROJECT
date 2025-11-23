'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSession } from 'next-auth/react'
import { useState } from 'react'
import { Tag, Plus, Edit, Trash2, Calendar, Percent, Save, X } from 'lucide-react'
import { formatPrice } from '@/lib/format-price'
import { toast } from 'react-hot-toast'

export default function PromotionsPage() {
  const { data: session } = useSession()
  const queryClient = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [editingPromo, setEditingPromo] = useState<any>(null)

  const { data: promotions, isLoading } = useQuery({
    queryKey: ['retailer-promotions'],
    queryFn: async () => {
      // In production, fetch from API
      return []
    },
    enabled: !!session,
  })

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2 text-gray-900">Promotions & Deals</h1>
          <p className="text-gray-600">Create and manage promotional offers for your products</p>
        </div>
        <button
          onClick={() => {
            setEditingPromo(null)
            setShowForm(true)
          }}
          className="px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Create Promotion
        </button>
      </div>

      {/* Promotions List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold">Active Promotions</h2>
        </div>
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">Loading promotions...</div>
        ) : promotions && promotions.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {promotions.map((promo: any) => (
              <div key={promo.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Tag className="w-5 h-5 text-primary-600" />
                      <h3 className="font-semibold text-lg">{promo.name}</h3>
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        promo.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {promo.status}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-3">{promo.description}</p>
                    <div className="flex flex-wrap gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <Percent className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">Discount: <strong>{promo.discount}%</strong></span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">
                          {new Date(promo.startDate).toLocaleDateString()} - {new Date(promo.endDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-6">
                    <button
                      onClick={() => {
                        setEditingPromo(promo)
                        setShowForm(true)
                      }}
                      className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center">
            <Tag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-2">No promotions yet</p>
            <p className="text-sm text-gray-400 mb-4">Create your first promotion to attract more customers</p>
            <button
              onClick={() => setShowForm(true)}
              className="px-6 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
            >
              Create Promotion
            </button>
          </div>
        )}
      </div>

      {/* Promotion Form Modal */}
      {showForm && (
        <PromotionForm
          promo={editingPromo}
          onClose={() => {
            setShowForm(false)
            setEditingPromo(null)
          }}
          onSuccess={() => {
            setShowForm(false)
            setEditingPromo(null)
            queryClient.invalidateQueries({ queryKey: ['retailer-promotions'] })
          }}
        />
      )}
    </div>
  )
}

function PromotionForm({ promo, onClose, onSuccess }: { promo: any, onClose: () => void, onSuccess: () => void }) {
  const [name, setName] = useState(promo?.name || '')
  const [description, setDescription] = useState(promo?.description || '')
  const [discount, setDiscount] = useState(promo?.discount || 0)
  const [startDate, setStartDate] = useState(promo?.startDate || '')
  const [endDate, setEndDate] = useState(promo?.endDate || '')

  const handleSubmit = () => {
    if (!name || !description || discount <= 0 || !startDate || !endDate) {
      toast.error('Please fill in all fields')
      return
    }
    // In production, save to API
    toast.success(promo ? 'Promotion updated' : 'Promotion created')
    onSuccess()
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-xl font-semibold">{promo ? 'Edit Promotion' : 'Create Promotion'}</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Promotion Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="e.g., Summer Sale 2024"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              rows={3}
              placeholder="Describe your promotion..."
            />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Discount (%)</label>
              <input
                type="number"
                value={discount}
                onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                min="0"
                max="100"
                step="0.1"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent">
                <option value="active">Active</option>
                <option value="scheduled">Scheduled</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="flex gap-3 pt-4">
            <button
              onClick={handleSubmit}
              className="flex-1 px-6 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              {promo ? 'Update Promotion' : 'Create Promotion'}
            </button>
            <button
              onClick={onClose}
              className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}


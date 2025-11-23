'use client'

import { useQuery } from '@tanstack/react-query'
import { useSession } from 'next-auth/react'
import { Building2, Users, ShoppingBag, TrendingUp, Mail, Phone, MapPin } from 'lucide-react'
import { formatPrice } from '@/lib/format-price'

export default function RetailersPage() {
  const { data: session } = useSession()

  const { data: retailers, isLoading } = useQuery({
    queryKey: ['wholesaler-retailers'],
    queryFn: async () => {
      const res = await fetch('/api/wholesaler/retailers')
      if (!res.ok) {
        return []
      }
      const data = await res.json()
      return Array.isArray(data) ? data : []
    },
    enabled: !!session,
  })

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 text-gray-900">Retailer Management</h1>
        <p className="text-gray-600">View and manage your retailer network</p>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-1">Total Retailers</p>
              <p className="text-3xl font-bold text-primary-600">{retailers?.length || 0}</p>
            </div>
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-primary-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-1">Active Retailers</p>
              <p className="text-3xl font-bold text-green-600">
                {retailers?.filter((r: any) => r.isActive !== false).length || 0}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Building2 className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-1">Total Orders</p>
              <p className="text-3xl font-bold text-blue-600">
                {retailers?.reduce((sum: number, r: any) => sum + (r.totalOrders || 0), 0) || 0}
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <ShoppingBag className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-1">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatPrice(
                  retailers?.reduce((sum: number, r: any) => sum + (r.totalRevenue || 0), 0) || 0
                )}
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Retailers List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold">All Retailers</h2>
        </div>
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">Loading retailers...</div>
        ) : retailers && retailers.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {retailers.map((retailer: any) => (
              <div key={retailer.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Building2 className="w-6 h-6 text-primary-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg text-gray-900 mb-1">
                        {retailer.shop?.name || retailer.name || 'Retailer'}
                      </h3>
                      <p className="text-sm text-gray-600 mb-2">
                        {retailer.shop?.description || 'No description available'}
                      </p>
                      <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                        {retailer.shop?.address && (
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            <span>{retailer.shop.address}, {retailer.shop.city}, {retailer.shop.state}</span>
                          </div>
                        )}
                        {retailer.email && (
                          <div className="flex items-center gap-1">
                            <Mail className="w-4 h-4" />
                            <span>{retailer.email}</span>
                          </div>
                        )}
                        {retailer.phone && (
                          <div className="flex items-center gap-1">
                            <Phone className="w-4 h-4" />
                            <span>{retailer.phone}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="ml-6 text-right">
                    <div className="mb-2">
                      <p className="text-xs text-gray-500">Total Orders</p>
                      <p className="text-lg font-semibold text-gray-900">{retailer.totalOrders || 0}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Total Revenue</p>
                      <p className="text-lg font-semibold text-primary-600">
                        {formatPrice(retailer.totalRevenue || 0)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center">
            <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-2">No retailers found</p>
            <p className="text-sm text-gray-400">Retailers who place orders will appear here</p>
          </div>
        )}
      </div>
    </div>
  )
}


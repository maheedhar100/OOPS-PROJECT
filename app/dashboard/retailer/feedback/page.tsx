'use client'

import { useSession } from 'next-auth/react'
import { useQuery } from '@tanstack/react-query'
import { MessageSquare, Star, Search, Filter } from 'lucide-react'
import { formatPrice } from '@/lib/format-price'
import { useState } from 'react'

export default function RetailerFeedbackPage() {
  const { data: session } = useSession()
  const [searchQuery, setSearchQuery] = useState('')
  const [ratingFilter, setRatingFilter] = useState<'all' | '5' | '4' | '3' | '2' | '1'>('all')

  // Mock feedback data
  const mockFeedback = [
    {
      id: '1',
      product: { name: 'Samsung Galaxy S24 Ultra', image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500' },
      customer: { name: 'Rajesh Kumar', email: 'rajesh@example.com' },
      rating: 5,
      comment: 'Excellent product! Fast delivery and great quality. Highly recommended!',
      createdAt: new Date('2024-01-15'),
    },
    {
      id: '2',
      product: { name: 'OnePlus 12', image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500' },
      customer: { name: 'Priya Sharma', email: 'priya@example.com' },
      rating: 4,
      comment: 'Good phone, but battery could be better. Overall satisfied with the purchase.',
      createdAt: new Date('2024-01-14'),
    },
    {
      id: '3',
      product: { name: 'Boat Airdopes 141', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500' },
      customer: { name: 'Amit Patel', email: 'amit@example.com' },
      rating: 5,
      comment: 'Amazing sound quality! Best purchase I\'ve made. Great value for money.',
      createdAt: new Date('2024-01-13'),
    },
  ]

  const { data: feedback = mockFeedback, isLoading } = useQuery({
    queryKey: ['retailer-feedback'],
    queryFn: async () => {
      // In production, fetch from API
      return mockFeedback
    },
    enabled: !!session,
  })

  const filteredFeedback = feedback.filter((item: any) => {
    const matchesSearch = !searchQuery || 
      item.product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.comment.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesRating = ratingFilter === 'all' || item.rating.toString() === ratingFilter
    
    return matchesSearch && matchesRating
  })

  const ratingStats = {
    total: feedback.length,
    average: feedback.reduce((sum: number, f: any) => sum + f.rating, 0) / feedback.length,
    five: feedback.filter((f: any) => f.rating === 5).length,
    four: feedback.filter((f: any) => f.rating === 4).length,
    three: feedback.filter((f: any) => f.rating === 3).length,
    two: feedback.filter((f: any) => f.rating === 2).length,
    one: feedback.filter((f: any) => f.rating === 1).length,
  }

  return (
    <div className="container mx-auto px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Customer Feedback</h1>
        <p className="text-gray-600">Manage and respond to customer reviews</p>
      </div>

      {/* Rating Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <p className="text-sm text-gray-600 mb-1">Total Reviews</p>
          <p className="text-2xl font-bold text-gray-900">{ratingStats.total}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <p className="text-sm text-gray-600 mb-1">Average Rating</p>
          <div className="flex items-center gap-2">
            <p className="text-2xl font-bold text-gray-900">{ratingStats.average.toFixed(1)}</p>
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < Math.round(ratingStats.average)
                      ? 'text-yellow-400 fill-yellow-400'
                      : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <p className="text-sm text-gray-600 mb-1">5 Star Reviews</p>
          <p className="text-2xl font-bold text-green-600">{ratingStats.five}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <p className="text-sm text-gray-600 mb-1">Needs Attention</p>
          <p className="text-2xl font-bold text-red-600">{ratingStats.one + ratingStats.two}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search reviews..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value as any)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="all">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </select>
        </div>
      </div>

      {/* Feedback List */}
      <div className="space-y-4">
        {filteredFeedback.length > 0 ? (
          filteredFeedback.map((item: any) => (
            <div key={item.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex gap-4">
                {item.product.image && (
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-20 h-20 object-cover rounded-lg"
                  />
                )}
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-gray-900">{item.product.name}</h3>
                      <p className="text-sm text-gray-500">{item.customer.name} • {item.customer.email}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-5 h-5 ${
                            i < item.rating
                              ? 'text-yellow-400 fill-yellow-400'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-gray-700 mb-3">{item.comment}</p>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-500">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                    <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                      Reply
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
            <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-500">No feedback found</p>
          </div>
        )}
      </div>
    </div>
  )
}


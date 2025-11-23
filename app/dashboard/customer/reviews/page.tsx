'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSession } from 'next-auth/react'
import { useState } from 'react'
import { Star, MessageSquare, Package, Calendar, Edit, Trash2, Search, Filter } from 'lucide-react'
import { toast } from 'react-hot-toast'
import Link from 'next/link'
import { formatPrice } from '@/lib/format-price'

export default function CustomerReviewsPage() {
  const { data: session } = useSession()
  const queryClient = useQueryClient()
  const [searchQuery, setSearchQuery] = useState('')
  const [ratingFilter, setRatingFilter] = useState<string>('all')

  const { data: reviews, isLoading } = useQuery({
    queryKey: ['customer-reviews'],
    queryFn: async () => {
      const res = await fetch('/api/feedback/my-reviews')
      const data = await res.json()
      return Array.isArray(data) ? data : []
    },
    enabled: !!session,
  })

  const deleteReviewMutation = useMutation({
    mutationFn: async (reviewId: string) => {
      const res = await fetch(`/api/feedback/${reviewId}`, {
        method: 'DELETE',
      })
      if (!res.ok) throw new Error('Failed to delete review')
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customer-reviews'] })
      toast.success('Review deleted successfully')
    },
    onError: () => {
      toast.error('Failed to delete review')
    },
  })

  const filteredReviews = reviews?.filter((review: any) => {
    const matchesSearch = 
      review.product?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.comment?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesRating = ratingFilter === 'all' || review.rating.toString() === ratingFilter
    
    return matchesSearch && matchesRating
  }) || []

  const averageRating = reviews && reviews.length > 0
    ? (reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : '0'

  const ratingDistribution = {
    5: reviews?.filter((r: any) => r.rating === 5).length || 0,
    4: reviews?.filter((r: any) => r.rating === 4).length || 0,
    3: reviews?.filter((r: any) => r.rating === 3).length || 0,
    2: reviews?.filter((r: any) => r.rating === 2).length || 0,
    1: reviews?.filter((r: any) => r.rating === 1).length || 0,
  }

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${
              star <= rating
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-8 py-12 max-w-7xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-primary-600 to-secondary-500 bg-clip-text text-transparent">
            My Reviews & Feedback
          </h1>
          <p className="text-gray-600 mt-2">Manage all your product reviews and feedback</p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-primary-50 to-primary-100 border border-primary-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Reviews</p>
                <p className="text-3xl font-bold text-primary-600">{reviews?.length || 0}</p>
              </div>
              <MessageSquare className="w-10 h-10 text-primary-600" />
            </div>
          </div>
          <div className="bg-gradient-to-br from-tertiary-50 to-tertiary-100 border border-tertiary-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Average Rating</p>
                <p className="text-3xl font-bold text-tertiary-600">{averageRating}</p>
              </div>
              <Star className="w-10 h-10 text-tertiary-500 fill-tertiary-500" />
            </div>
          </div>
          <div className="bg-gradient-to-br from-secondary-50 to-secondary-100 border border-secondary-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">5 Star Reviews</p>
                <p className="text-3xl font-bold text-secondary-600">{ratingDistribution[5]}</p>
              </div>
              <div className="flex">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="w-6 h-6 fill-tertiary-400 text-tertiary-400" />
                ))}
              </div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-accent-50 to-accent-100 border border-accent-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Products Reviewed</p>
                <p className="text-3xl font-bold text-accent-600">
                  {new Set(reviews?.map((r: any) => r.productId)).size || 0}
                </p>
              </div>
              <Package className="w-10 h-10 text-accent-600" />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white border border-gray-200 p-4 mb-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by product name or review..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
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

        {/* Reviews List */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center text-gray-500">Loading reviews...</div>
          ) : filteredReviews.length === 0 ? (
            <div className="p-8 text-center">
              <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500 mb-4">No reviews found</p>
              <Link
                href="/products"
                className="text-primary-600 hover:text-primary-700 font-medium"
              >
                Browse products to leave reviews
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {filteredReviews.map((review: any) => (
                <div key={review.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      {/* Product Info */}
                      <div className="flex items-start gap-4 mb-4">
                        {review.product?.image && (
                          <img
                            src={review.product.image}
                            alt={review.product.name}
                            className="w-20 h-20 object-cover rounded-lg"
                          />
                        )}
                        <div className="flex-1">
                          <Link
                            href={`/products/${review.productId}`}
                            className="text-lg font-semibold text-gray-900 hover:text-primary-600 mb-1 block"
                          >
                            {review.product?.name || 'Product'}
                          </Link>
                          <p className="text-sm text-gray-600 mb-2">
                            {review.product?.category?.name || 'Category'}
                            {review.product?.price && (
                              <span className="ml-2">• {formatPrice(review.product.price)}</span>
                            )}
                          </p>
                          <div className="flex items-center gap-2">
                            {renderStars(review.rating)}
                            <span className="text-sm text-gray-600">
                              {review.rating} out of 5
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Review Comment */}
                      {review.comment && (
                        <div className="mb-4">
                          <p className="text-gray-700 whitespace-pre-wrap">{review.comment}</p>
                        </div>
                      )}

                      {/* Review Meta */}
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>
                            {new Date(review.createdAt).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })}
                          </span>
                        </div>
                        {review.orderId && (
                          <div className="flex items-center gap-1">
                            <Package className="w-4 h-4" />
                            <span>Order #{review.orderId ? review.orderId.slice(-8) : 'N/A'}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 ml-4">
                      <button
                        onClick={() => deleteReviewMutation.mutate(review.id)}
                        disabled={deleteReviewMutation.isPending}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete review"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Rating Distribution */}
        {reviews && reviews.length > 0 && (
          <div className="mt-6 bg-white border border-gray-200 p-6">
            <h2 className="text-xl font-semibold mb-4">Rating Distribution</h2>
            <div className="space-y-3">
              {[5, 4, 3, 2, 1].map((rating) => {
                const count = ratingDistribution[rating as keyof typeof ratingDistribution]
                const percentage = reviews.length > 0 ? (count / reviews.length) * 100 : 0
                return (
                  <div key={rating} className="flex items-center gap-3">
                    <div className="flex items-center gap-1 w-20">
                      <span className="text-sm font-medium text-gray-700">{rating}</span>
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    </div>
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-yellow-400 h-2 rounded-full"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="text-sm text-gray-600 w-12 text-right">{count}</span>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}


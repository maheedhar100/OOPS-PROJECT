'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Package, ShoppingCart, Star, MapPin, Plus, Minus, Heart } from 'lucide-react'
import Navbar from '@/components/Navbar'
import GoogleMap from '@/components/GoogleMap'
import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { formatPrice } from '@/lib/format-price'

export default function ProductDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { data: session } = useSession()
  const queryClient = useQueryClient()
  const [quantity, setQuantity] = useState(1)

  const { data: product, isLoading, error: productError } = useQuery({
    queryKey: ['product', params.id],
    queryFn: async () => {
      const productId = params.id as string
      console.log('Fetching product:', productId)
      const res = await fetch(`/api/products/${productId}`)
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}))
        console.error('Product fetch failed:', res.status, errorData)
        throw new Error(errorData.error || 'Product not found')
      }
      const data = await res.json()
      console.log('Product fetched:', data?.name || 'Unknown')
      return data
    },
    retry: 1,
  })

  const addToCartMutation = useMutation({
    mutationFn: async () => {
      if (!session) {
        router.push('/auth/signin')
        return
      }
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: params.id,
          quantity,
        }),
      })
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to add to cart')
      }
      const data = await res.json()
      return data
    },
    onMutate: async () => {
      // Cancel any outgoing refetches (so they don't overwrite our optimistic update)
      await queryClient.cancelQueries({ queryKey: ['cart'] })
      
      // Snapshot the previous value
      const previousCart = queryClient.getQueryData(['cart'])
      
      // Optimistically update the cart
      if (product) {
        const optimisticItem = {
          productId: params.id,
          quantity,
          product: product,
        }
        
        queryClient.setQueryData(['cart'], (old: any) => {
          const oldCart = Array.isArray(old) ? old : []
          const existingIndex = oldCart.findIndex((item: any) => item.productId === params.id)
          
          if (existingIndex >= 0) {
            // Update existing item
            const updated = [...oldCart]
            updated[existingIndex] = {
              ...updated[existingIndex],
              quantity: (updated[existingIndex].quantity || 0) + quantity,
            }
            return updated
          } else {
            // Add new item
            return [...oldCart, optimisticItem]
          }
        })
      }
      
      return { previousCart }
    },
    onSuccess: async (data) => {
      toast.success('Added to cart!')
      // Invalidate and refetch cart query to get the actual data from server
      // Use refetchQueries with exact: true to ensure we get fresh data
      await queryClient.invalidateQueries({ queryKey: ['cart'], exact: true })
      // Wait for the refetch to complete before allowing navigation
      await queryClient.refetchQueries({ 
        queryKey: ['cart'],
        exact: true,
        type: 'active' // Only refetch active queries
      })
      console.log('[Add to Cart] Cart updated successfully, item count:', data)
    },
    onError: (error: any, variables, context) => {
      // Rollback optimistic update on error
      if (context?.previousCart) {
        queryClient.setQueryData(['cart'], context.previousCart)
      }
      toast.error(error.message || 'Failed to add to cart')
    },
  })

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-96 bg-gray-200 rounded-2xl mb-6"></div>
            <div className="h-8 bg-gray-200 rounded w-1/2 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-8 text-center">
          <h1 className="text-2xl font-bold mb-4">Product not found</h1>
          <button
            onClick={() => router.push('/products')}
            className="px-6 py-3 bg-primary-600 text-white rounded-xl"
          >
            Back to Products
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="container mx-auto px-8 py-16 max-w-7xl">
        <div className="grid lg:grid-cols-2 gap-16 mb-24">
          {/* Product Image - Barcelona Style */}
          <div className="bg-white overflow-hidden">
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                className="w-full aspect-square object-contain"
              />
            ) : (
              <div className="w-full aspect-square bg-gray-50 flex items-center justify-center">
                <Package className="w-32 h-32 text-gray-400" />
              </div>
            )}
          </div>

          {/* Product Details - Barcelona Style */}
          <div className="bg-white">
            <div className="mb-8">
              {product.isLocal && (
                <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-accent-500 to-accent-600 text-white text-sm font-semibold rounded-full mb-4 shadow-md">
                  <MapPin className="w-4 h-4" />
                  Local Product
                </span>
              )}
              <h1 className="text-4xl font-bold mb-6 bg-gradient-to-r from-primary-600 to-secondary-500 bg-clip-text text-transparent leading-tight">{product.name}</h1>
              <p className="text-3xl font-bold text-primary-600 mb-8">
                {formatPrice(product.price)}
              </p>
            </div>

            <div className="mb-8">
              <h2 className="text-lg font-normal mb-4 text-black">Description</h2>
              <p className="text-gray-600 leading-relaxed">{product.description}</p>
            </div>

            <div className="mb-8">
              <div className="flex items-center gap-6 mb-6 flex-wrap">
                <div>
                  <span className="text-sm text-gray-600">Stock:</span>
                  <span className={`ml-2 font-normal ${
                    product.stock > 0 ? 'text-black' : 'text-gray-600'
                  }`}>
                    {product.stock > 0 ? `${product.stock} available` : 'Out of stock'}
                  </span>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Category:</span>
                  <span className="ml-2 font-normal text-black">{product.category?.name}</span>
                </div>
                {(product as any).availabilityDate && (
                  <div>
                    <span className="text-sm text-gray-600">Available from:</span>
                    <span className="ml-2 font-semibold text-blue-600">
                      {new Date((product as any).availabilityDate).toLocaleDateString('en-IN', {
                        weekday: 'short',
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </span>
                  </div>
                )}
                {(product as any).isProxyProduct && (
                  <div>
                    <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-normal text-black">
                      <Package className="w-3 h-3" />
                      Available via Wholesaler
                    </span>
                  </div>
                )}
              </div>
            </div>

            {product.stock > 0 && (
              <>
                <div className="mb-8">
                  <label className="block text-sm font-normal mb-4 text-black">Quantity</label>
                  <div className="flex items-center gap-4 mb-8">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-12 h-12 border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-xl font-normal w-12 text-center text-black">{quantity}</span>
                    <button
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      className="w-12 h-12 border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => addToCartMutation.mutate()}
                    disabled={addToCartMutation.isPending}
                    className="flex-1 py-4 bg-gradient-to-r from-primary-600 to-secondary-500 text-white font-semibold rounded-lg hover:from-primary-700 hover:to-secondary-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    {addToCartMutation.isPending ? 'Adding...' : 'Add to Cart'}
                  </button>
                  <WishlistButton productId={product.id} />
                </div>
              </>
            )}

            {product.shop && (
              <div className="mt-6">
                <div className="p-4 bg-gray-50 rounded-xl mb-4">
                  <p className="text-sm text-gray-600 mb-1">Sold by</p>
                  <p className="font-semibold">{product.shop.name}</p>
                  <p className="text-sm text-gray-600">{product.shop.address}</p>
                  {product.shop.city && (
                    <p className="text-sm text-gray-600">{product.shop.city}, {product.shop.state}</p>
                  )}
                </div>
                {/* Shop Location Map */}
                <div className="bg-white rounded-xl shadow-lg p-4">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-primary-600" />
                    Shop Location
                  </h3>
                  <GoogleMap
                    address={`${product.shop.address || ''}, ${product.shop.city || ''}, ${product.shop.state || ''}`}
                    height="300px"
                    zoom={14}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Reviews & Feedback Section */}
        <ProductFeedbackSection productId={product.id} />
      </div>
    </div>
  )
}

function ProductFeedbackSection({ productId }: { productId: string }) {
  const { data: session } = useSession()
  const [showForm, setShowForm] = useState(false)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const queryClient = useQueryClient()

  const { data: feedbacks } = useQuery({
    queryKey: ['feedbacks', productId],
    queryFn: async () => {
      const res = await fetch(`/api/feedback?productId=${productId}`)
      const data = await res.json()
      return Array.isArray(data) ? data : []
    },
  })

  const submitFeedbackMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          rating,
          comment,
        }),
      })
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Failed to submit feedback')
      }
      return res.json()
    },
    onSuccess: () => {
      toast.success('Feedback submitted!')
      setShowForm(false)
      setComment('')
      queryClient.invalidateQueries({ queryKey: ['feedbacks', productId] })
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to submit feedback')
    },
  })

  const avgRating = feedbacks && feedbacks.length > 0
    ? feedbacks.reduce((sum: number, f: any) => sum + (f.rating || 0), 0) / feedbacks.length
    : 0

  return (
    <div className="mt-12 bg-white rounded-2xl shadow-lg p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold mb-2">Customer Reviews</h2>
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
            <span className="text-lg font-semibold">{avgRating.toFixed(1)}</span>
            <span className="text-gray-600">({feedbacks?.length || 0} reviews)</span>
          </div>
        </div>
        {session && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-6 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700"
          >
            {showForm ? 'Cancel' : 'Write a Review'}
          </button>
        )}
      </div>

      {showForm && session && (
        <div className="mb-6 p-6 bg-gray-50 rounded-xl">
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Note:</strong> You can only review products from orders that have been delivered.
            </p>
          </div>
          <h3 className="font-semibold mb-4">Your Review</h3>
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-2">Rating</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  className="text-2xl"
                >
                  <Star
                    className={`w-8 h-8 ${
                      star <= rating
                        ? 'text-yellow-500 fill-yellow-500'
                        : 'text-gray-300'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-2">Comment</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience..."
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              rows={4}
            />
          </div>
          <button
            onClick={() => submitFeedbackMutation.mutate()}
            disabled={submitFeedbackMutation.isPending || !comment.trim()}
            className="px-6 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 disabled:opacity-50"
          >
            {submitFeedbackMutation.isPending ? 'Submitting...' : 'Submit Review'}
          </button>
        </div>
      )}

      <div className="space-y-6">
        {feedbacks && feedbacks.length > 0 ? (
          feedbacks.map((feedback: any) => (
            <div key={feedback.id} className="border-b pb-6 last:border-0">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                  {feedback.user?.image ? (
                    <img src={feedback.user.image} alt={feedback.user.name} className="w-full h-full rounded-full" />
                  ) : (
                    <span className="text-primary-600 font-semibold">
                      {feedback.user?.name?.[0] || 'U'}
                    </span>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-semibold">{feedback.user?.name || 'Anonymous'}</span>
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-4 h-4 ${
                            star <= feedback.rating
                              ? 'text-yellow-500 fill-yellow-500'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm text-gray-500">
                      {new Date(feedback.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-gray-700">{feedback.comment}</p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-600 text-center py-8">No reviews yet. Be the first to review!</p>
        )}
      </div>
    </div>
  )
}

function WishlistButton({ productId }: { productId: string }) {
  const { data: session } = useSession()
  const queryClient = useQueryClient()
  const [isInWishlist, setIsInWishlist] = useState(false)

  const { data: wishlist } = useQuery({
    queryKey: ['wishlist'],
    queryFn: async () => {
      const res = await fetch('/api/wishlist')
      const data = await res.json()
      return Array.isArray(data) ? data : []
    },
    enabled: !!session,
  })

  useEffect(() => {
    if (wishlist) {
      setIsInWishlist(wishlist.some((item: any) => item.productId === productId))
    }
  }, [wishlist, productId])

  const toggleWishlistMutation = useMutation({
    mutationFn: async () => {
      if (isInWishlist) {
        const res = await fetch(`/api/wishlist?productId=${productId}`, {
          method: 'DELETE',
        })
        if (!res.ok) throw new Error('Failed to remove from wishlist')
      } else {
        const res = await fetch('/api/wishlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productId }),
        })
        if (!res.ok) throw new Error('Failed to add to wishlist')
      }
    },
    onSuccess: () => {
      setIsInWishlist(!isInWishlist)
      toast.success(isInWishlist ? 'Removed from wishlist' : 'Added to wishlist')
      queryClient.invalidateQueries({ queryKey: ['wishlist'] })
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update wishlist')
    },
  })

  if (!session) return null

  return (
    <button
      onClick={() => toggleWishlistMutation.mutate()}
      disabled={toggleWishlistMutation.isPending}
      className={`px-6 py-4 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center disabled:opacity-50 ${
        isInWishlist
          ? 'bg-red-100 text-red-600 hover:bg-red-200'
          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
      }`}
      title={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
    >
      <Heart className={`w-5 h-5 ${isInWishlist ? 'fill-red-600' : ''}`} />
    </button>
  )
}


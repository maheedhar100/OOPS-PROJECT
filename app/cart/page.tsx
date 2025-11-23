'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight } from 'lucide-react'
import Navbar from '@/components/Navbar'
import toast from 'react-hot-toast'
import { formatPriceWithDecimals } from '@/lib/format-price'

export default function CartPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const queryClient = useQueryClient()

  const { data: cartItems, refetch, isLoading: cartLoading } = useQuery({
    queryKey: ['cart'],
    queryFn: async () => {
      console.log('[Cart Page] Fetching cart items...')
      const res = await fetch('/api/cart', {
        cache: 'no-store', // Always fetch fresh data
      })
      if (!res.ok) {
        console.error('[Cart Page] Failed to fetch cart:', res.status)
        return []
      }
      const data = await res.json()
      console.log('[Cart Page] Received cart items:', Array.isArray(data) ? data.length : 0)
      // Ensure we always return an array
      return Array.isArray(data) ? data : []
    },
    enabled: !!session,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    staleTime: 0, // Always refetch to get latest data
    gcTime: 0, // Don't cache, always fetch fresh
  })

  const removeItemMutation = useMutation({
    mutationFn: async (productId: string) => {
      const res = await fetch(`/api/cart?productId=${productId}`, {
        method: 'DELETE',
      })
      if (!res.ok) throw new Error('Failed to remove item')
      return res.json()
    },
    onSuccess: async () => {
      toast.success('Item removed from cart')
      await queryClient.invalidateQueries({ queryKey: ['cart'] })
      await refetch()
    },
  })

  const updateQuantityMutation = useMutation({
    mutationFn: async ({ productId, quantity }: { productId: string, quantity: number }) => {
      if (quantity <= 0) {
        // Remove item if quantity is 0 or less
        const res = await fetch(`/api/cart?productId=${productId}`, {
          method: 'DELETE',
        })
        if (!res.ok) throw new Error('Failed to remove item')
        return res.json()
      }
      
      // Find current item to get current quantity
      const currentItem = (Array.isArray(cartItems) ? cartItems : []).find(
        (item: any) => item.productId === productId
      )
      const currentQuantity = currentItem?.quantity || 0
      const quantityDiff = quantity - currentQuantity
      
      if (quantityDiff === 0) {
        return { success: true }
      }
      
      // Delete and recreate with exact quantity
      if (currentItem) {
        await fetch(`/api/cart?productId=${productId}`, {
          method: 'DELETE',
        })
      }
      
      // Add with exact quantity
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          quantity,
        }),
      })
      if (!res.ok) throw new Error('Failed to update quantity')
      return res.json()
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['cart'] })
      await refetch()
    },
  })

  const total = (Array.isArray(cartItems) ? cartItems : []).reduce((sum: number, item: any) => {
    return sum + (item.product?.price || 0) * (item.quantity || 0)
  }, 0)

  if (!session) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-8 text-center">
          <h1 className="text-2xl font-bold mb-4">Please sign in to view your cart</h1>
          <button
            onClick={() => router.push('/auth/signin')}
            className="px-6 py-3 bg-primary-600 text-white rounded-xl"
          >
            Sign In
          </button>
        </div>
      </div>
    )
  }

  if (cartLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Loading cart...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8 gradient-text">Shopping Cart</h1>

        {(!cartItems || !Array.isArray(cartItems) || cartItems.length === 0) ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <ShoppingCart className="w-24 h-24 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
            <p className="text-gray-600 mb-6">Start shopping to add items to your cart</p>
            <button
              onClick={() => router.push('/products')}
              className="px-6 py-3 bg-gradient-to-r from-primary-600 to-accent-600 text-white rounded-xl font-semibold hover:shadow-lg"
            >
              Browse Products
            </button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {(Array.isArray(cartItems) ? cartItems : []).map((item: any) => (
                <div key={item.id} className="bg-white rounded-2xl shadow-lg p-6">
                  <div className="flex gap-6">
                    <div className="w-24 h-24 bg-gradient-to-br from-primary-100 to-accent-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      {item.product?.image ? (
                        <img src={item.product.image} alt={item.product?.name || 'Product'} className="w-full h-full object-cover rounded-xl" />
                      ) : (
                        <ShoppingCart className="w-8 h-8 text-gray-400" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold mb-1">{item.product?.name || 'Product'}</h3>
                      <p className="text-gray-600 text-sm mb-2">{item.product?.category?.name || ''}</p>
                      <p className="text-2xl font-bold text-primary-600">
                        {formatPriceWithDecimals(item.product?.price || 0)}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantityMutation.mutate({
                            productId: item.productId,
                            quantity: item.quantity - 1,
                          })}
                          className="w-8 h-8 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-12 text-center font-semibold">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantityMutation.mutate({
                            productId: item.productId,
                            quantity: item.quantity + 1,
                          })}
                          className="w-8 h-8 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-lg font-semibold">
                        {formatPriceWithDecimals((item.product?.price || 0) * (item.quantity || 0))}
                      </p>
                      <button
                        onClick={() => removeItemMutation.mutate(item.productId)}
                        className="text-red-600 hover:text-red-700 flex items-center gap-1"
                      >
                        <Trash2 className="w-4 h-4" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
                <h2 className="text-2xl font-bold mb-4">Order Summary</h2>
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-semibold">{formatPriceWithDecimals(total)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Shipping</span>
                    <span className="font-semibold">{formatPriceWithDecimals(0)}</span>
                  </div>
                  <div className="border-t pt-3">
                    <div className="flex justify-between">
                      <span className="text-xl font-bold">Total</span>
                      <span className="text-2xl font-bold text-primary-600">
                        {formatPriceWithDecimals(total)}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => router.push('/checkout')}
                  className="w-full py-4 bg-gradient-to-r from-primary-600 to-accent-600 text-white rounded-xl font-semibold hover:shadow-lg transform hover:scale-[1.02] transition-all duration-300 flex items-center justify-center gap-2"
                >
                  Proceed to Checkout
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}


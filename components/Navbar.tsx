'use client'

import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { ShoppingBag, User, LogOut, Menu, X, Store, Package, Heart, MapPin } from 'lucide-react'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'

export default function Navbar() {
  const { data: session } = useSession()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Fetch cart items count
  const { data: cartItems } = useQuery({
    queryKey: ['cart'],
    queryFn: async () => {
      if (!session) return []
      const res = await fetch('/api/cart', {
        cache: 'no-store', // Always fetch fresh data
      })
      const data = await res.json()
      return Array.isArray(data) ? data : []
    },
    enabled: !!session,
    refetchOnWindowFocus: true,
    staleTime: 0, // Always refetch to get latest data
    gcTime: 0, // Don't cache, always fetch fresh
  })

  const cartCount = Array.isArray(cartItems) ? cartItems.reduce((sum, item) => sum + (item.quantity || 0), 0) : 0

  const getDashboardLink = () => {
    if (!session?.user?.role) return '/dashboard'
    switch (session.user.role) {
      case 'RETAILER':
        return '/dashboard/retailer'
      case 'WHOLESALER':
        return '/dashboard/wholesaler'
      default:
        return '/dashboard/customer'
    }
  }

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-8">
        <div className="flex items-center justify-between h-20">
          <Link href="/" className="flex items-center gap-3 group">
            <span className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-secondary-500 bg-clip-text text-transparent">
              MANAM MART
            </span>
          </Link>

          {/* Desktop Menu - Modern Clean Style */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/products" className="text-gray-700 hover:text-primary-600 transition-colors font-medium text-sm">
              Products
            </Link>
            {session ? (
              <>
                <Link href={getDashboardLink()} className="text-black hover:text-gray-600 transition-colors font-semibold text-sm uppercase tracking-wide">
                  Dashboard
                </Link>
                {session.user.role === 'CUSTOMER' && (
                  <>
                    <Link href="/orders" className="text-black hover:text-gray-600 transition-colors font-semibold text-sm uppercase tracking-wide">
                      Orders
                    </Link>
                    <Link href="/wishlist" className="text-black hover:text-gray-600 transition-colors relative">
                      <Heart className="w-5 h-5" />
                    </Link>
                    <Link href="/map" className="text-black hover:text-gray-600 transition-colors">
                      <MapPin className="w-5 h-5" />
                    </Link>
                    <Link href="/cart" className="text-black hover:text-gray-600 transition-colors relative">
                      <ShoppingBag className="w-5 h-5" />
                      {cartCount > 0 && (
                        <span className="absolute -top-2 -right-2 bg-black text-white text-xs font-semibold w-5 h-5 flex items-center justify-center">
                          {cartCount > 9 ? '9+' : cartCount}
                        </span>
                      )}
                    </Link>
                  </>
                )}
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 px-3 py-1.5 border border-gray-200">
                    <User className="w-4 h-4 text-black" />
                    <span className="text-sm font-semibold text-black">{session.user.name}</span>
                  </div>
                  <button
                    onClick={() => signOut()}
                    className="flex items-center gap-2 px-4 py-2 text-black hover:bg-gray-100 transition-colors font-semibold text-sm uppercase tracking-wide border border-black bg-black text-white hover:bg-gray-900"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/auth/signin"
                  className="px-4 py-2 text-gray-700 hover:text-gray-900 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/signup"
                  className="px-6 py-2 bg-gradient-to-r from-primary-600 to-secondary-500 text-white rounded-lg hover:from-primary-700 hover:to-secondary-600 transition-all font-semibold text-sm shadow-md hover:shadow-lg"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <div className="flex flex-col gap-4">
              <Link href="/products" className="text-gray-700 hover:text-primary-600 transition-colors">
                Products
              </Link>
              {session ? (
                <>
                  <Link href={getDashboardLink()} className="text-gray-700 hover:text-primary-600 transition-colors">
                    Dashboard
                  </Link>
                  {session.user.role === 'CUSTOMER' && (
                    <>
                      <Link href="/orders" className="text-gray-700 hover:text-primary-600 transition-colors">
                        Orders
                      </Link>
                      <Link href="/cart" className="text-gray-700 hover:text-primary-600 transition-colors flex items-center gap-2">
                        Cart
                        {cartCount > 0 && (
                          <span className="bg-primary-500 text-white text-xs font-semibold rounded-full px-2 py-0.5">
                            {cartCount > 9 ? '9+' : cartCount}
                          </span>
                        )}
                      </Link>
                    </>
                  )}
                  <div className="pt-4 border-t border-gray-200">
                    <div className="flex items-center gap-2 mb-2">
                      <User className="w-4 h-4 text-gray-600" />
                      <span className="text-gray-900">{session.user.name}</span>
                      <span className="text-xs px-2 py-0.5 bg-primary-500 text-white rounded-full font-semibold">
                        {session.user.role}
                      </span>
                    </div>
                    <button
                      onClick={() => signOut()}
                      className="flex items-center gap-2 text-gray-700 hover:text-gray-900 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <Link href="/auth/signin" className="text-gray-700 hover:text-primary-600 transition-colors">
                    Sign In
                  </Link>
                  <Link
                    href="/auth/signup"
                    className="btn-modern text-center"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}


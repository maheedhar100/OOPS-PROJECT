'use client'

import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Package, Star, TrendingUp, Clock, Award, ShoppingBag, Truck, RotateCcw, Shield, CheckCircle, Sparkles } from 'lucide-react'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import Chatbot from '@/components/Chatbot'
import { formatPrice } from '@/lib/format-price'
import { useState, useEffect } from 'react'

export default function HomePage() {
  // Fetch products from database
  const { data: products, isLoading: productsLoading, error: productsError } = useQuery({
    queryKey: ['products', 'home'],
    queryFn: async () => {
      try {
        const res = await fetch('/api/products')
        if (!res.ok) {
          console.error('Failed to fetch products:', res.status, res.statusText)
          return []
        }
        const data = await res.json()
        console.log('Products fetched:', Array.isArray(data) ? data.length : 0, 'products')
        return Array.isArray(data) ? data : []
      } catch (error) {
        console.error('Error fetching products:', error)
        return []
      }
    },
    staleTime: 30000, // Cache for 30 seconds
    retry: 2,
  })

  // Fetch categories from database
  const { data: categories, isLoading: categoriesLoading } = useQuery({
    queryKey: ['categories', 'home'],
    queryFn: async () => {
      const res = await fetch('/api/categories')
      const data = await res.json()
      return Array.isArray(data) ? data : []
    },
    staleTime: 60000, // Cache for 1 minute
  })

  // Process products for different sections
  const allProducts = products || []
  
  // Today's Deals - Products with discount or high stock (show all products, prioritize those with stock)
  const todaysDeals = allProducts
    .sort((a: any, b: any) => {
      // Prioritize products with higher stock
      const aStock = a.stock || 0
      const bStock = b.stock || 0
      if (aStock !== bStock) return bStock - aStock
      // If stock is same, randomize
      return Math.random() - 0.5
    })
    .slice(0, 8)

  // Featured Products - Show all products (up to 12)
  const featuredProducts = allProducts.slice(0, 12)

  // Best Sellers - Products sorted by stock (simulating sales)
  const bestSellers = allProducts
    .sort((a: any, b: any) => (b.stock || 0) - (a.stock || 0))
    .slice(0, 12)

  // New Arrivals - Recently added products
  const newArrivals = allProducts
    .sort((a: any, b: any) => {
      const aDate = new Date(a.createdAt || 0).getTime()
      const bDate = new Date(b.createdAt || 0).getTime()
      return bDate - aDate
    })
    .slice(0, 12)

  // Top Rated - Products with good ratings (simulated)
  const topRated = allProducts.slice(0, 12)
  
  // Debug: Log products count
  useEffect(() => {
    if (!productsLoading) {
      console.log('Homepage Products:', {
        total: allProducts.length,
        withStock: allProducts.filter((p: any) => (p.stock || 0) > 0).length,
        featured: featuredProducts.length,
        deals: todaysDeals.length,
        products: allProducts.slice(0, 3).map((p: any) => ({ id: p.id, name: p.name, stock: p.stock }))
      })
    }
  }, [productsLoading, allProducts.length, featuredProducts.length, todaysDeals.length])

  // Category-based sections
  const categoryProducts: Record<string, any[]> = {}
  categories?.forEach((category: any) => {
    const catProducts = allProducts
      .filter((p: any) => p.categoryId === category.id)
      .slice(0, 6)
    if (catProducts.length > 0) {
      categoryProducts[category.name] = catProducts
    }
  })

  const [heroSlide, setHeroSlide] = useState(0)

  const heroSlides = [
    {
      title: "Shop Smarter, Live Better",
      subtitle: "Discover amazing products at unbeatable prices",
      description: "Your one-stop destination for all your shopping needs",
      image: "🛍️",
    },
    {
      title: "Fast & Free Delivery",
      subtitle: "Get your orders delivered quickly and safely",
      description: "Free shipping on orders above ₹499 across India",
      image: "🚚",
    },
    {
      title: "Trusted by Thousands",
      subtitle: "Join millions of happy customers",
      description: "Secure payments, easy returns, and 24/7 support",
      image: "⭐",
    },
  ]

  // Auto-rotate hero carousel
  useEffect(() => {
    const interval = setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % heroSlides.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [heroSlides.length])

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      {/* Debug Info - Development Only */}
      {process.env.NODE_ENV === 'development' && !productsLoading && (
        <div className="bg-blue-50 border-b border-blue-200 py-2 px-4 text-xs">
          <p className="text-blue-800">
            🔍 Debug: Total Products: {allProducts.length} | Featured: {featuredProducts.length} | Deals: {todaysDeals.length} | 
            Best Sellers: {bestSellers.length} | New Arrivals: {newArrivals.length}
            {allProducts.length === 0 && ' ⚠️ No products found! Check API and database.'}
          </p>
        </div>
      )}
      
      {/* Trust Badges - Modern Clean Style */}
      <section className="bg-white border-b border-gray-200 py-4">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12 text-sm">
            <div className="flex items-center gap-2 text-gray-700">
              <Truck className="w-4 h-4 text-primary-500" />
              <span className="font-medium">Free Shipping</span>
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <RotateCcw className="w-4 h-4 text-primary-500" />
              <span className="font-medium">30-day Returns</span>
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <Shield className="w-4 h-4 text-primary-500" />
              <span className="font-medium">Secure Payments</span>
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <CheckCircle className="w-4 h-4 text-primary-500" />
              <span className="font-medium">24/7 Support</span>
            </div>
          </div>
        </div>
      </section>

      {/* Hero Section - Modern Clean Style */}
      <section className="bg-white py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            {/* Hero Carousel - Modern Style */}
            <div className="relative mb-12">
              <div className="overflow-hidden rounded-2xl bg-gray-50 p-8 md:p-12 border border-gray-200">
                <div 
                  className="flex transition-transform duration-500 ease-in-out"
                  style={{ transform: `translateX(-${heroSlide * 100}%)` }}
                >
                  {heroSlides.map((slide, index) => (
                    <div key={index} className="min-w-full text-center">
                      <div className="mb-8">
                        <div className="text-6xl md:text-7xl mb-6">{slide.image}</div>
                        <h1 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
                          {slide.title}
                        </h1>
                        <p className="text-xl md:text-2xl mb-4 text-gray-700 font-medium">
                          {slide.subtitle}
                        </p>
                        <p className="text-base md:text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
                          {slide.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Carousel Controls - Modern Style */}
              <div className="flex justify-center gap-2 mt-8">
                {heroSlides.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setHeroSlide(index)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      heroSlide === index 
                        ? 'bg-primary-500 w-8' 
                        : 'bg-gray-300 w-2 hover:bg-gray-400'
                    }`}
                    aria-label={`Go to slide ${index + 1}`}
                  />
                ))}
              </div>
            </div>

            {/* CTA Button - Modern Style */}
            <div className="text-center">
              <Link
                href="/products"
                className="btn-modern inline-flex items-center gap-2 px-8 py-3 text-base font-semibold"
              >
                Shop Now
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Category - Modern Clean Style */}
      {categories && categories.length > 0 && (
        <section className="bg-white py-12">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Shop by Category</h2>
              <div className="hidden md:flex items-center gap-2">
                <button
                  onClick={() => {
                    const section = document.getElementById('todays-deals')
                    section?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }}
                  className="text-sm text-gray-600 hover:text-primary-600 transition-colors font-medium px-3 py-1.5 rounded-lg hover:bg-gray-100"
                >
                  Today's Deals
                </button>
                <button
                  onClick={() => {
                    const section = document.getElementById('featured-products')
                    section?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }}
                  className="text-sm text-gray-600 hover:text-primary-600 transition-colors font-medium px-3 py-1.5 rounded-lg hover:bg-gray-100"
                >
                  Featured
                </button>
                <button
                  onClick={() => {
                    const section = document.getElementById('best-sellers')
                    section?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }}
                  className="text-sm text-gray-600 hover:text-primary-600 transition-colors font-medium px-3 py-1.5 rounded-lg hover:bg-gray-100"
                >
                  Best Sellers
                </button>
                <button
                  onClick={() => {
                    const section = document.getElementById('new-arrivals')
                    section?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }}
                  className="text-sm text-gray-600 hover:text-primary-600 transition-colors font-medium px-3 py-1.5 rounded-lg hover:bg-gray-100"
                >
                  New Arrivals
                </button>
              </div>
            </div>
            {categoriesLoading ? (
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="flex-shrink-0 w-24 bg-gray-100 rounded-lg p-3 text-center animate-pulse">
                    <div className="w-10 h-10 bg-gray-200 rounded-full mx-auto mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded mb-1"></div>
                    <div className="h-2 bg-gray-200 rounded w-2/3 mx-auto"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                {categories.slice(0, 12).map((category: any) => (
                  <Link
                    key={category.id}
                    href={`/products?category=${encodeURIComponent(category.id)}`}
                    className="flex-shrink-0 w-24 modern-card p-3 text-center hover:border-primary-500 transition-all group"
                  >
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-2 group-hover:bg-primary-500 transition-colors">
                      <ShoppingBag className="w-5 h-5 text-primary-600 group-hover:text-white transition-colors" />
                    </div>
                    <h3 className="font-semibold text-xs mb-0.5 line-clamp-1 text-gray-900 group-hover:text-primary-600 transition-colors">
                      {category.name}
                    </h3>
                    <p className="text-[9px] text-gray-500">
                      {allProducts.filter((p: any) => p.categoryId === category.id && (p.stock || 0) > 0).length} items
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Today's Deals - Colorful Modern */}
      {todaysDeals.length > 0 && (
        <section id="todays-deals" className="bg-gradient-to-br from-primary-50 via-white to-secondary-50 py-20 scroll-mt-20">
          <div className="container mx-auto px-8">
            <div className="flex items-center justify-between mb-12">
              <div className="flex items-center gap-4">
                <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary-600 to-secondary-500 bg-clip-text text-transparent">
                  Today's Deals
                </h2>
                <span className="px-4 py-1 bg-gradient-to-r from-primary-600 to-secondary-500 text-white text-xs font-semibold rounded-full">
                  Limited Time
                </span>
              </div>
              <Link
                href="/products"
                className="text-gray-600 hover:text-primary-600 text-sm font-semibold flex items-center gap-2 transition-colors"
              >
                See all deals
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            {productsLoading ? (
              <div className="flex gap-3 overflow-x-auto pb-3 scrollbar-hide">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="flex-shrink-0 w-44 bg-white border border-gray-200 rounded-lg p-2 animate-pulse">
                    <div className="w-full h-28 bg-gray-200 rounded mb-2"></div>
                    <div className="h-2.5 bg-gray-200 rounded mb-1.5"></div>
                    <div className="h-2.5 bg-gray-200 rounded w-2/3"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex gap-3 overflow-x-auto pb-3 scrollbar-hide">
                {todaysDeals.slice(0, 6).map((product: any) => (
                  <ProductCard key={product.id} product={product} compact />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Featured Products - Modern Clean Style */}
      {allProducts.length > 0 && (
        <section id="featured-products" className="bg-white py-12 scroll-mt-20">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
                Featured Products
              </h2>
              <Link
                href="/products"
                className="text-gray-600 hover:text-primary-600 text-sm font-semibold flex items-center gap-2 transition-colors"
              >
                View All
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            {productsLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                {[...Array(12)].map((_, i) => (
                  <div key={i} className="bg-white rounded-lg p-2 animate-pulse border border-gray-200">
                    <div className="w-full h-32 bg-gray-200 rounded mb-2"></div>
                    <div className="h-2.5 bg-gray-200 rounded mb-1.5"></div>
                    <div className="h-2.5 bg-gray-200 rounded w-2/3"></div>
                  </div>
                ))}
              </div>
            ) : featuredProducts.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                {featuredProducts.map((product: any) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : allProducts.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                {allProducts.slice(0, 12).map((product: any) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 bg-gray-50 rounded-lg border border-gray-200">
                <Package className="w-20 h-20 mx-auto mb-4 text-gray-300" />
                <p className="text-gray-700 text-lg">No products available at the moment</p>
                <p className="text-gray-500 text-sm mt-2">
                  {productsError ? 'Error loading products. Please refresh the page.' : 'Check back soon for new arrivals!'}
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Best Sellers Section - Modern Clean Style */}
      {allProducts.length > 0 && bestSellers.length > 0 && (
        <section id="best-sellers" className="bg-white py-12 scroll-mt-20">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <TrendingUp className="w-6 h-6 text-primary-500" />
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
                  Best Sellers
                </h2>
              </div>
              <Link
                href="/products"
                className="text-gray-600 hover:text-primary-600 text-sm font-semibold flex items-center gap-2 transition-colors"
              >
                View All
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
              {bestSellers.map((product: any) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* New Arrivals Section - Modern Clean Style */}
      {allProducts.length > 0 && newArrivals.length > 0 && (
        <section id="new-arrivals" className="bg-gray-50 py-12 scroll-mt-20">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <Clock className="w-6 h-6 text-primary-500" />
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
                  New Arrivals
                </h2>
              </div>
              <Link
                href="/products"
                className="text-gray-600 hover:text-primary-600 text-sm font-semibold flex items-center gap-2 transition-colors"
              >
                View All
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
              {newArrivals.map((product: any) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Top Rated Section - Modern Clean Style */}
      {allProducts.length > 0 && topRated.length > 0 && (
        <section className="bg-white py-12">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <Award className="w-6 h-6 text-primary-500" />
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
                  Top Rated Products
                </h2>
              </div>
              <Link
                href="/products"
                className="text-gray-600 hover:text-primary-600 text-sm font-semibold flex items-center gap-2 transition-colors"
              >
                View All
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
              {topRated.map((product: any) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}


      {/* Category-Specific Product Sections - Tendril Style */}
      {Object.entries(categoryProducts).slice(0, 3).map(([categoryName, catProducts], index) => (
        catProducts.length > 0 && (
          <section key={categoryName} className={`section-tendril ${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}`}>
            <div className="container mx-auto px-4">
              <div className="flex items-center justify-between mb-12">
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight">
                  {categoryName}
                </h2>
                <Link
                  href={`/products?category=${encodeURIComponent(categories?.find((c: any) => c.name === categoryName)?.id || '')}`}
                  className="text-gray-700 hover:text-gray-900 text-sm font-medium flex items-center gap-1 transition-colors tracking-tight"
                >
                  View All
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                {catProducts.map((product: any) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </section>
        )
      ))}

      {/* Email Subscription - Exact Tendril Style */}
      <section className="section-tendril bg-white border-t border-gray-200">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 tracking-tight">
              Join the MANAM MART Community 🌱
            </h2>
            <p className="text-lg text-gray-600 mb-8 font-normal">
              Subscribe to get updates on new products, exclusive deals, and shopping tips.
            </p>
            <form className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto">
              <input
                type="email"
                placeholder="Your email address"
                className="input-tendril flex-1"
              />
              <button
                type="submit"
                className="btn-tendril btn-tendril-primary px-8 py-3 whitespace-nowrap"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />

      {/* Chatbot */}
      <Chatbot />
    </div>
  )
}

// Product Card Component - Barcelona Style
function ProductCard({ product, compact = false }: { product: any, compact?: boolean }) {
  const discount = product.originalPrice ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : null
  
  return (
    <Link
      href={`/products/${product.id}`}
      className={`product-card-modern ${compact ? 'flex-shrink-0 w-44' : ''} block`}
    >
      <div className={`relative ${compact ? 'h-28' : 'aspect-square'} bg-white overflow-hidden mb-4`}>
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-contain p-6 group-hover:opacity-80 transition-opacity duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-50">
            <Package className="w-8 h-8 text-gray-400" />
          </div>
        )}
        {discount && (
          <div className="absolute top-4 right-4 bg-black text-white px-3 py-1 text-xs font-normal">
            -{discount}%
          </div>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-white/95 backdrop-blur-sm flex items-center justify-center">
            <span className="text-gray-600 px-3 py-1.5 text-xs font-normal">
              Out of Stock
            </span>
          </div>
        )}
      </div>
      <div className={`${compact ? 'px-0' : 'px-2'}`}>
        <h3 className={`font-normal ${compact ? 'text-xs' : 'text-sm'} mb-2 line-clamp-2 ${compact ? 'min-h-[2rem]' : 'min-h-[2.5rem]'} text-black group-hover:opacity-70 transition-opacity leading-relaxed`}>
          {product.name}
        </h3>
        <div className="flex items-center gap-2 mb-3">
          <p className={`${compact ? 'text-xs' : 'text-sm'} font-normal text-black`}>
            {formatPrice(product.price || 0)}
          </p>
          {product.originalPrice && product.originalPrice > product.price && (
            <p className={`${compact ? 'text-[10px]' : 'text-xs'} text-gray-500 line-through font-normal`}>
              {formatPrice(product.originalPrice)}
            </p>
          )}
        </div>
      </div>
    </Link>
  )
}

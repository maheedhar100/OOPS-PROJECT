'use client'

import { useQuery } from '@tanstack/react-query'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Package, MapPin, Filter, Search, Navigation } from 'lucide-react'
import Navbar from '@/components/Navbar'
import { formatPrice } from '@/lib/format-price'
import { calculateDistance } from '@/lib/google-maps'

export default function ProductsPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [priceRange, setPriceRange] = useState([0, 500000])
  const [showLocalOnly, setShowLocalOnly] = useState(false)
  const [selectedCity, setSelectedCity] = useState('')
  const [selectedState, setSelectedState] = useState('')
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number; city?: string } | null>(null)
  const [isTracking, setIsTracking] = useState(false)
  const [watchId, setWatchId] = useState<number | null>(null)
  const [maxDistance, setMaxDistance] = useState<number | null>(null) // Distance filter in km
  const [sortByDistance, setSortByDistance] = useState(false)

  // Cleanup tracking on unmount
  useEffect(() => {
    return () => {
      if (watchId !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId)
      }
    }
  }, [watchId])

  // Function to update location from coordinates
  const updateLocationFromCoords = async (lat: number, lng: number) => {
    try {
      const res = await fetch('/api/location', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lat, lng }),
      })
      const data = await res.json()
      if (data.city) {
        setUserLocation({
          lat,
          lng,
          city: data.city,
        })
        setSelectedCity(data.city)
        if (data.state) {
          setSelectedState(data.state)
        }
      }
    } catch (error) {
      console.error('Error getting location:', error)
    }
  }

  // Get user's current location (one-time)
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser. Please use Chrome, Firefox, or Edge.')
      return
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        await updateLocationFromCoords(position.coords.latitude, position.coords.longitude)
      },
      (error) => {
        console.error('Location error:', error)
        let errorMessage = 'Could not get your location. '
        
        if (error.code === 1) {
          errorMessage += 'Please allow location access in your browser settings (click the lock icon in address bar).'
        } else if (error.code === 2) {
          errorMessage += 'Location unavailable. Please check your device location settings.'
        } else if (error.code === 3) {
          errorMessage += 'Location request timed out. Please try again.'
        } else {
          errorMessage += error.message || 'Unknown error.'
        }
        
        alert(errorMessage)
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000, // Accept cached position if less than 1 minute old
      }
    )
  }

  // Toggle live location tracking
  const handleToggleTracking = () => {
    if (isTracking) {
      // Stop tracking
      if (watchId !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId)
        setWatchId(null)
      }
      setIsTracking(false)
    } else {
      // Start tracking
      if (!navigator.geolocation) {
        alert('Geolocation is not supported by your browser')
        return
      }

      const id = navigator.geolocation.watchPosition(
        async (position) => {
          await updateLocationFromCoords(position.coords.latitude, position.coords.longitude)
        },
        (error) => {
          console.error('Error tracking location:', error)
          alert('Error tracking location: ' + error.message)
          setIsTracking(false)
          if (watchId !== null) {
            navigator.geolocation.clearWatch(watchId)
            setWatchId(null)
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      )
      setWatchId(id)
      setIsTracking(true)
    }
  }

  const { data: products, isLoading, error } = useQuery({
    queryKey: ['products', searchQuery, selectedCategory, priceRange, showLocalOnly, selectedCity, selectedState],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (searchQuery) params.append('search', searchQuery)
      if (selectedCategory) params.append('category', selectedCategory)
      params.append('minPrice', priceRange[0].toString())
      params.append('maxPrice', priceRange[1].toString())
      if (showLocalOnly) params.append('localOnly', 'true')
      if (selectedCity) params.append('city', selectedCity)
      if (selectedState) params.append('state', selectedState)
      
      const res = await fetch(`/api/products?${params}`)
      if (!res.ok) {
        throw new Error('Failed to fetch products')
      }
      const data = await res.json()
      // Ensure we always return an array
      const productArray = Array.isArray(data) ? data : []
      console.log('Products fetched:', productArray.length)
      return productArray
    },
    retry: 2,
    staleTime: 30000,
  })

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await fetch('/api/categories')
      const data = await res.json()
      // Ensure we always return an array
      return Array.isArray(data) ? data : []
    },
  })

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-primary-50/20 to-accent-50/20">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-3 text-gray-900">
            Browse Products
          </h1>
          <p className="text-gray-600 text-lg">Discover amazing products from local retailers</p>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <div className="modern-card p-6 sticky top-24">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                  <Filter className="w-5 h-5 text-primary-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Filters</h2>
              </div>

              {/* Search */}
              <div className="mb-6">
                <label className="block text-sm font-semibold mb-2">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all text-gray-900 placeholder:text-gray-400 bg-white"
                  />
                </div>
              </div>

              {/* Categories */}
              <div className="mb-6">
                <label className="block text-sm font-semibold mb-2">Category</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="">All Categories</option>
                  {(Array.isArray(categories) ? categories : []).map((cat: any) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price Range */}
              <div className="mb-6">
                <label className="block text-sm font-semibold mb-2">
                  Price Range: ₹{priceRange[0].toLocaleString('en-IN')} - ₹{priceRange[1].toLocaleString('en-IN')}
                </label>
                <div className="space-y-2">
                  <input
                    type="range"
                    min="0"
                    max="500000"
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                    className="w-full"
                  />
                </div>
              </div>

              {/* Local Products Only */}
              <div className="mb-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showLocalOnly}
                    onChange={(e) => setShowLocalOnly(e.target.checked)}
                    className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                  />
                  <span className="text-sm font-medium">Local Products Only</span>
                </label>
              </div>

              {/* Location Filter */}
              <div className="mb-6">
                <label className="block text-sm font-semibold mb-2">City</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Filter by city..."
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                  <div className="flex gap-1">
                    <button
                      onClick={handleGetLocation}
                      className="px-3 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                      title="Get my location"
                    >
                      <Navigation className="w-4 h-4" />
                    </button>
                    <button
                      onClick={handleToggleTracking}
                      className={`px-3 py-2 rounded-lg transition-colors ${
                        isTracking
                          ? 'bg-red-600 text-white hover:bg-red-700'
                          : 'bg-green-600 text-white hover:bg-green-700'
                      }`}
                      title={isTracking ? 'Stop live tracking' : 'Start live tracking'}
                    >
                      <div className={`w-3 h-3 rounded-full ${isTracking ? 'bg-white animate-pulse' : 'bg-white'}`} />
                    </button>
                  </div>
                </div>
                {userLocation && (
                  <p className="text-xs text-gray-500 mt-1 flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${isTracking ? 'bg-green-500 animate-pulse' : 'bg-blue-500'}`} />
                    {isTracking ? 'Live tracking' : 'Location set'}: {userLocation.city}
                  </p>
                )}
              </div>

              <div className="mb-6">
                <label className="block text-sm font-semibold mb-2">State</label>
                <input
                  type="text"
                  placeholder="Filter by state..."
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>

              {/* Distance Filter */}
              {userLocation && (
                <div className="mb-6">
                  <label className="block text-sm font-semibold mb-2">
                    Distance from you
                  </label>
                  <select
                    value={maxDistance || ''}
                    onChange={(e) => setMaxDistance(e.target.value ? parseFloat(e.target.value) : null)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="">All distances</option>
                    <option value="5">Within 5 km</option>
                    <option value="10">Within 10 km</option>
                    <option value="25">Within 25 km</option>
                    <option value="50">Within 50 km</option>
                    <option value="100">Within 100 km</option>
                  </select>
                  <label className="flex items-center gap-2 mt-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sortByDistance}
                      onChange={(e) => setSortByDistance(e.target.checked)}
                      className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-600">Sort by distance (nearest first)</span>
                  </label>
                </div>
              )}

              <button
                onClick={() => {
                  setSearchQuery('')
                  setSelectedCategory('')
                  setPriceRange([0, 500000])
                  setShowLocalOnly(false)
                  setSelectedCity('')
                  setSelectedState('')
                  setMaxDistance(null)
                  setSortByDistance(false)
                }}
                className="w-full py-2 text-sm text-gray-600 hover:text-primary-600"
              >
                Clear Filters
              </button>
            </div>
          </div>

          {/* Products Grid */}
          <div className="lg:col-span-3">
            {error && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl">
                <p className="text-red-700">Error loading products: {error.message}</p>
              </div>
            )}
            {isLoading ? (
              <div className="grid md:grid-cols-3 gap-6">
                {[...Array(9)].map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl shadow-lg p-4 animate-pulse">
                    <div className="w-full h-48 bg-gray-200 rounded-xl mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                  </div>
                ))}
              </div>
            ) : (
              <>
                {products && products.length > 0 && (
                  <div className="mb-4 text-sm text-gray-600">
                    Showing {(() => {
                      let filteredProducts = Array.isArray(products) ? products : []
                      if (userLocation && (maxDistance || sortByDistance)) {
                        filteredProducts = filteredProducts.map((product: any) => {
                          let distance: number | null = null
                          if (product.shop?.latitude && product.shop?.longitude) {
                            distance = calculateDistance(
                              userLocation.lat,
                              userLocation.lng,
                              product.shop.latitude,
                              product.shop.longitude
                            )
                          }
                          return { ...product, distance }
                        })
                        if (maxDistance) {
                          filteredProducts = filteredProducts.filter((p: any) => 
                            p.distance !== null && p.distance <= maxDistance
                          )
                        }
                      }
                      return filteredProducts.length
                    })()} of {Array.isArray(products) ? products.length : 0} products
                  </div>
                )}
              <div className="grid md:grid-cols-3 gap-6">
                {(() => {
                  let filteredProducts = Array.isArray(products) ? products : []
                  
                  // Calculate distances and filter/sort if user location is available
                  if (userLocation && (maxDistance || sortByDistance)) {
                    filteredProducts = filteredProducts.map((product: any) => {
                      let distance: number | null = null
                      if (product.shop?.latitude && product.shop?.longitude) {
                        distance = calculateDistance(
                          userLocation.lat,
                          userLocation.lng,
                          product.shop.latitude,
                          product.shop.longitude
                        )
                      }
                      return { ...product, distance }
                    })
                    
                    // Filter by max distance
                    if (maxDistance) {
                      filteredProducts = filteredProducts.filter((p: any) => 
                        p.distance !== null && p.distance <= maxDistance
                      )
                    }
                    
                    // Sort by distance
                    if (sortByDistance) {
                      filteredProducts.sort((a: any, b: any) => {
                        if (a.distance === null) return 1
                        if (b.distance === null) return -1
                        return a.distance - b.distance
                      })
                    }
                  }
                  
                  return filteredProducts
                })().length > 0 ? (
                  (() => {
                    let filteredProducts = Array.isArray(products) ? products : []
                    
                    if (userLocation && (maxDistance || sortByDistance)) {
                      filteredProducts = filteredProducts.map((product: any) => {
                        let distance: number | null = null
                        if (product.shop?.latitude && product.shop?.longitude) {
                          distance = calculateDistance(
                            userLocation.lat,
                            userLocation.lng,
                            product.shop.latitude,
                            product.shop.longitude
                          )
                        }
                        return { ...product, distance }
                      })
                      
                      if (maxDistance) {
                        filteredProducts = filteredProducts.filter((p: any) => 
                          p.distance !== null && p.distance <= maxDistance
                        )
                      }
                      
                      if (sortByDistance) {
                        filteredProducts.sort((a: any, b: any) => {
                          if (a.distance === null) return 1
                          if (b.distance === null) return -1
                          return a.distance - b.distance
                        })
                      }
                    }
                    
                    return filteredProducts
                  })().map((product: any) => (
                  <Link
                    key={product.id}
                    href={`/products/${product.id}`}
                    className="product-card-modern group"
                  >
                    <div className="relative h-48 bg-gray-50 overflow-hidden">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package className="w-16 h-16 text-gray-400" />
                          </div>
                        )}
                        {product.isLocal && (
                          <div className="absolute top-2 right-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 shadow-lg">
                            <MapPin className="w-3 h-3" />
                            Local
                          </div>
                        )}
                        {product.distance !== null && product.distance !== undefined && (
                          <div className="absolute top-2 left-2 bg-gradient-to-r from-blue-500 to-cyan-600 text-white px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 shadow-lg">
                            <Navigation className="w-3 h-3" />
                            {product.distance.toFixed(1)} km
                          </div>
                        )}
                      </div>
                    <div className="p-5">
                      <h3 className="font-semibold text-lg mb-2 line-clamp-1 text-gray-900 group-hover:text-primary-600 transition-colors">{product.name}</h3>
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">{product.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-2xl font-bold text-gray-900">
                          {formatPrice(product.price)}
                        </span>
                        {product.stock > 0 ? (
                          <span className="px-3 py-1 bg-green-50 border border-green-200 text-green-700 rounded-full text-xs font-semibold">
                            ✓ In Stock ({product.stock})
                          </span>
                        ) : (
                          <span className="px-3 py-1 bg-red-50 border border-red-200 text-red-700 rounded-full text-xs font-semibold">Out of Stock</span>
                        )}
                      </div>
                    </div>
                    </Link>
                  ))
                ) : (
                  <div className="text-center py-12 col-span-full">
                    <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 text-lg">No products match your filters</p>
                    <button
                      onClick={() => {
                        setSearchQuery('')
                        setSelectedCategory('')
                        setPriceRange([0, 500000])
                        setShowLocalOnly(false)
                        setSelectedCity('')
                        setSelectedState('')
                        setMaxDistance(null)
                        setSortByDistance(false)
                      }}
                      className="mt-4 px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                    >
                      Clear Filters
                    </button>
                  </div>
                )}
              </div>
              </>
            )}

            {Array.isArray(products) && products.length === 0 && !isLoading && (
              <div className="text-center py-16 bg-white/60 backdrop-blur-sm rounded-2xl border-2 border-dashed border-gray-300">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Package className="w-10 h-10 text-gray-400" />
                </div>
                <p className="text-gray-700 text-xl font-semibold mb-2">No products found</p>
                <p className="text-gray-500 mb-4">Try adjusting your filters or search terms</p>
                <button
                  onClick={() => {
                    setSearchQuery('')
                    setSelectedCategory('')
                    setPriceRange([0, 500000])
                    setShowLocalOnly(false)
                    setSelectedCity('')
                    setSelectedState('')
                    setMaxDistance(null)
                    setSortByDistance(false)
                  }}
                  className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}


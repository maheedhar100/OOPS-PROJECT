'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useState, useMemo, useEffect } from 'react'
import { CreditCard, Lock, CheckCircle, AlertCircle, MapPin, User, Phone, Building, Edit, Plus, Trash2, Shield, Truck, Package, ArrowRight, Wallet, Landmark, Navigation } from 'lucide-react'
import Navbar from '@/components/Navbar'
import toast from 'react-hot-toast'
import { formatPrice, formatPriceWithDecimals } from '@/lib/format-price'
import { indianStates, getCitiesForState } from '@/lib/indian-locations'
import { calculateDistance } from '@/lib/google-maps'

type PaymentMethodType = 'card' | 'upi' | 'netbanking' | 'wallet' | 'cod'
type CheckoutStep = 'delivery' | 'payment' | 'review'

export default function CheckoutPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const queryClient = useQueryClient()
  const [currentStep, setCurrentStep] = useState<CheckoutStep>('delivery')
  const [selectedAddress, setSelectedAddress] = useState<string | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('card')
  const [savedCardId, setSavedCardId] = useState<string | null>(null)
  const [cardDetails, setCardDetails] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: '',
    saveCard: false,
  })
  const [upiId, setUpiId] = useState('')
  const [selectedBank, setSelectedBank] = useState('')
  const [selectedWallet, setSelectedWallet] = useState('')
  const [expiryError, setExpiryError] = useState('')
  const [deliveryDate, setDeliveryDate] = useState<string>('')
  const [reminderEnabled, setReminderEnabled] = useState(true)
  const [selectedState, setSelectedState] = useState('')
  const [selectedCity, setSelectedCity] = useState('')
  const [newAddress, setNewAddress] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
  })
  const [showAddAddress, setShowAddAddress] = useState(false)
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [selectedShop, setSelectedShop] = useState<string | null>(null)
  const [nearbyShops, setNearbyShops] = useState<any[]>([])

  // Refetch cart when component mounts to ensure we have latest data
  useEffect(() => {
    if (session) {
      // Refetch cart immediately when checkout page loads to get latest items
      console.log('[Checkout] Refetching cart on mount...')
      queryClient.invalidateQueries({ queryKey: ['cart'] })
      queryClient.refetchQueries({ queryKey: ['cart'] })
    }
  }, [session, queryClient])

  const { data: cartItems, isLoading, refetch: refetchCart, isFetching } = useQuery({
    queryKey: ['cart'],
    queryFn: async () => {
      console.log('[Checkout] Fetching cart items...')
      const res = await fetch('/api/cart', {
        cache: 'no-store', // Always fetch fresh data
        headers: {
          'Cache-Control': 'no-cache',
        },
      })
      if (!res.ok) {
        console.error('[Checkout] Failed to fetch cart:', res.status)
        return []
      }
      const data = await res.json()
      console.log('[Checkout] Received cart items:', Array.isArray(data) ? data.length : 0)
      return Array.isArray(data) ? data : []
    },
    enabled: !!session,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    staleTime: 0, // Always refetch to get latest data
    gcTime: 0, // Don't cache, always fetch fresh
    retry: 2, // Retry failed requests
    retryDelay: 1000, // Wait 1 second between retries
  })

  const { data: addresses } = useQuery({
    queryKey: ['addresses'],
    queryFn: async () => {
      // In production, fetch from API
      const user = session?.user as any
      return [
        {
          id: '1',
          name: session?.user?.name || 'User',
          phone: '1234567890',
          address: user?.address || '123 Main Street',
          city: user?.city || 'Hyderabad',
          state: user?.state || 'Telangana',
          zipCode: user?.zipCode || '500081',
          isDefault: true,
        },
      ]
    },
    enabled: !!session,
  })

  const { data: savedCards } = useQuery({
    queryKey: ['saved-cards'],
    queryFn: async () => {
      // In production, fetch from API
      return []
    },
    enabled: !!session && paymentMethod === 'card',
  })

  // Fetch nearby shops when location is available
  const { data: shops } = useQuery({
    queryKey: ['shops', userLocation?.lat, userLocation?.lng, selectedCity, selectedState],
    queryFn: async () => {
      if (!userLocation && !selectedCity && !selectedState) return []
      
      const params = new URLSearchParams()
      if (userLocation) {
        params.append('lat', userLocation.lat.toString())
        params.append('lng', userLocation.lng.toString())
        params.append('maxDistance', '50')
      }
      if (selectedCity) params.append('city', selectedCity)
      if (selectedState) params.append('state', selectedState)
      
      const res = await fetch(`/api/shops?${params.toString()}`)
      const data = await res.json()
      return Array.isArray(data) ? data : []
    },
    enabled: !!session,
  })

  // Get user location
  useEffect(() => {
    if (typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          })
        },
        (error) => {
          console.log('Location access denied or unavailable:', error)
        }
      )
    }
  }, [])

  // Update nearby shops when shops data changes
  useEffect(() => {
    if (shops) {
      setNearbyShops(shops)
    }
  }, [shops])

  // Initialize state and city from default address
  useEffect(() => {
    if (addresses && addresses.length > 0 && !selectedState) {
      const defaultAddress = addresses.find((a: any) => a.isDefault) || addresses[0]
      if (defaultAddress) {
        setSelectedState(defaultAddress.state)
        setSelectedCity(defaultAddress.city)
      }
    }
  }, [addresses, selectedState])

  const placeOrderMutation = useMutation({
    mutationFn: async (orderData: any) => {
      console.log('[Checkout] Placing order with data:', orderData)
      
      // Validate order data before sending
      if (!orderData.items || !Array.isArray(orderData.items) || orderData.items.length === 0) {
        throw new Error('Cart is empty. Please add items to your cart.')
      }
      
      if (!orderData.total || orderData.total <= 0) {
        throw new Error('Invalid order total. Please try again.')
      }
      
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      })
      
      const responseData = await res.json()
      
      if (!res.ok) {
        console.error('[Checkout] Order placement failed:', responseData)
        const errorMessage = responseData.details 
          ? `${responseData.error}: ${JSON.stringify(responseData.details)}`
          : responseData.error || 'Failed to place order'
        throw new Error(errorMessage)
      }
      
      console.log('[Checkout] Order placed successfully:', responseData)
      return responseData
    },
    onSuccess: async (data) => {
      toast.success('Order placed successfully!')
      // Clear cart and refetch all related queries
      await queryClient.invalidateQueries({ queryKey: ['cart'] })
      await refetchCart()
      await queryClient.invalidateQueries({ queryKey: ['products'] })
      await queryClient.refetchQueries({ queryKey: ['products'] })
      await queryClient.invalidateQueries({ queryKey: ['retailer-products'] })
      await queryClient.refetchQueries({ queryKey: ['retailer-products'] })
      await queryClient.invalidateQueries({ queryKey: ['wholesaler-products'] })
      await queryClient.refetchQueries({ queryKey: ['wholesaler-products'] })
      await queryClient.invalidateQueries({ queryKey: ['orders'] })
      await queryClient.refetchQueries({ queryKey: ['orders'] })
      const orderId = data.orderId || data.id || data.order?.id
      if (orderId) {
        setTimeout(() => {
          router.push(`/orders/${orderId}`)
          router.refresh()
        }, 1000)
      } else {
        router.push('/dashboard/customer')
        router.refresh()
      }
    },
    onError: (error: any) => {
      console.error('[Checkout] Order placement error:', error)
      console.error('[Checkout] Error details:', error.message, error.stack)
      const errorMessage = error.message || 'Failed to place order. Please try again.'
      toast.error(errorMessage)
    },
  })

  const total = useMemo(() => {
    if (!cartItems || !Array.isArray(cartItems)) return 0
    return cartItems.reduce((sum: number, item: any) => {
      const price = parseFloat(item.product?.price) || 0
      const quantity = parseInt(item.quantity) || 0
      return sum + (price * quantity)
    }, 0)
  }, [cartItems])

  const subtotal = total || 0
  const shipping = 0
  const tax = (subtotal * 0.18) || 0 // 18% GST
  const finalTotal = Math.round((subtotal + shipping + tax) * 100) / 100 // Round to 2 decimal places

  const selectedAddressData = addresses?.find((a: any) => a.id === selectedAddress) || addresses?.[0] || null

  // Validate expiry date
  const validateExpiryDate = (expiry: string): boolean => {
    if (!expiry || expiry.length < 5) {
      setExpiryError('')
      return false
    }

    const [month, year] = expiry.split('/')
    if (!month || !year || month.length !== 2 || year.length !== 2) {
      setExpiryError('')
      return false
    }

    const monthNum = parseInt(month, 10)
    const yearNum = parseInt(year, 10)

    // Validate month (1-12)
    if (monthNum < 1 || monthNum > 12) {
      setExpiryError('Invalid month. Please enter a valid month (01-12)')
      return false
    }

    // Get current date
    const now = new Date()
    const currentYear = now.getFullYear() % 100 // Get last 2 digits
    const currentMonth = now.getMonth() + 1 // getMonth() returns 0-11

    // Check if date is in the past
    if (yearNum < currentYear || (yearNum === currentYear && monthNum < currentMonth)) {
      setExpiryError('Card has expired. Please enter a future date')
      return false
    }

    // Date is valid
    setExpiryError('')
    return true
  }

  // Cleanup Razorpay elements on component unmount
  useEffect(() => {
    return () => {
      // Clean up any Razorpay elements when component unmounts
      if (typeof window !== 'undefined') {
        const cleanup = () => {
          const razorpayElements = document.querySelectorAll('[id*="razorpay"], [class*="razorpay"], [data-razorpay]')
          razorpayElements.forEach((el) => {
            if (el.parentNode) {
              el.parentNode.removeChild(el)
            }
          })
          const iframes = document.querySelectorAll('iframe[src*="razorpay"], iframe[name*="razorpay"]')
          iframes.forEach((iframe) => {
            if (iframe.parentNode) {
              iframe.parentNode.removeChild(iframe)
            }
          })
          const overlays = document.querySelectorAll('div[style*="position: fixed"]')
          overlays.forEach((overlay: any) => {
            if (overlay.id?.includes('razorpay') || overlay.className?.includes('razorpay') || overlay.getAttribute('data-razorpay')) {
              if (overlay.parentNode) {
                overlay.parentNode.removeChild(overlay)
              }
            }
          })
        }
        cleanup()
        // Also cleanup after a delay to catch any late-rendered elements
        setTimeout(cleanup, 500)
      }
    }
  }, [])

  const handleNext = () => {
    if (currentStep === 'delivery') {
      if (!selectedAddressData) {
        toast.error('Please select a delivery address')
        return
      }
      setCurrentStep('payment')
    } else if (currentStep === 'payment') {
      if (paymentMethod === 'card' && !savedCardId) {
        if (!cardDetails.number || !cardDetails.name || !cardDetails.expiry || !cardDetails.cvv) {
          toast.error('Please fill in all card details')
          return
        }
        const cardNumber = cardDetails.number.replace(/\s/g, '')
        if (cardNumber.length !== 16 || !/^\d+$/.test(cardNumber)) {
          toast.error('Please enter a valid 16-digit card number')
          return
        }
        // Validate expiry date
        if (!validateExpiryDate(cardDetails.expiry)) {
          if (expiryError) {
            toast.error(expiryError)
          } else {
            toast.error('Please enter a valid expiry date (MM/YY)')
          }
          return
        }
      } else if (paymentMethod === 'upi' && !upiId) {
        toast.error('Please enter your UPI ID')
        return
      } else if (paymentMethod === 'netbanking' && !selectedBank) {
        toast.error('Please select a bank')
        return
      } else if (paymentMethod === 'wallet' && !selectedWallet) {
        toast.error('Please select a wallet')
        return
      }
      setCurrentStep('review')
    }
  }

  const handlePlaceOrder = async () => {
    if (!cartItems || cartItems.length === 0) {
      toast.error('Your cart is empty')
      return
    }

    if (!selectedAddressData) {
      toast.error('Please select a delivery address')
      setCurrentStep('delivery')
      return
    }

    // For COD, place order directly
    if (paymentMethod === 'cod') {
      // Validate delivery date for COD
      if (!deliveryDate) {
        toast.error('Please select a delivery date for Cash on Delivery orders')
        return
      }
      
      const selectedDate = new Date(deliveryDate)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      
      if (selectedDate < today) {
        toast.error('Delivery date cannot be in the past')
        return
      }
      
      const orderData = {
        items: cartItems.map((item: any) => ({
          productId: item.productId || item.product?.id,
          quantity: item.quantity || 1,
          price: parseFloat(item.product?.price) || 0,
        })),
        total: finalTotal,
        paymentMethod: 'offline',
        deliveryAddress: selectedAddressData?.address || '',
        deliveryCity: selectedAddressData?.city || '',
        deliveryState: selectedAddressData?.state || '',
        deliveryZipCode: selectedAddressData?.zipCode || '',
        deliveryDate: deliveryDate,
        reminderEnabled: reminderEnabled,
      }
      placeOrderMutation.mutate(orderData)
      return
    }

    // For online payments, create Razorpay order or use mock payment
    try {
      // Round amount to 2 decimal places to avoid floating point precision issues
      const roundedAmount = Math.round(finalTotal * 100) / 100
      
      if (roundedAmount <= 0) {
        toast.error('Invalid order amount')
        return
      }
      
      // Create Razorpay order
      const razorpayRes = await fetch('/api/payments/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: roundedAmount,
          currency: 'INR',
          receipt: `receipt_${Date.now()}`,
        }),
      })

      if (!razorpayRes.ok) {
        const errorData = await razorpayRes.json().catch(() => ({}))
        toast.error(errorData.error || 'Failed to initialize payment')
        return
      }

      const razorpayOrder = await razorpayRes.json()

      // If mock order, process directly without opening Razorpay
      if (razorpayOrder.mock) {
        // Store order data
        const orderData = {
          items: cartItems.map((item: any) => ({
            productId: item.productId || item.product?.id,
            quantity: item.quantity || 1,
            price: parseFloat(item.product?.price) || 0,
          })),
          total: finalTotal,
          paymentMethod: 'online',
          paymentId: `mock_payment_${Date.now()}`,
          razorpayOrderId: razorpayOrder.id,
          deliveryAddress: selectedAddressData?.address || '',
          deliveryCity: selectedAddressData?.city || '',
          deliveryState: selectedAddressData?.state || '',
          deliveryZipCode: selectedAddressData?.zipCode || '',
        }
        
        // Place order directly
        placeOrderMutation.mutate(orderData)
        return
      }

      if (!razorpayOrder || !razorpayOrder.id) {
        toast.error('Invalid payment response')
        return
      }

      // Open Razorpay checkout
      openRazorpayCheckout(razorpayOrder, roundedAmount)
    } catch (error: any) {
      console.error('Payment initialization error:', error)
      toast.error(error.message || 'Failed to initialize payment')
    }
  }

  const openRazorpayCheckout = (order: any, amount: number) => {
    if (typeof window === 'undefined') {
      toast.error('Payment gateway not available')
      return
    }

    if (!order || !order.id) {
      toast.error('Invalid payment order')
      return
    }

    // Load Razorpay script dynamically
    const loadRazorpayScript = () => {
      return new Promise((resolve, reject) => {
        if ((window as any).Razorpay) {
          resolve((window as any).Razorpay)
          return
        }

        console.log('[Razorpay] Loading Razorpay script...')
        const script = document.createElement('script')
        script.src = 'https://checkout.razorpay.com/v1/checkout.js'
        script.async = true
        script.onload = () => {
          console.log('[Razorpay] Script loaded successfully')
          if ((window as any).Razorpay) {
            resolve((window as any).Razorpay)
          } else {
            reject(new Error('Razorpay object not found after script load'))
          }
        }
        script.onerror = (error) => {
          console.error('[Razorpay] Script load error:', error)
          reject(new Error('Failed to load Razorpay script'))
        }
        document.body.appendChild(script)
      })
    }

    loadRazorpayScript()
      .then((Razorpay: any) => {
        // Check if Razorpay key is configured
        const razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || ''
        if (!razorpayKey) {
          console.warn('[Razorpay] Key not configured, using mock payment')
          // If no key, use mock payment
          const orderData = {
            items: (cartItems || []).map((item: any) => ({
              productId: item.productId || item.product?.id,
              quantity: item.quantity || 1,
              price: parseFloat(item.product?.price) || 0,
            })),
            total: finalTotal,
            paymentMethod: 'online',
            paymentId: `mock_payment_${Date.now()}`,
            razorpayOrderId: order.id,
            deliveryAddress: selectedAddressData?.address || '',
            deliveryCity: selectedAddressData?.city || '',
            deliveryState: selectedAddressData?.state || '',
            deliveryZipCode: selectedAddressData?.zipCode || '',
          }
          placeOrderMutation.mutate(orderData)
          return
        }

        // Store order data in sessionStorage for after payment
        try {
          sessionStorage.setItem('razorpay_order_data', JSON.stringify({
            items: (cartItems || []).map((item: any) => ({
              productId: item.productId || item.product?.id,
              quantity: item.quantity || 1,
              price: parseFloat(item.product?.price) || 0,
            })),
            total: finalTotal,
            deliveryAddress: selectedAddressData?.address || '',
            deliveryCity: selectedAddressData?.city || '',
            deliveryState: selectedAddressData?.state || '',
            deliveryZipCode: selectedAddressData?.zipCode || '',
            razorpayOrderId: order.id,
          }))
        } catch (error: any) {
          console.error('[Razorpay] Error storing order data:', error)
        }

        console.log('[Razorpay] Opening checkout with key:', razorpayKey.substring(0, 10) + '...')
        const options = {
          key: razorpayKey,
          amount: order.amount, // Amount in paise
          currency: order.currency || 'INR',
          name: 'MANAM MART',
          description: `Order Payment - ${cartItems?.length || 0} item(s)`,
          order_id: order.id,
          image: '/logo.png', // Optional: Add your logo
          handler: async function (response: any) {
            console.log('[Razorpay] Payment success handler called:', response)
            // Verify payment on server
            try {
              if (!response.razorpay_order_id || !response.razorpay_payment_id || !response.razorpay_signature) {
                console.error('[Razorpay] Missing payment response data:', response)
                toast.error('Invalid payment response. Please try again.')
                return
              }

              const verifyRes = await fetch('/api/payments/razorpay/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                }),
              })

              const verifyData = await verifyRes.json()
              console.log('[Razorpay] Verification response:', verifyData)

              if (verifyData.verified) {
                // Get order data from sessionStorage
                const orderDataStr = sessionStorage.getItem('razorpay_order_data')
                if (orderDataStr) {
                  try {
                    const orderData = JSON.parse(orderDataStr)
                    orderData.paymentMethod = 'online'
                    orderData.paymentId = response.razorpay_payment_id
                    orderData.razorpayOrderId = response.razorpay_order_id
                    
                    console.log('[Razorpay] Placing order with data:', orderData)
                    // Place order
                    placeOrderMutation.mutate(orderData)
                    
                    // Clear sessionStorage
                    sessionStorage.removeItem('razorpay_order_data')
                  } catch (parseError: any) {
                    console.error('[Razorpay] Error parsing order data:', parseError)
                    toast.error('Error processing order. Please contact support.')
                  }
                } else {
                  console.error('[Razorpay] Order data not found in sessionStorage')
                  toast.error('Order data not found. Please try again.')
                }
              } else {
                console.error('[Razorpay] Payment verification failed:', verifyData)
                const errorMsg = verifyData.error || 'Payment verification failed. Please check your payment details and try again.'
                toast.error(errorMsg)
              }
            } catch (error: any) {
              console.error('[Razorpay] Payment verification error:', error)
              console.error('[Razorpay] Error stack:', error.stack)
              toast.error(error.message || 'Failed to verify payment. Please try again.')
            }
          },
          prefill: {
            name: session?.user?.name || '',
            email: session?.user?.email || '',
            contact: (session?.user as any)?.phone || '',
          },
          theme: {
            color: '#6366f1',
          },
          modal: {
            ondismiss: function() {
              console.log('[Razorpay] Payment modal dismissed by user')
              toast.error('Payment cancelled')
            },
          },
        }

        console.log('[Razorpay] Initializing Razorpay checkout...')
        try {
          const razorpay = new Razorpay(options)
          
          // Add error handler for Razorpay payment failures
          razorpay.on('payment.failed', function (response: any) {
            console.error('[Razorpay] Payment failed:', response)
            const errorDescription = response.error?.description || response.error?.reason || 'Payment processing failed. Please check your credit card details and try again.'
            toast.error(errorDescription)
            
            // Clear sessionStorage on payment failure
            try {
              sessionStorage.removeItem('razorpay_order_data')
            } catch (e) {
              console.error('[Razorpay] Error clearing sessionStorage:', e)
            }
          })
          
          // Log before opening
          console.log('[Razorpay] Opening Razorpay checkout modal...')
          razorpay.open()
          console.log('[Razorpay] Razorpay checkout modal opened successfully')
        } catch (error: any) {
          console.error('[Razorpay] Error initializing or opening checkout:', error)
          console.error('[Razorpay] Error details:', error.message, error.stack)
          toast.error('Failed to open payment gateway. Please try again.')
          
          // Fallback to mock payment if Razorpay fails
          const orderData = {
            items: (cartItems || []).map((item: any) => ({
              productId: item.productId || item.product?.id,
              quantity: item.quantity || 1,
              price: parseFloat(item.product?.price) || 0,
            })),
            total: finalTotal,
            paymentMethod: 'online',
            paymentId: `mock_payment_${Date.now()}`,
            razorpayOrderId: order.id,
            deliveryAddress: selectedAddressData?.address || '',
            deliveryCity: selectedAddressData?.city || '',
            deliveryState: selectedAddressData?.state || '',
            deliveryZipCode: selectedAddressData?.zipCode || '',
          }
          placeOrderMutation.mutate(orderData)
        }
      })
      .catch((error: any) => {
        console.error('[Razorpay] Error loading Razorpay script:', error)
        console.error('[Razorpay] Error details:', error.message, error.stack)
        
        // If Razorpay fails to load, fall back to mock payment
        console.log('[Razorpay] Falling back to mock payment due to script load failure')
        toast.error('Payment gateway unavailable. Processing order with mock payment.')
        
        const orderData = {
          items: (cartItems || []).map((item: any) => ({
            productId: item.productId || item.product?.id,
            quantity: item.quantity || 1,
            price: parseFloat(item.product?.price) || 0,
          })),
          total: finalTotal,
          paymentMethod: 'online',
          paymentId: `mock_payment_${Date.now()}`,
          razorpayOrderId: order.id || `mock_order_${Date.now()}`,
          deliveryAddress: selectedAddressData?.address || '',
          deliveryCity: selectedAddressData?.city || '',
          deliveryState: selectedAddressData?.state || '',
          deliveryZipCode: selectedAddressData?.zipCode || '',
        }
        placeOrderMutation.mutate(orderData)
      })
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-8 text-center">
          <h1 className="text-2xl font-bold mb-4">Please sign in to checkout</h1>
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

  // Show loading state while fetching cart
  if (isLoading || isFetching) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold">Loading your cart...</h2>
          <p className="text-gray-600 mt-2">Please wait while we fetch your cart items</p>
        </div>
      </div>
    )
  }

  // Only show empty cart message after loading is complete
  if (!isLoading && !isFetching && (!cartItems || cartItems.length === 0)) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-8 text-center">
          <h1 className="text-2xl font-bold mb-4">Your cart is empty</h1>
          <button
            onClick={() => router.push('/products')}
            className="px-6 py-3 bg-primary-600 text-white rounded-xl"
          >
            Browse Products
          </button>
        </div>
      </div>
    )
  }

  // Check if using test mode (Razorpay)
  const isTestMode = typeof window !== 'undefined' && 
    (process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.startsWith('rzp_test_') || !process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID)

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-primary-50/20 to-secondary-50/20">
      <Navbar />
      <div className="container mx-auto px-6 py-12 max-w-7xl">
        {/* Test Mode Indicator */}
        {isTestMode && (
          <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-yellow-600" />
            <p className="text-sm text-yellow-800">
              <strong>Test Mode Active:</strong> Using PayU test API. No real money will be charged.
              Use test card: <code className="bg-yellow-100 px-1 rounded">5123456789012346</code>
            </p>
          </div>
        )}
        {/* Progress Indicator - Amazon Style */}
        <div className="mb-8">
          <div className="flex items-center justify-center gap-4">
            {[
              { step: 'delivery', label: 'Delivery', icon: Truck },
              { step: 'payment', label: 'Payment', icon: CreditCard },
              { step: 'review', label: 'Review', icon: CheckCircle },
            ].map(({ step, label, icon: Icon }, index) => {
              const stepIndex = ['delivery', 'payment', 'review'].indexOf(currentStep)
              const isCompleted = index < stepIndex
              const isCurrent = index === stepIndex
              return (
                <div key={step} className="flex items-center">
                  <div className={`flex items-center gap-2 ${isCompleted || isCurrent ? 'text-primary-600' : 'text-gray-400'}`}>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                      isCompleted ? 'bg-primary-600 border-primary-600 text-white' :
                      isCurrent ? 'border-primary-600 text-primary-600' :
                      'border-gray-300 text-gray-400'
                    }`}>
                      {isCompleted ? <CheckCircle className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                    </div>
                    <span className="font-semibold hidden md:block">{label}</span>
                  </div>
                  {index < 2 && (
                    <ArrowRight className={`w-6 h-6 mx-2 ${isCompleted ? 'text-primary-600' : 'text-gray-300'}`} />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Delivery Address */}
            {currentStep === 'delivery' && (
              <div className="space-y-6">
                {/* Select Shop/Store by Distance */}
                {nearbyShops.length > 0 && (
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Navigation className="w-5 h-5 text-primary-600" />
                      <h2 className="text-xl font-semibold">Choose a nearby shop/store</h2>
                    </div>
                    <p className="text-sm text-gray-600 mb-4">
                      Select a shop based on distance from your location
                    </p>
                    <div className="space-y-3 max-h-64 overflow-y-auto">
                      {nearbyShops.map((shop: any) => (
                        <label
                          key={shop.id}
                          className={`block p-4 border-2 rounded-lg cursor-pointer transition-all ${
                            selectedShop === shop.id
                              ? 'border-primary-500 bg-primary-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <input
                            type="radio"
                            name="shop"
                            value={shop.id}
                            checked={selectedShop === shop.id}
                            onChange={(e) => setSelectedShop(e.target.value)}
                            className="sr-only"
                          />
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="font-semibold">{shop.name}</span>
                                {shop.distance != null && typeof shop.distance === 'number' && (
                                  <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded">
                                    {shop.distance.toFixed(1)} km away
                                  </span>
                                )}
                              </div>
                              <p className="text-sm text-gray-600 mb-1">{shop.address}</p>
                              <p className="text-sm text-gray-600">
                                {shop.city}, {shop.state} {shop.zipCode}
                              </p>
                              {shop.phone && (
                                <p className="text-sm text-gray-600 mt-1">Phone: {shop.phone}</p>
                              )}
                            </div>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Delivery Address Selection */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold">Select a delivery address</h2>
                    <button
                      onClick={() => setShowAddAddress(!showAddAddress)}
                      className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center gap-1"
                    >
                      <Plus className="w-4 h-4" />
                      {showAddAddress ? 'Cancel' : 'Add new address'}
                    </button>
                  </div>

                  {/* Add New Address Form */}
                  {showAddAddress && (
                    <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <h3 className="font-semibold mb-4">Add New Address</h3>
                      <div className="space-y-4">
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                            <input
                              type="text"
                              value={newAddress.name}
                              onChange={(e) => setNewAddress({ ...newAddress, name: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                              placeholder="Your name"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                            <input
                              type="tel"
                              value={newAddress.phone}
                              onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                              placeholder="10-digit phone number"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                          <input
                            type="text"
                            value={newAddress.address}
                            onChange={(e) => setNewAddress({ ...newAddress, address: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            placeholder="Street address, apartment, suite, etc."
                          />
                        </div>
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                            <select
                              value={newAddress.state}
                              onChange={(e) => {
                                setNewAddress({ ...newAddress, state: e.target.value, city: '' })
                                setSelectedState(e.target.value)
                              }}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                              style={{ maxHeight: '200px', overflowY: 'auto' }}
                            >
                              <option value="">Select State</option>
                              {indianStates.map((state) => (
                                <option key={state} value={state}>
                                  {state}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                            <select
                              value={newAddress.city}
                              onChange={(e) => {
                                setNewAddress({ ...newAddress, city: e.target.value })
                                setSelectedCity(e.target.value)
                              }}
                              disabled={!newAddress.state}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                              style={{ maxHeight: '200px', overflowY: 'auto' }}
                            >
                              <option value="">Select City</option>
                              {newAddress.state &&
                                getCitiesForState(newAddress.state).map((city) => (
                                  <option key={city} value={city}>
                                    {city}
                                  </option>
                                ))}
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Zip Code</label>
                          <input
                            type="text"
                            value={newAddress.zipCode}
                            onChange={(e) => setNewAddress({ ...newAddress, zipCode: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            placeholder="PIN code"
                          />
                        </div>
                        <button
                          onClick={() => {
                            if (!newAddress.name || !newAddress.address || !newAddress.city || !newAddress.state) {
                              toast.error('Please fill in all required fields')
                              return
                            }
                            // In production, save to API
                            toast.success('Address added successfully')
                            setShowAddAddress(false)
                            setNewAddress({ name: '', phone: '', address: '', city: '', state: '', zipCode: '' })
                          }}
                          className="w-full px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                        >
                          Save Address
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="space-y-3">
                    {addresses?.map((address: any) => (
                      <label
                        key={address.id}
                        className={`block p-4 border-2 rounded-lg cursor-pointer transition-all ${
                          selectedAddress === address.id || (!selectedAddress && address.isDefault)
                            ? 'border-primary-500 bg-primary-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="address"
                          value={address.id}
                          checked={selectedAddress === address.id || (!selectedAddress && address.isDefault)}
                          onChange={(e) => {
                            setSelectedAddress(e.target.value)
                            setSelectedState(address.state)
                            setSelectedCity(address.city)
                          }}
                          className="sr-only"
                        />
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="font-semibold">{address.name}</span>
                              {address.isDefault && (
                                <span className="px-2 py-0.5 bg-primary-100 text-primary-700 text-xs rounded">Default</span>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mb-1">{address.address}</p>
                            <p className="text-sm text-gray-600">
                              {address.city}, {address.state} {address.zipCode}
                            </p>
                            <p className="text-sm text-gray-600 mt-1">Phone: {address.phone}</p>
                          </div>
                          <div className="flex gap-2">
                            <button className="p-2 text-gray-400 hover:text-primary-600">
                              <Edit className="w-4 h-4" />
                            </button>
                            {!address.isDefault && (
                              <button className="p-2 text-gray-400 hover:text-red-600">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                  <button
                    onClick={handleNext}
                    className="mt-4 w-full md:w-auto px-6 py-2.5 bg-yellow-400 hover:bg-yellow-500 text-gray-900 rounded-md font-medium transition-colors"
                  >
                    Continue to payment
                  </button>
                </div>
              </div>
            )}

            {/* Payment Method */}
            {currentStep === 'payment' && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-semibold mb-4">Select a payment method</h2>
                
                {/* Test Mode Info for Payment */}
                {isTestMode && (
                  <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-800 mb-2">
                      <strong>🧪 Test Mode:</strong> Use these test credentials:
                    </p>
                    <ul className="text-xs text-blue-700 space-y-1 ml-4 list-disc">
                      <li><strong>Card:</strong> 5123456789012346 | CVV: Any 3 digits | Expiry: Any future date</li>
                      <li><strong>UPI:</strong> test@payu</li>
                      <li><strong>Net Banking:</strong> Any bank (test mode)</li>
                    </ul>
                  </div>
                )}
                
                {/* Payment Options */}
                <div className="space-y-3 mb-6">
                  {/* Credit/Debit Cards */}
                  <label className={`block p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    paymentMethod === 'card' ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'
                  }`}>
                    <input
                      type="radio"
                      name="payment"
                      value="card"
                      checked={paymentMethod === 'card'}
                      onChange={(e) => setPaymentMethod(e.target.value as PaymentMethodType)}
                      className="sr-only"
                    />
                    <div className="flex items-center gap-3">
                      <CreditCard className="w-6 h-6 text-primary-600" />
                      <div className="flex-1">
                        <p className="font-semibold">Credit/Debit Cards</p>
                        <p className="text-sm text-gray-600">Visa, Mastercard, RuPay, and more</p>
                      </div>
                      <div className="flex gap-1">
                        <span className="text-xs bg-gray-100 px-2 py-1 rounded">Visa</span>
                        <span className="text-xs bg-gray-100 px-2 py-1 rounded">MC</span>
                        <span className="text-xs bg-gray-100 px-2 py-1 rounded">RuPay</span>
                      </div>
                    </div>
                  </label>

                  {/* UPI */}
                  <label className={`block p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    paymentMethod === 'upi' ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'
                  }`}>
                    <input
                      type="radio"
                      name="payment"
                      value="upi"
                      checked={paymentMethod === 'upi'}
                      onChange={(e) => setPaymentMethod(e.target.value as PaymentMethodType)}
                      className="sr-only"
                    />
                    <div className="flex items-center gap-3">
                      <Phone className="w-6 h-6 text-primary-600" />
                      <div className="flex-1">
                        <p className="font-semibold">UPI</p>
                        <p className="text-sm text-gray-600">Pay using UPI apps like PhonePe, Google Pay, Paytm</p>
                      </div>
                    </div>
                  </label>

                  {/* Net Banking */}
                  <label className={`block p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    paymentMethod === 'netbanking' ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'
                  }`}>
                    <input
                      type="radio"
                      name="payment"
                      value="netbanking"
                      checked={paymentMethod === 'netbanking'}
                      onChange={(e) => setPaymentMethod(e.target.value as PaymentMethodType)}
                      className="sr-only"
                    />
                    <div className="flex items-center gap-3">
                      <Landmark className="w-6 h-6 text-primary-600" />
                      <div className="flex-1">
                        <p className="font-semibold">Net Banking</p>
                        <p className="text-sm text-gray-600">Pay directly from your bank account</p>
                      </div>
                    </div>
                  </label>

                  {/* Wallets */}
                  <label className={`block p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    paymentMethod === 'wallet' ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'
                  }`}>
                    <input
                      type="radio"
                      name="payment"
                      value="wallet"
                      checked={paymentMethod === 'wallet'}
                      onChange={(e) => setPaymentMethod(e.target.value as PaymentMethodType)}
                      className="sr-only"
                    />
                    <div className="flex items-center gap-3">
                      <Wallet className="w-6 h-6 text-primary-600" />
                      <div className="flex-1">
                        <p className="font-semibold">Wallets</p>
                        <p className="text-sm text-gray-600">Paytm, Amazon Pay, Freecharge, and more</p>
                      </div>
                    </div>
                  </label>

                  {/* Cash on Delivery */}
                  <div>
                    <label className={`block p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      paymentMethod === 'cod' ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'
                    }`}>
                      <input
                        type="radio"
                        name="payment"
                        value="cod"
                        checked={paymentMethod === 'cod'}
                        onChange={(e) => setPaymentMethod(e.target.value as PaymentMethodType)}
                        className="sr-only"
                      />
                      <div className="flex items-center gap-3">
                        <Truck className="w-6 h-6 text-primary-600" />
                        <div className="flex-1">
                          <p className="font-semibold">Cash on Delivery</p>
                          <p className="text-sm text-gray-600">Pay when you receive your order</p>
                        </div>
                      </div>
                    </label>
                    
                    {/* Calendar for COD delivery date */}
                    {paymentMethod === 'cod' && (
                      <div className="mt-4 ml-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Select Delivery Date
                        </label>
                        <input
                          type="date"
                          value={deliveryDate}
                          onChange={(e) => setDeliveryDate(e.target.value)}
                          min={new Date().toISOString().split('T')[0]}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent mb-3"
                          required
                        />
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={reminderEnabled}
                            onChange={(e) => setReminderEnabled(e.target.checked)}
                            className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                          />
                          <span className="text-sm text-gray-700">
                            Send reminder notification 1 day before delivery
                          </span>
                        </label>
                        {deliveryDate && (
                          <p className="text-xs text-gray-600 mt-2">
                            📅 Delivery scheduled for: {new Date(deliveryDate).toLocaleDateString('en-IN', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Payment Details Forms */}
                {paymentMethod === 'card' && (
                  <div className="border-t pt-6">
                    {savedCards && savedCards.length > 0 && (
                      <div className="mb-4">
                        <p className="text-sm font-semibold mb-2">Saved Cards</p>
                        <div className="space-y-2">
                          {savedCards.map((card: any) => (
                            <label key={card.id} className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                              <input
                                type="radio"
                                name="savedCard"
                                checked={savedCardId === card.id}
                                onChange={() => setSavedCardId(card.id)}
                              />
                              <CreditCard className="w-5 h-5" />
                              <span className="font-medium">**** **** **** {card.last4}</span>
                              <span className="text-sm text-gray-500">{card.brand}</span>
                            </label>
                          ))}
                        </div>
                        <button
                          onClick={() => setSavedCardId(null)}
                          className="mt-2 text-sm text-primary-600 hover:underline"
                        >
                          Use a different card
                        </button>
                      </div>
                    )}
                    {!savedCardId && (
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium mb-1.5">Card Number</label>
                          <input
                            type="text"
                            placeholder={isTestMode ? "4111 1111 1111 1111 (Test Card)" : "1234 5678 9012 3456"}
                            value={cardDetails.number}
                            onChange={(e) => {
                              const value = e.target.value.replace(/\D/g, '').slice(0, 16)
                              const formatted = value.match(/.{1,4}/g)?.join(' ') || value
                              setCardDetails({ ...cardDetails, number: formatted })
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            maxLength={19}
                          />
                                   {isTestMode && (
                                     <p className="mt-1 text-xs text-gray-500">
                                       💡 Razorpay test card: 4111 1111 1111 1111
                                     </p>
                                   )}
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-1.5">Name on Card</label>
                          <input
                            type="text"
                            placeholder="John Doe"
                            value={cardDetails.name}
                            onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-1.5">Expiry Date</label>
                            <input
                              type="text"
                              placeholder="MM/YY"
                              value={cardDetails.expiry}
                              onChange={(e) => {
                                let value = e.target.value.replace(/\D/g, '')
                                if (value.length >= 2) {
                                  value = value.slice(0, 2) + '/' + value.slice(2, 4)
                                }
                                setCardDetails({ ...cardDetails, expiry: value })
                                // Validate as user types (only when complete)
                                if (value.length === 5) {
                                  validateExpiryDate(value)
                                } else {
                                  setExpiryError('')
                                }
                              }}
                              onBlur={() => {
                                // Validate when user leaves the field
                                if (cardDetails.expiry.length === 5) {
                                  validateExpiryDate(cardDetails.expiry)
                                }
                              }}
                              className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                                expiryError ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                              }`}
                              maxLength={5}
                            />
                            {expiryError && (
                              <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                                <AlertCircle className="w-3 h-3" />
                                {expiryError}
                              </p>
                            )}
                            {!expiryError && cardDetails.expiry.length === 5 && (
                              <p className="mt-1 text-xs text-green-600 flex items-center gap-1">
                                <CheckCircle className="w-3 h-3" />
                                Valid expiry date
                              </p>
                            )}
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1.5">CVV</label>
                            <input
                              type="text"
                              placeholder="123"
                              value={cardDetails.cvv}
                              onChange={(e) => {
                                const value = e.target.value.replace(/\D/g, '').slice(0, 3)
                                setCardDetails({ ...cardDetails, cvv: value })
                              }}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                              maxLength={3}
                            />
                          </div>
                        </div>
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={cardDetails.saveCard}
                            onChange={(e) => setCardDetails({ ...cardDetails, saveCard: e.target.checked })}
                            className="w-4 h-4 text-primary-600"
                          />
                          <span className="text-sm text-gray-600">Save this card for future purchases</span>
                        </label>
                      </div>
                    )}
                  </div>
                )}

                {paymentMethod === 'upi' && (
                  <div className="border-t pt-6">
                    <div>
                      <label className="block text-sm font-medium mb-1.5">UPI ID</label>
                      <input
                        type="text"
                                 placeholder={isTestMode ? "success@razorpay (Test UPI)" : "yourname@paytm"}
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                )}

                {paymentMethod === 'netbanking' && (
                  <div className="border-t pt-6">
                    <div>
                      <label className="block text-sm font-medium mb-1.5">Select Bank</label>
                      <select
                        value={selectedBank}
                        onChange={(e) => setSelectedBank(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      >
                        <option value="">Select a bank</option>
                        <option value="hdfc">HDFC Bank</option>
                        <option value="icici">ICICI Bank</option>
                        <option value="sbi">State Bank of India</option>
                        <option value="axis">Axis Bank</option>
                        <option value="kotak">Kotak Mahindra Bank</option>
                      </select>
                    </div>
                  </div>
                )}

                {paymentMethod === 'wallet' && (
                  <div className="border-t pt-6">
                    <div>
                      <label className="block text-sm font-medium mb-1.5">Select Wallet</label>
                      <select
                        value={selectedWallet}
                        onChange={(e) => setSelectedWallet(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      >
                        <option value="">Select a wallet</option>
                        <option value="paytm">Paytm</option>
                        <option value="amazonpay">Amazon Pay</option>
                        <option value="freecharge">Freecharge</option>
                        <option value="mobikwik">MobiKwik</option>
                      </select>
                    </div>
                  </div>
                )}

                <div className="mt-6 flex items-center gap-2 text-sm text-gray-600">
                  <Shield className="w-4 h-4" />
                  <span>Your payment information is secure and encrypted</span>
                </div>

                <button
                  onClick={handleNext}
                  className="mt-6 w-full md:w-auto px-6 py-2.5 bg-yellow-400 hover:bg-yellow-500 text-gray-900 rounded-md font-medium transition-colors"
                >
                  Continue to review
                </button>
              </div>
            )}

            {/* Review Order */}
            {currentStep === 'review' && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-semibold mb-4">Review your order</h2>
                
                {/* Delivery Address */}
                <div className="border-b pb-4 mb-4">
                  <h3 className="font-semibold mb-2">Delivery Address</h3>
                  <p className="text-sm text-gray-600">{selectedAddressData?.name}</p>
                  <p className="text-sm text-gray-600">{selectedAddressData?.address}</p>
                  <p className="text-sm text-gray-600">
                    {selectedAddressData?.city}, {selectedAddressData?.state} {selectedAddressData?.zipCode}
                  </p>
                </div>

                {/* Payment Method */}
                <div className="border-b pb-4 mb-4">
                  <h3 className="font-semibold mb-2">Payment Method</h3>
                  <p className="text-sm text-gray-600 capitalize">
                    {paymentMethod === 'card' ? 'Credit/Debit Card' :
                     paymentMethod === 'upi' ? 'UPI' :
                     paymentMethod === 'netbanking' ? 'Net Banking' :
                     paymentMethod === 'wallet' ? 'Wallet' :
                     'Cash on Delivery'}
                  </p>
                </div>

                {/* Order Items */}
                <div>
                  <h3 className="font-semibold mb-2">Order Items</h3>
                  <div className="space-y-3">
                    {(Array.isArray(cartItems) ? cartItems : []).map((item: any) => (
                      <div key={item.id} className="flex items-center gap-4">
                        <div className="w-20 h-20 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          {item.product?.image ? (
                            <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover rounded-lg" />
                          ) : (
                            <Package className="w-8 h-8 text-gray-400" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{item.product?.name || 'Product'}</p>
                          <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                        </div>
                        <p className="font-semibold">{formatPriceWithDecimals((item.product?.price || 0) * (item.quantity || 0))}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar - Amazon Style */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sticky top-24">
              <h2 className="text-lg font-semibold mb-4">Order Summary</h2>
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Items ({cartItems?.length || 0}):</span>
                  <span>{formatPriceWithDecimals(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Shipping & handling:</span>
                  <span>{formatPriceWithDecimals(shipping)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tax:</span>
                  <span>{formatPriceWithDecimals(tax)}</span>
                </div>
                <div className="border-t pt-2 mt-2">
                  <div className="flex justify-between">
                    <span className="font-semibold">Order Total:</span>
                    <span className="font-semibold text-lg">{formatPriceWithDecimals(finalTotal)}</span>
                  </div>
                </div>
              </div>

              {currentStep === 'review' && (
                <button
                  onClick={handlePlaceOrder}
                  disabled={placeOrderMutation.isPending}
                  className="w-full py-2.5 bg-yellow-400 hover:bg-yellow-500 text-gray-900 rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {placeOrderMutation.isPending ? (
                    <>
                      <div className="w-5 h-5 border-2 border-gray-900 border-t-transparent rounded-full animate-spin"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      Place your order
                    </>
                  )}
                </button>
              )}

              <div className="mt-4 pt-4 border-t">
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <Lock className="w-3 h-3" />
                  <span>Secure transaction</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

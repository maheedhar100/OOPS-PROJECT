'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { signIn } from 'next-auth/react'
import { ShoppingBag, Mail, Lock, Shield, ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'

export default function SignInPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    otp: '',
  })
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState<'password' | 'otp'>('password')
  const [otpSent, setOtpSent] = useState(false)
  const [sendingOTP, setSendingOTP] = useState(false)

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate inputs
    if (!formData.email || !formData.password) {
      toast.error('Please enter both email and password')
      return
    }

    setLoading(true)

    try {
      // First verify password
      const result = await signIn('credentials', {
        email: formData.email,
        password: formData.password,
        redirect: false,
      })

      // Check for any error
      if (result?.error) {
        const errorMsg = String(result.error).toLowerCase()
        console.log('Login error detected:', result.error)
        
        // If it's a database error, skip password check and go to OTP
        if (errorMsg.includes('database') || 
            errorMsg.includes('connection failed') ||
            errorMsg.includes('p1001') || 
            errorMsg.includes('connect') ||
            errorMsg.includes('econnrefused') ||
            errorMsg.includes('can\'t reach') ||
            errorMsg.includes('localhost:5432')) {
          
          toast.warning('Database not connected. Proceeding to OTP step for testing...')
          
          // Skip password verification and go directly to OTP
          setSendingOTP(true)
          try {
            const otpResponse = await fetch('/api/auth/send-otp', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ email: formData.email }),
            })

            const otpData = await otpResponse.json()

            if (!otpResponse.ok) {
              throw new Error(otpData.error || 'Failed to send OTP')
            }

            // In development, show OTP in console if email not configured
            if (otpData.otp) {
              console.log('🔐 OTP for development:', otpData.otp)
              toast.success(`OTP sent! Check console (F12) - Code: ${otpData.otp}`, { duration: 10000 })
            } else {
              toast.success('OTP sent to your email!')
            }

            setOtpSent(true)
            setStep('otp')
          } catch (error: any) {
            console.error('OTP send error:', error)
            toast.error(error.message || 'Failed to send OTP')
          } finally {
            setSendingOTP(false)
          }
        } else {
          // Other errors (invalid credentials, etc.)
          toast.error(errorMsg || 'Invalid email or password')
        }
      } else if (result?.ok) {
        // Password is correct, now send OTP
        setSendingOTP(true)
        try {
          const otpResponse = await fetch('/api/auth/send-otp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: formData.email }),
          })

          const otpData = await otpResponse.json()

          if (!otpResponse.ok) {
            throw new Error(otpData.error || 'Failed to send OTP')
          }

          // In development, show OTP in console if email not configured
          if (otpData.otp) {
            console.log('🔐 OTP for development:', otpData.otp)
            toast.success(`OTP sent! Check console (F12) - Code: ${otpData.otp}`, { duration: 10000 })
          } else {
            toast.success('OTP sent to your email!')
          }

          setOtpSent(true)
          setStep('otp')
        } catch (error: any) {
          console.error('OTP send error:', error)
          toast.error(error.message || 'Failed to send OTP')
        } finally {
          setSendingOTP(false)
        }
      } else {
        // Unknown result state
        toast.error('Unexpected error. Please try again.')
      }
    } catch (error: any) {
      console.error('Login error:', error)
      toast.error(error.message || 'Something went wrong. Please check console for details.')
    } finally {
      setLoading(false)
    }
  }

  const handleOTPSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Verify OTP
      const verifyResponse = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          code: formData.otp,
        }),
      })

      const verifyData = await verifyResponse.json()

      if (!verifyResponse.ok) {
        throw new Error(verifyData.error || 'Invalid OTP')
      }

      // OTP verified, complete login
      toast.success('OTP verified successfully!')
      
      // Try to complete login
      try {
        const result = await signIn('credentials', {
          email: formData.email,
          password: formData.password,
          redirect: false,
        })

        if (result?.ok) {
          toast.success('Welcome back!')
          router.push('/dashboard')
          router.refresh()
        } else {
          // Check if it's a database error
          const errorMsg = result?.error || 'Unknown error'
          if (errorMsg.includes('Database connection failed') || 
              errorMsg.includes('P1001') || 
              errorMsg.includes('connect')) {
            toast.error('Database not connected. OTP verified but cannot complete login. Please set up database to enable full login.')
            toast.info('See DATABASE_SETUP_QUICK.md for instructions', { duration: 5000 })
          } else {
            toast.error(`Login failed: ${errorMsg}`)
            setStep('password')
            setOtpSent(false)
          }
        }
      } catch (loginError: any) {
        console.error('Final login error:', loginError)
        toast.error('OTP verified but login failed. Database connection required for full login.')
        toast.info('See DATABASE_SETUP_QUICK.md for database setup instructions', { duration: 5000 })
      }
    } catch (error: any) {
      toast.error(error.message || 'Invalid OTP code')
    } finally {
      setLoading(false)
    }
  }

  const resendOTP = async () => {
    setSendingOTP(true)
    try {
      const response = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send OTP')
      }

      if (data.otp) {
        console.log('🔐 OTP for development:', data.otp)
        toast.success(`OTP resent! Check console (F12) - Code: ${data.otp}`)
      } else {
        toast.success('OTP resent to your email!')
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to resend OTP')
    } finally {
      setSendingOTP(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-primary-600 to-accent-600 p-8 text-white text-center">
            <div className="inline-block w-16 h-16 bg-white/20 rounded-2xl mb-4 flex items-center justify-center">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Welcome Back</h1>
            <p className="opacity-90">Sign in to your MANAM MART account</p>
            <p className="opacity-75 text-sm mt-2 flex items-center justify-center gap-1">
              <Shield className="w-3 h-3" />
              Two-factor authentication required
            </p>
          </div>

          <div className="p-8">
            {step === 'password' ? (
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    <Mail className="w-4 h-4 inline mr-2" />
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="john@example.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    <Lock className="w-4 h-4 inline mr-2" />
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="••••••••"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || sendingOTP}
                  className="w-full py-4 bg-gradient-to-r from-primary-600 to-accent-600 text-white rounded-xl font-semibold hover:shadow-lg transform hover:scale-[1.02] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {sendingOTP ? 'Sending OTP...' : loading ? 'Verifying...' : 'Continue'}
                </button>

                {/* Development Mode: Skip Password Button */}
                <button
                  type="button"
                  onClick={async () => {
                    if (!formData.email) {
                      toast.error('Please enter your email')
                      return
                    }
                    toast.info('Skipping password verification (Development Mode)')
                    setSendingOTP(true)
                    try {
                      const otpResponse = await fetch('/api/auth/send-otp', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ email: formData.email }),
                      })

                      const otpData = await otpResponse.json()

                      if (!otpResponse.ok) {
                        throw new Error(otpData.error || 'Failed to send OTP')
                      }

                      if (otpData.otp) {
                        console.log('🔐 OTP for development:', otpData.otp)
                        toast.success(`OTP sent! Check console (F12) - Code: ${otpData.otp}`, { duration: 10000 })
                      } else {
                        toast.success('OTP sent to your email!')
                      }

                      setOtpSent(true)
                      setStep('otp')
                    } catch (error: any) {
                      console.error('OTP send error:', error)
                      toast.error(error.message || 'Failed to send OTP')
                    } finally {
                      setSendingOTP(false)
                    }
                  }}
                  disabled={loading || sendingOTP || !formData.email}
                  className="w-full py-2 text-sm text-gray-600 hover:text-primary-600 underline disabled:opacity-50"
                >
                  Skip Password (Dev Mode - No Database)
                </button>
              </form>
            ) : (
              <form onSubmit={handleOTPSubmit} className="space-y-4">
                <div className="text-center mb-4">
                  <div className="inline-block w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mb-3">
                    <Shield className="w-8 h-8 text-primary-600" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Enter OTP</h2>
                  <p className="text-gray-600 text-sm mb-2">
                    We've sent a 6-digit code to <br />
                    <span className="font-semibold">{formData.email}</span>
                  </p>
                  <p className="text-xs text-gray-500 bg-blue-50 px-3 py-2 rounded-lg">
                    ⏰ Code expires in 10 minutes • Check your spam folder if not received
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    <Shield className="w-4 h-4 inline mr-2" />
                    OTP Code
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={formData.otp}
                    onChange={(e) => setFormData({ ...formData, otp: e.target.value.replace(/\D/g, '') })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-center text-2xl font-bold tracking-widest"
                    placeholder="000000"
                    autoFocus
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || formData.otp.length !== 6}
                  className="w-full py-4 bg-gradient-to-r from-primary-600 to-accent-600 text-white rounded-xl font-semibold hover:shadow-lg transform hover:scale-[1.02] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Verifying...' : 'Verify & Sign In'}
                </button>

                <div className="flex items-center justify-between text-sm">
                  <button
                    type="button"
                    onClick={() => {
                      setStep('password')
                      setOtpSent(false)
                      setFormData({ ...formData, otp: '' })
                    }}
                    className="text-primary-600 hover:underline flex items-center gap-1"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={resendOTP}
                    disabled={sendingOTP}
                    className="text-primary-600 hover:underline disabled:opacity-50"
                  >
                    {sendingOTP ? 'Sending...' : 'Resend OTP'}
                  </button>
                </div>
              </form>
            )}

            <div className="mt-6 text-center">
              <p className="text-gray-600">
                Don't have an account?{' '}
                <Link href="/auth/signup" className="text-primary-600 font-semibold hover:underline">
                  Sign Up
                </Link>
              </p>
            </div>

            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">Or continue with</span>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <button
                  onClick={async () => {
                    try {
                      setLoading(true)
                      
                      // Use redirect: true to let NextAuth handle the OAuth flow properly
                      await signIn('google', { 
                        redirect: true,
                        callbackUrl: '/dashboard'
                      })
                    } catch (error: any) {
                      console.error('Google sign-in error:', error)
                      const errorMsg = error.message?.toLowerCase() || ''
                      
                      if (errorMsg.includes('invalid_client') || errorMsg.includes('oauth') || errorMsg.includes('401')) {
                        toast.error('Google OAuth credentials are invalid or not configured')
                        toast.info('Please check GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env file. See GOOGLE_OAUTH_SETUP.md for setup instructions', { duration: 8000 })
                      } else if (errorMsg.includes('redirect_uri_mismatch')) {
                        toast.error('Redirect URI mismatch')
                        toast.info('Make sure http://localhost:3000/api/auth/callback/google is added to Authorized redirect URIs in Google Cloud Console', { duration: 8000 })
                      } else {
                        toast.error(error.message || 'Failed to sign in with Google. Please check console for details.')
                      }
                      setLoading(false)
                    }
                  }}
                  disabled={loading}
                  className="w-full py-3 px-4 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Google
                </button>
                <button
                  onClick={async () => {
                    try {
                      setLoading(true)
                      await signIn('facebook', { 
                        redirect: true,
                        callbackUrl: '/dashboard'
                      })
                    } catch (error: any) {
                      console.error('Facebook sign-in error:', error)
                      const errorMsg = error.message?.toLowerCase() || ''
                      if (errorMsg.includes('invalid_client') || errorMsg.includes('oauth') || errorMsg.includes('401')) {
                        toast.error('Facebook OAuth is not configured. Please set up Facebook OAuth credentials.')
                        toast.info('See GOOGLE_OAUTH_SETUP.md for setup instructions', { duration: 6000 })
                      } else {
                        toast.error(error.message || 'Failed to sign in with Facebook')
                      }
                      setLoading(false)
                    }
                  }}
                  disabled={loading}
                  className="w-full py-3 px-4 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg className="w-5 h-5" fill="#1877F2" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                  Facebook
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


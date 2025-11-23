'use client'

import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { AlertCircle, ArrowLeft, ExternalLink } from 'lucide-react'
import Navbar from '@/components/Navbar'

export default function AuthErrorPage() {
  const searchParams = useSearchParams()
  const error = searchParams.get('error')

  const getErrorMessage = () => {
    switch (error) {
      case 'Configuration':
        return {
          title: 'OAuth Configuration Error',
          message: 'Google OAuth is not properly configured.',
          details: 'The OAuth client credentials are missing or incorrect.',
          solution: 'setup',
        }
      case 'AccessDenied':
        return {
          title: 'Access Denied',
          message: 'You denied access to your Google account.',
          details: 'Please try again and grant the necessary permissions.',
          solution: 'retry',
        }
      case 'Verification':
        return {
          title: 'Verification Error',
          message: 'The verification token has expired or is invalid.',
          details: 'Please try signing in again.',
          solution: 'retry',
        }
      default:
        return {
          title: 'Authentication Error',
          message: error || 'An unknown error occurred during authentication.',
          details: 'Please try again or contact support if the problem persists.',
          solution: 'retry',
        }
    }
  }

  const errorInfo = getErrorMessage()

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-red-600" />
              </div>
              <h1 className="text-3xl font-bold mb-4 text-gray-900">{errorInfo.title}</h1>
              <p className="text-lg text-gray-600 mb-2">{errorInfo.message}</p>
              <p className="text-sm text-gray-500">{errorInfo.details}</p>
            </div>

            {errorInfo.solution === 'setup' && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
                <h3 className="font-semibold text-blue-900 mb-4 flex items-center gap-2">
                  <ExternalLink className="w-5 h-5" />
                  Quick Setup Guide
                </h3>
                <ol className="list-decimal list-inside space-y-3 text-sm text-blue-800 mb-4">
                  <li>
                    Go to{' '}
                    <a
                      href="https://console.cloud.google.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline font-semibold"
                    >
                      Google Cloud Console
                    </a>
                  </li>
                  <li>Create a new project or select an existing one</li>
                  <li>Enable Google+ API (or Google Identity Services API)</li>
                  <li>Configure OAuth consent screen</li>
                  <li>
                    Create OAuth 2.0 Client ID (Web application)
                    <ul className="list-disc list-inside ml-6 mt-1 space-y-1">
                      <li>
                        Authorized redirect URI:{' '}
                        <code className="bg-blue-100 px-2 py-1 rounded text-xs">
                          http://localhost:3000/api/auth/callback/google
                        </code>
                      </li>
                    </ul>
                  </li>
                  <li>
                    Copy Client ID and Client Secret to your <code className="bg-blue-100 px-2 py-1 rounded text-xs">.env</code> file:
                    <pre className="bg-blue-100 p-3 rounded mt-2 text-xs overflow-x-auto">
{`GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key`}
                    </pre>
                  </li>
                  <li>Restart your development server</li>
                </ol>
                <div className="mt-4 pt-4 border-t border-blue-200">
                  <p className="text-xs text-blue-700">
                    📖 For detailed instructions, see{' '}
                    <code className="bg-blue-100 px-2 py-1 rounded">GOOGLE_OAUTH_SETUP.md</code> in your project folder.
                  </p>
                </div>
              </div>
            )}

            <div className="flex gap-4 justify-center">
              <Link
                href="/auth/signin"
                className="px-6 py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-colors flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Sign In
              </Link>
              <Link
                href="/"
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-colors"
              >
                Go Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function DashboardPage() {
  const { data: session } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (session?.user?.role) {
      switch (session.user.role) {
        case 'RETAILER':
          router.push('/dashboard/retailer')
          break
        case 'WHOLESALER':
          router.push('/dashboard/wholesaler')
          break
        default:
          router.push('/dashboard/customer')
      }
    }
  }, [session, router])

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
    </div>
  )
}


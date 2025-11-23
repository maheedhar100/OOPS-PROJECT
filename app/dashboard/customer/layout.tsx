'use client'

import { useSession } from 'next-auth/react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { Package, MessageSquare, RotateCcw, MapPin, Star, Heart, Settings, ShoppingBag } from 'lucide-react'

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { data: session } = useSession()
  const pathname = usePathname()

  const navItems = [
    { href: '/orders', label: 'ORDERS', icon: Package },
    { href: '/dashboard/customer/messages', label: 'MESSAGES', icon: MessageSquare },
    { href: '/dashboard/customer/returns', label: 'RETURNS', icon: RotateCcw },
    { href: '/dashboard/customer/addresses', label: 'ADDRESSES', icon: MapPin },
    { href: '/dashboard/customer/reviews', label: 'REVIEWS', icon: Star },
    { href: '/wishlist', label: 'WISHLIST', icon: Heart },
    { href: '/dashboard/customer/settings', label: 'SETTINGS', icon: Settings },
  ]

  if (!session) {
    return <>{children}</>
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="flex">
        {/* Left Sidebar Navigation - FLEEK Style */}
        <aside className="w-64 border-r border-gray-200 bg-white min-h-screen sticky top-0">
          <div className="p-6">
            <Link href="/dashboard/customer" className="block mb-8">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-secondary-500 bg-clip-text text-transparent">
                MANAM MART
              </h1>
            </Link>
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href || pathname?.startsWith(item.href + '/')
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-lg transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-primary-600 to-secondary-500 text-white shadow-md'
                        : 'text-gray-700 hover:bg-gradient-to-r hover:from-primary-50 hover:to-secondary-50 hover:text-primary-600'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                )
              })}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 bg-white">
          {children}
        </main>
      </div>
    </div>
  )
}


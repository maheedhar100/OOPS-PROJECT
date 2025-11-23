'use client'

import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  LayoutDashboard, 
  Package, 
  ShoppingBag, 
  TrendingUp, 
  BarChart3, 
  Settings, 
  FileText,
  DollarSign,
  Users,
  Star,
  Gift,
  Warehouse,
  AlertCircle,
  Bell
} from 'lucide-react'

export default function RetailerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const { data: session } = useSession()

  const navItems = [
    { href: '/dashboard/retailer', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/dashboard/retailer/inventory', label: 'Inventory', icon: Warehouse },
    { href: '/dashboard/retailer/products', label: 'Manage Products', icon: Package },
    { href: '/dashboard/retailer/orders', label: 'Orders', icon: ShoppingBag },
    { href: '/dashboard/retailer/analytics', label: 'Analytics', icon: BarChart3 },
    { href: '/dashboard/retailer/pricing', label: 'Pricing', icon: DollarSign },
    { href: '/dashboard/retailer/promotions', label: 'Promotions', icon: Gift },
    { href: '/dashboard/retailer/reviews', label: 'Reviews', icon: Star },
    { href: '/dashboard/retailer/reports', label: 'Reports', icon: FileText },
    { href: '/dashboard/retailer/settings', label: 'Settings', icon: Settings },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-primary-50/30 to-secondary-50/30">
      <div className="flex">
        {/* Left Sidebar - Amazon Style */}
        <aside className="w-64 bg-white border-r border-gray-200 min-h-screen sticky top-0">
          <div className="p-6">
            <Link href="/dashboard/retailer" className="block mb-8">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-secondary-500 bg-clip-text text-transparent">
                Seller Central
              </h1>
              <p className="text-xs text-gray-500 mt-1">MANAM MART</p>
            </Link>
            
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href || pathname?.startsWith(item.href + '/')
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-all ${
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

            {/* Account Health Alert */}
            <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-yellow-900">Account Health</p>
                  <p className="text-xs text-yellow-700 mt-1">Good standing</p>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1">
          {children}
        </main>
      </div>
    </div>
  )
}

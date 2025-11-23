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
  Building2,
  Users,
  Warehouse,
  AlertCircle,
  Bell
} from 'lucide-react'

export default function WholesalerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const { data: session } = useSession()

  const navItems = [
    { href: '/dashboard/wholesaler', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/dashboard/wholesaler/products', label: 'Products', icon: Package },
    { href: '/dashboard/wholesaler/orders', label: 'Orders', icon: ShoppingBag },
    { href: '/dashboard/wholesaler/retailers', label: 'Retailers', icon: Building2 },
    { href: '/dashboard/wholesaler/analytics', label: 'Analytics', icon: BarChart3 },
    { href: '/dashboard/wholesaler/pricing', label: 'Pricing', icon: DollarSign },
    { href: '/dashboard/wholesaler/reports', label: 'Reports', icon: FileText },
    { href: '/dashboard/wholesaler/settings', label: 'Settings', icon: Settings },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-purple-50/30 to-accent-50/30">
      <div className="flex">
        {/* Left Sidebar - Amazon Style */}
        <aside className="w-64 bg-white border-r border-gray-200 min-h-screen sticky top-0">
          <div className="p-6">
            <Link href="/dashboard/wholesaler" className="block mb-8">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-primary-600 bg-clip-text text-transparent">
                Wholesale Central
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
                        ? 'bg-gradient-to-r from-purple-600 to-primary-600 text-white shadow-md'
                        : 'text-gray-700 hover:bg-gradient-to-r hover:from-purple-50 hover:to-primary-50 hover:text-purple-600'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                )
              })}
            </nav>

            {/* Account Health Alert */}
            <div className="mt-8 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-green-900">Account Status</p>
                  <p className="text-xs text-green-700 mt-1">Active & Verified</p>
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

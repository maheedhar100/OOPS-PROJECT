'use client'

import { useQuery } from '@tanstack/react-query'
import { useSession } from 'next-auth/react'
import { useState } from 'react'
import { Calendar, Clock, Package, MapPin, ChevronLeft, ChevronRight } from 'lucide-react'
import Navbar from '@/components/Navbar'
import Link from 'next/link'
import { formatPriceWithDecimals } from '@/lib/format-price'

export default function OrdersCalendarPage() {
  const { data: session } = useSession()
  const [currentMonth, setCurrentMonth] = useState(new Date())

  const { data: orders, isLoading } = useQuery({
    queryKey: ['orders', 'calendar'],
    queryFn: async () => {
      const res = await fetch('/api/orders')
      if (!res.ok) throw new Error('Failed to fetch orders')
      const data = await res.json()
      return Array.isArray(data) ? data : []
    },
    enabled: !!session,
  })

  // Filter orders with delivery dates
  const scheduledOrders = orders?.filter((order: any) => order.deliveryDate) || []

  // Group orders by date
  const ordersByDate = scheduledOrders.reduce((acc: any, order: any) => {
    const date = new Date(order.deliveryDate).toISOString().split('T')[0]
    if (!acc[date]) acc[date] = []
    acc[date].push(order)
    return acc
  }, {})

  // Get days in current month
  const year = currentMonth.getFullYear()
  const month = currentMonth.getMonth()
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const daysInMonth = lastDay.getDate()
  const startingDayOfWeek = firstDay.getDay()

  const days = []
  // Add empty cells for days before month starts
  for (let i = 0; i < startingDayOfWeek; i++) {
    days.push(null)
  }
  // Add days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    days.push(day)
  }

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => {
      const newDate = new Date(prev)
      if (direction === 'prev') {
        newDate.setMonth(newDate.getMonth() - 1)
      } else {
        newDate.setMonth(newDate.getMonth() + 1)
      }
      return newDate
    })
  }

  const getOrdersForDay = (day: number) => {
    if (!day) return []
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    return ordersByDate[dateStr] || []
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
              <Calendar className="w-8 h-8" />
              Scheduled Orders Calendar
            </h1>
            <p className="text-gray-600 mt-1">View and manage your scheduled order deliveries</p>
          </div>
          <Link
            href="/orders"
            className="px-4 py-2 text-gray-700 hover:text-gray-900 border border-gray-300 rounded-lg"
          >
            View All Orders
          </Link>
        </div>

        {/* Calendar Navigation */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => navigateMonth('prev')}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-2xl font-bold">
              {monthNames[month]} {year}
            </h2>
            <button
              onClick={() => navigateMonth('next')}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2">
            {/* Day headers */}
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center font-semibold text-gray-700 py-2">
                {day}
              </div>
            ))}

            {/* Calendar days */}
            {days.map((day, index) => {
              const dayOrders = day ? getOrdersForDay(day) : []
              const isToday = day && 
                new Date().getDate() === day &&
                new Date().getMonth() === month &&
                new Date().getFullYear() === year

              return (
                <div
                  key={index}
                  className={`min-h-[100px] border border-gray-200 rounded-lg p-2 ${
                    isToday ? 'bg-blue-50 border-blue-300' : 'bg-white'
                  } ${!day ? 'bg-gray-50' : ''}`}
                >
                  {day && (
                    <>
                      <div className={`text-sm font-semibold mb-1 ${
                        isToday ? 'text-blue-600' : 'text-gray-700'
                      }`}>
                        {day}
                      </div>
                      {dayOrders.length > 0 && (
                        <div className="space-y-1">
                          {dayOrders.slice(0, 2).map((order: any) => (
                            <Link
                              key={order.id}
                              href={`/orders/${order.id}`}
                              className="block text-xs bg-primary-600 text-white px-2 py-1 rounded truncate hover:bg-primary-700"
                              title={order.orderNumber}
                            >
                              {order.orderNumber}
                            </Link>
                          ))}
                          {dayOrders.length > 2 && (
                            <div className="text-xs text-gray-600">
                              +{dayOrders.length - 2} more
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Upcoming Deliveries List */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Upcoming Deliveries
          </h2>
          {isLoading ? (
            <div className="text-center py-8">Loading...</div>
          ) : scheduledOrders.length > 0 ? (
            <div className="space-y-4">
              {scheduledOrders
                .sort((a: any, b: any) => 
                  new Date(a.deliveryDate).getTime() - new Date(b.deliveryDate).getTime()
                )
                .slice(0, 10)
                .map((order: any) => (
                  <Link
                    key={order.id}
                    href={`/orders/${order.id}`}
                    className="block p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Package className="w-5 h-5 text-primary-600" />
                          <span className="font-semibold">{order.orderNumber}</span>
                          <span className={`px-2 py-1 rounded text-xs ${
                            order.status === 'CONFIRMED' ? 'bg-green-100 text-green-700' :
                            order.status === 'PROCESSING' ? 'bg-blue-100 text-blue-700' :
                            'bg-yellow-100 text-yellow-700'
                          }`}>
                            {order.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {new Date(order.deliveryDate).toLocaleDateString('en-IN', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {order.deliveryCity}, {order.deliveryState}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-primary-600">
                          {formatPriceWithDecimals(order.totalAmount || order.total || 0)}
                        </div>
                        <div className="text-sm text-gray-500">
                          {order.items?.length || 0} item(s)
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <p>No scheduled orders found</p>
              <p className="text-sm mt-2">Orders with delivery dates will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}


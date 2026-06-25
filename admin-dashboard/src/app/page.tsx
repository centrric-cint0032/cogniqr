'use client'

import { useAuth } from '@/lib/auth-context'
import { useDashboard } from '@/hooks/useDashboard'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { 
  Users, 
  QrCode, 
  ShoppingCart, 
  DollarSign, 
  Settings,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react'
import Sidebar from '@/components/Sidebar'

export default function DashboardPage() {
  const { isAuthenticated, loading: authLoading } = useAuth()
  const { data, loading, error } = useDashboard()
  const router = useRouter()

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login')
    }
  }, [isAuthenticated, authLoading, router])

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cream-50 to-white flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary-600" />
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  if (error) {
    return (
      <Sidebar>
        <div className="p-6">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        </div>
      </Sidebar>
    )
  }

  const stats = data?.stats || {
    totalTables: 0,
    activeOrders: 0,
    menuItems: 0,
    totalRevenue: '0.00'
  }

  const recentOrders = data?.recentOrders || []

  const statCards = [
    {
      title: 'Total Tables',
      value: stats.totalTables,
      icon: <QrCode className="h-6 w-6" />,
      color: 'bg-blue-500',
      change: '+2 this week'
    },
    {
      title: 'Active Orders',
      value: stats.activeOrders,
      icon: <ShoppingCart className="h-6 w-6" />,
      color: 'bg-green-500',
      change: '+5 today'
    },
    {
      title: 'Menu Items',
      value: stats.menuItems,
      icon: <Users className="h-6 w-6" />,
      color: 'bg-purple-500',
      change: '+3 this month'
    },
    {
      title: 'Total Revenue',
      value: `$${stats.totalRevenue}`,
      icon: <DollarSign className="h-6 w-6" />,
      color: 'bg-yellow-500',
      change: '+12% this month'
    }
  ]

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />
      case 'confirmed':
        return <CheckCircle className="h-4 w-4 text-blue-500" />
      case 'preparing':
        return <Loader2 className="h-4 w-4 text-orange-500 animate-spin" />
      case 'ready':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-gray-500" />
      case 'cancelled':
        return <AlertCircle className="h-4 w-4 text-red-500" />
      default:
        return <Clock className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'confirmed':
        return 'bg-blue-100 text-blue-800'
      case 'preparing':
        return 'bg-orange-100 text-orange-800'
      case 'ready':
        return 'bg-green-100 text-green-800'
      case 'completed':
        return 'bg-gray-100 text-gray-800'
      case 'cancelled':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <Sidebar>
      <div className="p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-navy-800">Dashboard</h1>
          <p className="text-gray-600 mt-2">Welcome back! Here's what's happening at your restaurant.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((stat, index) => (
            <div key={index} className="card hover:shadow-lg transition-shadow duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                  <p className="text-xs text-green-600 mt-1">{stat.change}</p>
                </div>
                <div className={`p-3 rounded-lg ${stat.color} text-white`}>
                  {stat.icon}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Recent Orders */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Recent Orders</h2>
              <button onClick={() => router.push('/orders')} className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                View All
              </button>
            </div>
            
            <div className="space-y-4">
              {recentOrders.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No recent orders</p>
              ) : (
                recentOrders.slice(0, 5).map((order) => (
                  <div key={order._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      {getStatusIcon(order.status)}
                      <div>
                        <p className="font-medium text-gray-900">
                          Table {order.tableNumber || order.tableId?.number || 'Unknown'}
                        </p>
                        <p className="text-sm text-gray-500">
                          {order.items?.length || 0} items • ${order.totalAmount?.toFixed(2) || '0.00'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card flex flex-col">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-4 flex-1">
              <button 
                onClick={() => router.push('/tables')}
                className="group flex flex-col items-center justify-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 rounded-xl transition-all shadow-sm hover:shadow-md border border-blue-100"
              >
                <div className="bg-white p-3 rounded-full mb-3 shadow-sm group-hover:scale-110 transition-transform">
                  <QrCode className="h-6 w-6 text-blue-600" />
                </div>
                <span className="font-semibold text-blue-900 text-sm">QR Codes</span>
              </button>
              <button 
                onClick={() => router.push('/menu?add=true')}
                className="group flex flex-col items-center justify-center p-6 bg-gradient-to-br from-green-50 to-green-100 hover:from-green-100 hover:to-green-200 rounded-xl transition-all shadow-sm hover:shadow-md border border-green-100"
              >
                <div className="bg-white p-3 rounded-full mb-3 shadow-sm group-hover:scale-110 transition-transform">
                  <Users className="h-6 w-6 text-green-600" />
                </div>
                <span className="font-semibold text-green-900 text-sm">Add Item</span>
              </button>
              <button 
                onClick={() => router.push('/orders')}
                className="group flex flex-col items-center justify-center p-6 bg-gradient-to-br from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 rounded-xl transition-all shadow-sm hover:shadow-md border border-purple-100"
              >
                <div className="bg-white p-3 rounded-full mb-3 shadow-sm group-hover:scale-110 transition-transform">
                  <ShoppingCart className="h-6 w-6 text-purple-600" />
                </div>
                <span className="font-semibold text-purple-900 text-sm">Orders</span>
              </button>
              <button 
                onClick={() => router.push('/settings')}
                className="group flex flex-col items-center justify-center p-6 bg-gradient-to-br from-gray-50 to-gray-100 hover:from-gray-100 hover:to-gray-200 rounded-xl transition-all shadow-sm hover:shadow-md border border-gray-100"
              >
                <div className="bg-white p-3 rounded-full mb-3 shadow-sm group-hover:scale-110 transition-transform">
                  <Settings className="h-6 w-6 text-gray-600" />
                </div>
                <span className="font-semibold text-gray-900 text-sm">Settings</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </Sidebar>
  )
}


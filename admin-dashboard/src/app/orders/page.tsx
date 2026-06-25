'use client'

import { useState } from 'react'
import { useOrders } from '@/hooks/useOrders'
import { 
  Clock, 
  CheckCircle, 
  Loader2, 
  AlertCircle, 
  Eye, 
  Loader2 as PreparingIcon,
  CheckCircle2,
  XCircle
} from 'lucide-react'
import Sidebar from '@/components/Sidebar'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'

export default function OrdersPage() {
  const { 
    orders, 
    loading, 
    error, 
    confirmOrder, 
    startPreparing, 
    markReady, 
    completeOrder, 
    cancelOrder,
    getOrdersByStatus 
  } = useOrders()
  
  const { isAuthenticated, loading: authLoading } = useAuth()
  const router = useRouter()
  
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [selectedOrder, setSelectedOrder] = useState<any>(null)

  // Redirect if not logged in
  if (!authLoading && !isAuthenticated) {
    if (typeof window !== 'undefined') {
      router.push('/login')
    }
  }

  const statusOptions = [
    { value: 'all', label: 'All Orders', count: orders.length },
    { value: 'pending', label: 'Pending', count: getOrdersByStatus('pending').length },
    { value: 'confirmed', label: 'Confirmed', count: getOrdersByStatus('confirmed').length },
    { value: 'preparing', label: 'Preparing', count: getOrdersByStatus('preparing').length },
    { value: 'ready', label: 'Ready', count: getOrdersByStatus('ready').length },
    { value: 'completed', label: 'Completed', count: getOrdersByStatus('completed').length },
    { value: 'cancelled', label: 'Cancelled', count: getOrdersByStatus('cancelled').length }
  ]

  const filteredOrders = getOrdersByStatus(selectedStatus)

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-500" />
      case 'confirmed':
        return <CheckCircle className="h-5 w-5 text-blue-500" />
      case 'preparing':
        return <PreparingIcon className="h-5 w-5 text-orange-500 animate-spin" />
      case 'ready':
        return <CheckCircle2 className="h-5 w-5 text-green-500" />
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-gray-500" />
      case 'cancelled':
        return <XCircle className="h-5 w-5 text-red-500" />
      default:
        return <Clock className="h-5 w-5 text-gray-500" />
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

  const getNextAction = (status: string) => {
    switch (status) {
      case 'pending':
        return { action: confirmOrder, label: 'Confirm Order', color: 'bg-blue-500 hover:bg-blue-600' }
      case 'confirmed':
        return { action: startPreparing, label: 'Start Preparing', color: 'bg-orange-500 hover:bg-orange-600' }
      case 'preparing':
        return { action: markReady, label: 'Mark Ready', color: 'bg-green-500 hover:bg-green-600' }
      case 'ready':
        return { action: completeOrder, label: 'Complete Order', color: 'bg-gray-500 hover:bg-gray-600' }
      default:
        return null
    }
  }

  const handleStatusAction = async (order: any) => {
    const nextAction = getNextAction(order.status)
    if (nextAction) {
      try {
        await nextAction.action(order._id)
      } catch (error) {
        console.error('Error updating order status:', error)
      }
    }
  }

  const handleCancelOrder = async (order: any) => {
    if (confirm('Are you sure you want to cancel this order?')) {
      try {
        await cancelOrder(order._id)
      } catch (error) {
        console.error('Error cancelling order:', error)
      }
    }
  }

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  if (loading) {
    return (
      <Sidebar>
        <div className="p-6">
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
          </div>
        </div>
      </Sidebar>
    )
  }

  return (
    <Sidebar>
      <div className="p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-navy-800">Order Management</h1>
          <p className="text-gray-600 mt-2">Track and manage customer orders</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Status Filter */}
        <div className="mb-6">
          <div className="flex flex-wrap gap-2">
            {statusOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setSelectedStatus(option.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedStatus === option.value
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {option.label} ({option.count})
              </button>
            ))}
          </div>
        </div>

        {/* Orders List */}
        <div className="space-y-4">
          {filteredOrders.length === 0 ? (
            <div className="text-center py-12">
              <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No orders found</h3>
              <p className="text-gray-500">
                {selectedStatus === 'all' 
                  ? 'No orders have been placed yet.' 
                  : `No ${selectedStatus} orders found.`
                }
              </p>
            </div>
          ) : (
            filteredOrders.map((order) => {
              const nextAction = getNextAction(order.status)
              
              return (
                <div key={order._id} className="card hover:shadow-lg transition-shadow duration-300">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4">
                      {getStatusIcon(order.status)}
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">
                            Table {order.tableNumber || order.tableId?.number || 'Unknown'}
                          </h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                            {order.status}
                          </span>
                        </div>
                        
                        <div className="text-sm text-gray-600 mb-3">
                          <p>Order #{order._id.slice(-6)} • {formatDate(order.createdAt)} at {formatTime(order.createdAt)}</p>
                        </div>

                        {/* Order Items */}
                        <div className="mb-3">
                          <h4 className="text-sm font-medium text-gray-900 mb-2">Ordered Items:</h4>
                          <div className="space-y-2">
                            {order.items?.map((item: any, index: number) => (
                              <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                                <div className="flex items-center space-x-3">
                                  {(item.product?.image || item.productId?.image) && (
                                    <div className="w-10 h-10 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                                      <img
                                        src={item.product?.image || item.productId?.image}
                                        alt={item.product?.name || item.productId?.name}
                                        className="w-full h-full object-cover"
                                      />
                                    </div>
                                  )}
                                  <div>
                                    <p className="text-sm font-medium text-gray-900">
                                      {item.product?.name || item.productId?.name || 'Unknown Item'}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                      Quantity: {item.quantity}
                                    </p>
                                  </div>
                                </div>
                                <span className="font-semibold text-primary-600">
                                  ${item.price?.toFixed(2) || '0.00'}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {order.notes && (
                          <div className="mb-3">
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">Notes:</span> {order.notes}
                            </p>
                          </div>
                        )}

                        <div className="flex items-center justify-between">
                          <p className="text-lg font-bold text-primary-600">
                            Total: ${order.totalAmount?.toFixed(2) || '0.00'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col space-y-2 ml-4">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="flex items-center space-x-1 px-3 py-2 text-gray-600 hover:text-primary-600 transition-colors"
                      >
                        <Eye className="h-4 w-4" />
                        <span className="text-sm">View</span>
                      </button>
                      
                      {nextAction && (
                        <button
                          onClick={() => handleStatusAction(order)}
                          className={`px-4 py-2 rounded-lg text-white text-sm font-medium transition-colors ${nextAction.color}`}
                        >
                          {nextAction.label}
                        </button>
                      )}
                      
                      {order.status !== 'completed' && order.status !== 'cancelled' && (
                        <button
                          onClick={() => handleCancelOrder(order)}
                          className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-colors"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Order Detail Modal */}
        {selectedOrder && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-navy-800">Order Details</h2>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Order Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Order ID</h3>
                    <p className="text-lg font-semibold text-gray-900">#{selectedOrder._id.slice(-6)}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Status</h3>
                    <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedOrder.status)}`}>
                      {selectedOrder.status}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Customer Details</h3>
                    <p className="text-lg text-gray-900">{selectedOrder.customerName || 'Guest'}</p>
                    {selectedOrder.customerPhone && (
                      <p className="text-sm text-gray-600">{selectedOrder.customerPhone}</p>
                    )}
                    <p className="text-sm font-medium text-gray-500 mt-1">Table {selectedOrder.tableNumber || selectedOrder.tableId?.number || 'Unknown'}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Total Amount</h3>
                    <p className="text-lg font-bold text-primary-600">${selectedOrder.totalAmount?.toFixed(2) || '0.00'}</p>
                  </div>
                </div>

                {/* Items */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Order Items</h3>
                  <div className="space-y-3">
                    {selectedOrder.items?.map((item: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-4">
                          {(item.product?.image || item.productId?.image) && (
                            <div className="w-16 h-16 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                              <img
                                src={item.product?.image || item.productId?.image}
                                alt={item.product?.name || item.productId?.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}
                          <div>
                            <p className="font-semibold text-gray-900">{item.product?.name || item.productId?.name || 'Unknown Item'}</p>
                            <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                            {(item.product?.description || item.productId?.description) && (
                              <p className="text-xs text-gray-500 mt-1">{item.product?.description || item.productId?.description}</p>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-lg text-primary-600">${item.price?.toFixed(2) || '0.00'}</p>
                          <p className="text-sm text-gray-500">per item</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                {selectedOrder.notes && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Special Notes</h3>
                    <p className="text-gray-600 p-3 bg-gray-50 rounded-lg">{selectedOrder.notes}</p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="btn-secondary"
                  >
                    Close
                  </button>
                  {getNextAction(selectedOrder.status) && (
                    <button
                      onClick={() => {
                        handleStatusAction(selectedOrder)
                        setSelectedOrder(null)
                      }}
                      className={`btn-primary ${getNextAction(selectedOrder.status)?.color}`}
                    >
                      {getNextAction(selectedOrder.status)?.label}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Sidebar>
  )
}


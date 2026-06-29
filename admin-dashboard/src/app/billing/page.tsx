'use client'

import { useState, useEffect } from 'react'
import { Receipt, CreditCard, Banknote, X } from 'lucide-react'
import { toast } from 'react-hot-toast'
import Sidebar from '@/components/Sidebar'

interface Table {
  _id: string
  number: string
  capacity: number
  isActive: boolean
  activeSessionId?: any // populated session object
}

export default function BillingPage() {
  const [tables, setTables] = useState<Table[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedSession, setSelectedSession] = useState<any | null>(null)
  const [processingPayment, setProcessingPayment] = useState(false)

  useEffect(() => {
    fetchTables()
    // Poll every 5 seconds for live billing updates
    const interval = setInterval(fetchTables, 5000)
    return () => clearInterval(interval)
  }, [])

  const fetchTables = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/tables')
      const data = await response.json()
      setTables(data)
      
      // Update selected session if it's currently open
      if (selectedSession) {
        const updatedTable = data.find((t: Table) => t.activeSessionId?._id === selectedSession._id)
        if (updatedTable && updatedTable.activeSessionId) {
          setSelectedSession(updatedTable.activeSessionId)
        } else {
          setSelectedSession(null) // Session was probably closed
        }
      }
    } catch (error) {
      console.error('Error fetching tables:', error)
    } finally {
      setLoading(false)
    }
  }

  const handlePayment = async (method: 'cash' | 'card') => {
    if (!selectedSession) return
    setProcessingPayment(true)
    
    try {
      const response = await fetch(`http://localhost:3001/api/sessions/${selectedSession._id}/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentMethod: method })
      })

      if (!response.ok) throw new Error('Payment failed')
      
      toast.success(`Bill marked as paid via ${method.toUpperCase()}!`)
      setSelectedSession(null)
      fetchTables()
    } catch (error) {
      console.error('Payment error:', error)
      toast.error('Failed to process payment')
    } finally {
      setProcessingPayment(false)
    }
  }

  return (
    <Sidebar>
      <div className="flex h-screen overflow-hidden bg-gray-50">
        {/* Main Content - Tables Grid */}
        <div className="flex-1 p-8 overflow-y-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Tables & Billing</h1>
            <p className="text-gray-500 mt-2">Manage live table sessions and process payments.</p>
          </div>

          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {tables.map((table) => {
                const isOccupied = !!table.activeSessionId
                return (
                  <button
                    key={table._id}
                    onClick={() => isOccupied && setSelectedSession(table.activeSessionId)}
                    className={`relative p-6 rounded-2xl border-2 transition-all duration-200 text-left ${
                      isOccupied 
                        ? 'border-red-200 bg-red-50 hover:border-red-300 shadow-sm' 
                        : 'border-green-200 bg-green-50 opacity-60 cursor-default'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className={`p-3 rounded-xl ${isOccupied ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                        <Receipt className="h-6 w-6" />
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        isOccupied ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                      }`}>
                        {isOccupied ? 'Occupied' : 'Available'}
                      </span>
                    </div>
                    
                    <h3 className="text-xl font-bold text-gray-900 mb-1">Table {table.number}</h3>
                    <p className="text-sm text-gray-500 mb-4">{table.capacity} Seats</p>
                    
                    {isOccupied && (
                      <div className="pt-4 border-t border-red-200/50">
                        <p className="text-sm font-medium text-red-900">
                          Total: ${table.activeSessionId.grandTotal.toFixed(2)}
                        </p>
                        <p className="text-xs text-red-600 mt-1">
                          {table.activeSessionId.orders?.length || 0} Orders
                        </p>
                      </div>
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Sidebar - Consolidated Bill */}
        {selectedSession && (
          <div className="w-[400px] bg-white border-l border-gray-200 flex flex-col shadow-2xl z-10 animate-in slide-in-from-right-8">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Consolidated Bill</h2>
                <p className="text-sm text-gray-500">Session #{selectedSession._id.slice(-6)}</p>
              </div>
              <button 
                onClick={() => setSelectedSession(null)}
                className="p-2 hover:bg-gray-200 rounded-full transition-colors"
              >
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Ordered Items</h3>
              <div className="space-y-6">
                {selectedSession.orders?.map((order: any, idx: number) => (
                  <div key={order._id} className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                    <div className="flex justify-between items-center mb-3 pb-2 border-b border-gray-200">
                      <span className="text-xs font-semibold text-gray-500 uppercase">Order #{order._id?.slice(-6) || (idx + 1)}</span>
                      <span className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleTimeString()}</span>
                    </div>
                    <div className="space-y-3">
                      {order.items?.map((item: any, i: number) => (
                        <div key={i} className="flex justify-between items-start">
                          <div>
                            <p className="font-medium text-gray-900 text-sm">
                              {item.quantity}x {item.product?.name || item.productId?.name || 'Product'}
                            </p>
                          </div>
                          <p className="font-medium text-gray-900 text-sm">
                            ${(item.price * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 bg-gray-50 border-t border-gray-200">
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Subtotal</span>
                  <span>${selectedSession.subTotal?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Tax</span>
                  <span>${selectedSession.taxAmount?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xl font-bold text-gray-900 pt-3 border-t border-gray-200">
                  <span>Grand Total</span>
                  <span>${selectedSession.grandTotal?.toFixed(2)}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handlePayment('cash')}
                  disabled={processingPayment}
                  className="flex flex-col items-center justify-center p-4 rounded-xl border-2 border-primary-100 bg-primary-50 text-primary-700 hover:bg-primary-100 hover:border-primary-200 transition-colors disabled:opacity-50"
                >
                  <Banknote className="h-6 w-6 mb-2" />
                  <span className="font-semibold text-sm">Pay via Cash</span>
                </button>
                <button
                  onClick={() => handlePayment('card')}
                  disabled={processingPayment}
                  className="flex flex-col items-center justify-center p-4 rounded-xl border-2 border-blue-100 bg-blue-50 text-blue-700 hover:bg-blue-100 hover:border-blue-200 transition-colors disabled:opacity-50"
                >
                  <CreditCard className="h-6 w-6 mb-2" />
                  <span className="font-semibold text-sm">Pay via Card</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Sidebar>
  )
}

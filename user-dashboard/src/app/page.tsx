'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { toast } from 'react-hot-toast'
import { motion } from 'framer-motion'
import { ShoppingCart, Star, TrendingUp, Clock, CheckCircle, Plus, Minus, Search, Filter, X, Utensils, CheckCircle2, ShoppingBag } from 'lucide-react'
import Image from 'next/image'

interface MenuItem {
  _id: string
  name: string
  description: string
  price: number
  image: string
  category: string
  isRecommended: boolean
  isBestSeller: boolean
  isAvailable: boolean
}

interface CartItem {
  item: MenuItem
  quantity: number
}

export default function UserDashboard() {
  const searchParams = useSearchParams()
  const tableNumber = searchParams.get('table') || '1'
  
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [filteredItems, setFilteredItems] = useState<MenuItem[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [showCart, setShowCart] = useState(false)
  const [activeOrders, setActiveOrders] = useState<any[]>([])
  const [selectedOrderIndex, setSelectedOrderIndex] = useState(0)
  const [showTracking, setShowTracking] = useState(false)
  
  const [customerDetails, setCustomerDetails] = useState<{name: string, phone: string} | null>(null)
  const [isCustomerDetailsChecked, setIsCustomerDetailsChecked] = useState(false)
  const [wizardFormData, setWizardFormData] = useState({ name: '', phone: '' })

  const categories = [
    { id: 'all', name: 'All Items' },
    { id: 'mains', name: 'Mains' },
    { id: 'salads', name: 'Salads' },
    { id: 'desserts', name: 'Desserts' },
    { id: 'beverages', name: 'Beverages' }
  ]

  useEffect(() => {
    fetchMenuItems()
    const savedDetails = sessionStorage.getItem('customerDetails')
    if (savedDetails) {
      setCustomerDetails(JSON.parse(savedDetails))
    }
    setIsCustomerDetailsChecked(true)
  }, [])

  // Poll for order status updates
  useEffect(() => {
    let interval: NodeJS.Timeout;
    const needsPolling = activeOrders.some(o => o.status !== 'completed' && o.status !== 'cancelled')
    
    if (needsPolling) {
      interval = setInterval(async () => {
        try {
          const updatedOrders = await Promise.all(
            activeOrders.map(async (order) => {
              if (order.status === 'completed' || order.status === 'cancelled') return order;
              const res = await fetch(`http://localhost:3001/api/orders/${order._id}`)
              if (res.ok) return await res.json()
              return order;
            })
          )
          setActiveOrders(updatedOrders)
        } catch (error) {
          console.error("Failed to fetch order status", error)
        }
      }, 5000)
    }
    return () => clearInterval(interval)
  }, [activeOrders])

  useEffect(() => {
    filterItems()
  }, [menuItems, selectedCategory, searchTerm])

  const fetchMenuItems = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/products')
      if (response.ok) {
        const data = await response.json()
        setMenuItems(data)
      } else {
        // Fallback to mock data
        setMenuItems(getMockMenuItems())
      }
    } catch (error) {
      console.error('Error fetching menu items:', error)
      setMenuItems(getMockMenuItems())
    } finally {
      setLoading(false)
    }
  }

  const getMockMenuItems = (): MenuItem[] => [
    {
      _id: '1',
      name: 'Signature Burger',
      description: 'Juicy beef patty with fresh lettuce, tomato, and our special sauce',
      price: 15.99,
      image: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDQwMCAzMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMzAwIiBmaWxsPSIjRkY2QjZCIi8+Cjx0ZXh0IHg9IjIwMCIgeT0iMTUwIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMjQiIGZpbGw9IndoaXRlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5CdXJnZXI8L3RleHQ+Cjwvc3ZnPgo=',
      category: 'mains',
      isRecommended: true,
      isBestSeller: false,
      isAvailable: true
    },
    {
      _id: '2',
      name: 'Truffle Pasta',
      description: 'Creamy pasta with truffle oil and parmesan cheese',
      price: 18.50,
      image: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDQwMCAzMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMzAwIiBmaWxsPSIjNEVDRENEIi8+Cjx0ZXh0IHg9IjIwMCIgeT0iMTUwIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMjQiIGZpbGw9IndoaXRlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5QYXN0YTwvdGV4dD4KPC9zdmc+Cg==',
      category: 'mains',
      isRecommended: true,
      isBestSeller: true,
      isAvailable: true
    },
    {
      _id: '3',
      name: 'Caesar Salad',
      description: 'Fresh romaine lettuce with caesar dressing and croutons',
      price: 12.99,
      image: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDQwMCAzMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMzAwIiBmaWxsPSIjNDVCN0QxIi8+Cjx0ZXh0IHg9IjIwMCIgeT0iMTUwIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMjQiIGZpbGw9IndoaXRlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5TYWxhZDwvdGV4dD4KPC9zdmc+Cg==',
      category: 'salads',
      isRecommended: false,
      isBestSeller: false,
      isAvailable: true
    },
    {
      _id: '4',
      name: 'Chocolate Lava Cake',
      description: 'Warm chocolate cake with molten center and vanilla ice cream',
      price: 8.99,
      image: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDQwMCAzMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMzAwIiBmaWxsPSIjOTZDRUI0Ii8+Cjx0ZXh0IHg9IjIwMCIgeT0iMTUwIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMjQiIGZpbGw9IndoaXRlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5EZXNzZXJ0PC90ZXh0Pgo8L3N2Zz4K',
      category: 'desserts',
      isRecommended: false,
      isBestSeller: true,
      isAvailable: true
    }
  ]

  const filterItems = () => {
    let filtered = menuItems

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(item => item.category === selectedCategory)
    }

    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    setFilteredItems(filtered)
  }

  const addToCart = (item: MenuItem) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(cartItem => cartItem.item._id === item._id)
      if (existingItem) {
        return prevCart.map(cartItem =>
          cartItem.item._id === item._id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        )
      } else {
        return [...prevCart, { item, quantity: 1 }]
      }
    })
    toast.success(`Added ${item.name} to cart`, {
      icon: '🛒',
      style: {
        borderRadius: '10px',
        background: '#333',
        color: '#fff',
      },
    })
  }

  const removeFromCart = (itemId: string) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(cartItem => cartItem.item._id === itemId)
      if (existingItem && existingItem.quantity > 1) {
        return prevCart.map(cartItem =>
          cartItem.item._id === itemId
            ? { ...cartItem, quantity: cartItem.quantity - 1 }
            : cartItem
        )
      } else {
        return prevCart.filter(cartItem => cartItem.item._id !== itemId)
      }
    })
  }

  const getTotalPrice = () => {
    return cart.reduce((total, cartItem) => total + (cartItem.item.price * cartItem.quantity), 0)
  }

  const getTotalItems = () => {
    return cart.reduce((total, cartItem) => total + cartItem.quantity, 0)
  }

  const submitOrder = async () => {
    try {
      // 1. First, fetch all tables to find the correct tableId
      const tablesResponse = await fetch('http://localhost:3001/api/tables');
      if (!tablesResponse.ok) throw new Error('Failed to fetch tables');
      
      const tables = await tablesResponse.json();
      const table = tables.find((t: any) => t.number.toString() === tableNumber.toString());
      
      if (!table) {
        alert(`Table number ${tableNumber} not found!`);
        return;
      }

      // 2. Prepare the order data with the correct tableId
      const orderData = {
        tableId: table._id,
        items: cart.map(cartItem => ({
          productId: cartItem.item._id,
          quantity: cartItem.quantity,
          price: cartItem.item.price
        })),
        totalAmount: getTotalPrice(),
        status: 'pending',
        customerName: customerDetails?.name || 'Guest',
        customerPhone: customerDetails?.phone || ''
      }

      const response = await fetch('http://localhost:3001/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData)
      })

      if (response.ok) {
        const createdOrder = await response.json()
        setActiveOrders(prev => {
          setSelectedOrderIndex(prev.length)
          return [...prev, createdOrder]
        })
        setShowTracking(true)
        setCart([])
        toast.success('Order placed successfully!', { icon: '🎉' })
      } else {
        toast.error('Failed to submit order. Please try again.')
      }
    } catch (error) {
      console.error('Error submitting order:', error)
      toast.error('Failed to submit order. Please try again.')
    }
  }

  if (!isCustomerDetailsChecked) return null; // Wait for session check

  if (activeOrders.length > 0 && showTracking) {
    const activeOrder = activeOrders[selectedOrderIndex] || activeOrders[0]
    const statuses = ['pending', 'confirmed', 'preparing', 'ready', 'completed']
    const currentIdx = statuses.indexOf(activeOrder.status)
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-cream-50 to-white flex flex-col items-center justify-center p-4 sm:p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 max-w-lg w-full mx-auto"
        >
          {activeOrders.length > 1 && (
            <div className="flex space-x-3 mb-8 overflow-x-auto pb-4 hide-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              {activeOrders.map((order, index) => {
                const isSelected = selectedOrderIndex === index;
                return (
                  <button
                    key={order._id}
                    onClick={() => setSelectedOrderIndex(index)}
                    className={`flex items-center space-x-2 px-5 py-3 rounded-2xl text-sm font-semibold whitespace-nowrap transition-all duration-300 border-2 ${
                      isSelected 
                        ? 'bg-blue-50 border-blue-200 text-blue-700 shadow-md transform scale-105' 
                        : 'bg-white border-gray-100 text-gray-500 hover:bg-gray-50 hover:border-gray-200 hover:text-gray-700 hover:-translate-y-0.5'
                    }`}
                  >
                    <ShoppingBag className={`w-4 h-4 ${isSelected ? 'text-blue-600' : 'text-gray-400'}`} />
                    <span>Order {index + 1}</span>
                    {isSelected && order.status !== 'completed' && order.status !== 'cancelled' && (
                       <span className="flex h-2 w-2 relative ml-1">
                         <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                         <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                       </span>
                    )}
                  </button>
                )
              })}
            </div>
          )}

          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold text-navy-800 mb-2">Live Tracking</h1>
            <p className="text-gray-600 font-medium">Table {tableNumber} • Order #{activeOrder._id?.slice(-6) || '---'}</p>
          </div>

          <div className="relative">
            {/* Connecting Line */}
            <div className="absolute left-[23px] top-4 bottom-4 w-1 bg-gray-100 rounded" />
            
            <div className="space-y-8 relative">
              {[
                { status: 'pending', label: 'Order Placed', desc: 'Waiting for restaurant confirmation', icon: Clock, color: 'text-gray-500', bg: 'bg-gray-100' },
                { status: 'confirmed', label: 'Confirmed', desc: 'Restaurant has accepted your order', icon: CheckCircle, color: 'text-blue-500', bg: 'bg-blue-100' },
                { status: 'preparing', label: 'Preparing', desc: 'Chefs are cooking your meal', icon: Utensils, color: 'text-orange-500', bg: 'bg-orange-100' },
                { status: 'ready', label: 'Ready', desc: 'Your food is ready to be served!', icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-100' },
                { status: 'completed', label: 'Completed', desc: 'Enjoy your meal!', icon: Star, color: 'text-primary-600', bg: 'bg-primary-100' }
              ].map((step, idx) => {
                const isPast = currentIdx > idx
                const isCurrent = currentIdx === idx
                const isFuture = currentIdx < idx
                
                const StepIcon = step.icon
                
                return (
                  <motion.div 
                    key={step.status}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className={`flex items-start space-x-4 ${isFuture ? 'opacity-40 grayscale' : ''}`}
                  >
                    <div className={`relative z-10 w-12 h-12 rounded-full flex items-center justify-center transition-colors duration-500 shadow-sm ${isPast || isCurrent ? step.bg : 'bg-gray-50 border-2 border-gray-100'}`}>
                      <StepIcon className={`w-5 h-5 ${isPast || isCurrent ? step.color : 'text-gray-300'}`} />
                      {isCurrent && (
                        <span className="absolute -top-1 -right-1 flex h-3 w-3">
                          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${step.bg.replace('100', '400')}`}></span>
                          <span className={`relative inline-flex rounded-full h-3 w-3 ${step.bg.replace('100', '500')}`}></span>
                        </span>
                      )}
                    </div>
                    <div className="flex-1 pt-2">
                      <h3 className={`text-lg font-semibold ${isPast || isCurrent ? 'text-gray-900' : 'text-gray-400'}`}>{step.label}</h3>
                      <p className={`text-sm ${isPast || isCurrent ? 'text-gray-500' : 'text-gray-300'}`}>{step.desc}</p>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </div>

          <div className="mt-8 space-y-3">
            <button
              onClick={() => setShowTracking(false)}
              className="w-full bg-gray-100 text-gray-700 py-4 rounded-xl hover:bg-gray-200 transition-colors font-medium text-lg"
            >
              Back to Menu
            </button>
            {(activeOrder.status === 'completed' || activeOrder.status === 'cancelled') && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                onClick={() => {
                  const updatedOrders = activeOrders.filter((_, i) => i !== selectedOrderIndex)
                  setActiveOrders(updatedOrders)
                  if (updatedOrders.length === 0) {
                    setShowTracking(false)
                    setSelectedOrderIndex(0)
                  } else {
                    setSelectedOrderIndex(Math.max(0, selectedOrderIndex - 1))
                  }
                }}
                className="w-full bg-primary-600 text-white py-4 rounded-xl hover:bg-primary-700 transition-colors font-medium text-lg shadow-md hover:shadow-lg"
              >
                Clear This Order
              </motion.button>
            )}
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-50 to-white">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 sm:h-12 sm:w-12 flex-shrink-0 rounded-lg flex items-center justify-center overflow-hidden bg-primary-50">
                <Image
                  src="/logo.png"
                  alt="CogniQR Logo"
                  width={48}
                  height={48}
                  className="object-contain w-full h-full p-1"
                />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl font-bold text-gray-900 truncate">CogniQR Restaurant</h1>
                <p className="text-xs sm:text-sm text-gray-600">Table {tableNumber}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2 sm:space-x-4">
              {activeOrders.length > 0 && (
                <button
                  onClick={() => setShowTracking(true)}
                  className="relative bg-blue-100 text-blue-700 px-3 py-2 sm:px-4 sm:py-2 rounded-lg hover:bg-blue-200 transition-colors flex items-center space-x-2"
                >
                  <Clock className="w-5 h-5" />
                  <span className="hidden sm:inline font-medium">Track Orders</span>
                  {activeOrders.length > 1 && (
                    <span className="absolute -top-2 -right-2 bg-blue-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">
                      {activeOrders.length}
                    </span>
                  )}
                </button>
              )}
              <button
                onClick={() => setShowCart(true)}
                className="relative bg-primary-600 text-white px-3 py-2 sm:px-4 sm:py-2 rounded-lg hover:bg-primary-700 transition-colors flex items-center space-x-2"
              >
                <ShoppingCart className="w-5 h-5" />
                <span className="hidden sm:inline">Cart</span>
                <span className="font-semibold">{getTotalItems()}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 mb-20 sm:mb-0">
        {/* Search and Filter */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col md:flex-row gap-4 mb-4 sm:mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search menu items..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div className="flex overflow-x-auto hide-scrollbar space-x-2 pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:pb-0 sm:overflow-visible [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              {categories.map(category => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    selectedCategory === category.id
                      ? 'bg-primary-600 text-white shadow-sm'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Menu Items */}
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading menu...</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {filteredItems.map((item, index) => (
              <motion.div
                key={item._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="relative">
                  <img
                    src={item.image.startsWith('http') || item.image.startsWith('data:') ? item.image : `http://localhost:3001${item.image.startsWith('/') ? '' : '/'}${item.image}`}
                    alt={item.name}
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute top-2 right-2 flex space-x-1">
                    {item.isRecommended && (
                      <div className="bg-primary-600 text-white px-2 py-1 rounded-full text-xs flex items-center">
                        <Star className="w-3 h-3 mr-1" />
                        Recommended
                      </div>
                    )}
                    {item.isBestSeller && (
                      <div className="bg-orange-500 text-white px-2 py-1 rounded-full text-xs flex items-center">
                        <TrendingUp className="w-3 h-3 mr-1" />
                        Best Seller
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.name}</h3>
                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">{item.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-bold text-primary-600">${item.price.toFixed(2)}</span>
                    <button
                      onClick={() => addToCart(item)}
                      disabled={!item.isAvailable}
                      className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-1"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Cart Sidebar */}
      {showCart && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-end">
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            className="bg-white w-full max-w-md h-full overflow-y-auto"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Your Order</h2>
                <button
                  onClick={() => setShowCart(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {cart.length === 0 ? (
                <div className="text-center py-8">
                  <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">Your cart is empty</p>
                </div>
              ) : (
                <>
                  <div className="space-y-4 mb-6">
                    {cart.map((cartItem) => (
                      <div key={cartItem.item._id} className="flex items-center space-x-3">
                        <img
                          src={cartItem.item.image.startsWith('http') || cartItem.item.image.startsWith('data:') ? cartItem.item.image : `http://localhost:3001${cartItem.item.image.startsWith('/') ? '' : '/'}${cartItem.item.image}`}
                          alt={cartItem.item.name}
                          className="w-16 h-16 object-cover rounded-lg"
                        />
                        <div className="flex-1">
                          <h3 className="font-medium text-gray-900">{cartItem.item.name}</h3>
                          <p className="text-sm text-gray-600">${cartItem.item.price.toFixed(2)} each</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => removeFromCart(cartItem.item._id)}
                            className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-8 text-center">{cartItem.quantity}</span>
                          <button
                            onClick={() => addToCart(cartItem.item)}
                            className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-lg font-semibold text-gray-900">Total</span>
                      <span className="text-xl font-bold text-primary-600">${getTotalPrice().toFixed(2)}</span>
                    </div>
                    <button
                      onClick={submitOrder}
                      className="w-full bg-primary-600 text-white py-3 px-4 rounded-lg hover:bg-primary-700 transition-colors"
                    >
                      Place Order
                    </button>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}

      {/* Mobile Sticky Bottom Cart Bar */}
      {!showCart && getTotalItems() > 0 && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] sm:hidden z-40">
          <button
            onClick={() => setShowCart(true)}
            className="w-full bg-primary-600 text-white px-4 py-3 rounded-xl flex items-center justify-between shadow-sm hover:bg-primary-700 active:bg-primary-800 transition-colors"
          >
            <div className="flex items-center space-x-2">
              <div className="bg-primary-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">
                {getTotalItems()}
              </div>
              <span className="font-medium">View Cart</span>
            </div>
            <span className="font-bold text-lg">${getTotalPrice().toFixed(2)}</span>
          </button>
        </div>
      )}

      {/* Customer Details Popup Modal */}
      {!customerDetails && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl p-5 sm:p-8 max-w-[300px] sm:max-w-md w-full"
          >
            <div className="text-center mb-4 sm:mb-6">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary-50 rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-2 sm:mb-4">
                <Utensils className="w-5 h-5 sm:w-6 sm:h-6 text-primary-600" />
              </div>
              <h1 className="text-lg sm:text-2xl font-bold text-navy-800 mb-1 sm:mb-2">Table {tableNumber}</h1>
              <p className="text-xs sm:text-base text-gray-600 leading-tight sm:leading-normal">Please enter your details so we can bring your order to the right person.</p>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault()
              if (wizardFormData.name && wizardFormData.phone) {
                sessionStorage.setItem('customerDetails', JSON.stringify(wizardFormData))
                setCustomerDetails(wizardFormData)
              }
            }} className="space-y-3 sm:space-y-5">
              <div>
                <label className="block text-[11px] sm:text-sm font-medium text-gray-700 mb-0.5 sm:mb-1">Your Name</label>
                <input
                  type="text"
                  required
                  value={wizardFormData.name}
                  onChange={(e) => setWizardFormData({...wizardFormData, name: e.target.value})}
                  className="w-full px-3 py-2 sm:px-4 sm:py-3 rounded-lg sm:rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all text-xs sm:text-base"
                  placeholder="e.g. John Doe"
                />
              </div>
              <div>
                <label className="block text-[11px] sm:text-sm font-medium text-gray-700 mb-0.5 sm:mb-1">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={wizardFormData.phone}
                  onChange={(e) => setWizardFormData({...wizardFormData, phone: e.target.value})}
                  className="w-full px-3 py-2 sm:px-4 sm:py-3 rounded-lg sm:rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all text-xs sm:text-base"
                  placeholder="e.g. +1 234 567 8900"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-primary-600 text-white font-semibold py-2 sm:py-3 px-4 rounded-lg sm:rounded-xl hover:bg-primary-700 active:bg-primary-800 transition-colors shadow-sm text-xs sm:text-base mt-1 sm:mt-2"
              >
                Continue to Menu
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}
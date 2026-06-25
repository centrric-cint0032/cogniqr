'use client'

import { useState, useEffect } from 'react'
import { apiClient } from '@/lib/api'
import { Order } from '@/types'

export function useOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchOrders = async (showLoadingIndicator = true) => {
    try {
      if (showLoadingIndicator) setLoading(true)
      setError(null)
      const response = await apiClient.getOrders()
      setOrders(response)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch orders')
    } finally {
      if (showLoadingIndicator) setLoading(false)
    }
  }

  const updateOrderStatus = async (id: string, status: string) => {
    try {
      const response = await apiClient.updateOrderStatus(id, status)
      setOrders(prev => prev.map(order => order._id === id ? response : order))
      return response
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update order status')
      throw err
    }
  }

  const confirmOrder = async (id: string) => {
    try {
      const response = await apiClient.confirmOrder(id)
      setOrders(prev => prev.map(order => order._id === id ? response : order))
      return response
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to confirm order')
      throw err
    }
  }

  const startPreparing = async (id: string) => {
    try {
      const response = await apiClient.startPreparing(id)
      setOrders(prev => prev.map(order => order._id === id ? response : order))
      return response
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start preparing order')
      throw err
    }
  }

  const markReady = async (id: string) => {
    try {
      const response = await apiClient.markReady(id)
      setOrders(prev => prev.map(order => order._id === id ? response : order))
      return response
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to mark order as ready')
      throw err
    }
  }

  const completeOrder = async (id: string) => {
    try {
      const response = await apiClient.completeOrder(id)
      setOrders(prev => prev.map(order => order._id === id ? response : order))
      return response
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to complete order')
      throw err
    }
  }

  const cancelOrder = async (id: string) => {
    try {
      const response = await apiClient.cancelOrder(id)
      setOrders(prev => prev.map(order => order._id === id ? response : order))
      return response
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cancel order')
      throw err
    }
  }

  const getOrdersByStatus = (status: string) => {
    if (status === 'all') return orders
    return orders.filter(order => order.status === status)
  }

  useEffect(() => {
    fetchOrders(true) // Initial load shows spinner
    
    // Refresh every 10 seconds silently
    const interval = setInterval(() => fetchOrders(false), 10000)
    return () => clearInterval(interval)
  }, [])

  return {
    orders,
    loading,
    error,
    refetch: fetchOrders,
    updateOrderStatus,
    confirmOrder,
    startPreparing,
    markReady,
    completeOrder,
    cancelOrder,
    getOrdersByStatus
  }
}


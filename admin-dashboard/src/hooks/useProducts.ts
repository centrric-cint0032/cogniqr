'use client'

import { useState, useEffect } from 'react'
import { apiClient } from '@/lib/api'
import { Product, CreateProductRequest } from '@/types'

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchProducts = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await apiClient.getProducts()
      setProducts(response)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch products')
    } finally {
      setLoading(false)
    }
  }

  const createProduct = async (data: CreateProductRequest) => {
    try {
      const response = await apiClient.createProduct(data)
      setProducts(prev => [...prev, response])
      return response
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create product')
      throw err
    }
  }

  const updateProduct = async (id: string, data: Partial<Product>) => {
    try {
      const response = await apiClient.updateProduct(id, data)
      setProducts(prev => prev.map(product => product._id === id ? response : product))
      return response
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update product')
      throw err
    }
  }

  const deleteProduct = async (id: string) => {
    try {
      await apiClient.deleteProduct(id)
      setProducts(prev => prev.filter(product => product._id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete product')
      throw err
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [])

  return {
    products,
    loading,
    error,
    refetch: fetchProducts,
    createProduct,
    updateProduct,
    deleteProduct
  }
}


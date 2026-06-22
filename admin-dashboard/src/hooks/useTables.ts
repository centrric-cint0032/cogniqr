'use client'

import { useState, useEffect } from 'react'
import { apiClient } from '@/lib/api'
import { Table, CreateTableRequest } from '@/types'

export function useTables() {
  const [tables, setTables] = useState<Table[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchTables = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await apiClient.getTables()
      setTables(response)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch tables')
    } finally {
      setLoading(false)
    }
  }

  const createTable = async (data: CreateTableRequest) => {
    try {
      const response = await apiClient.createTable(data)
      setTables(prev => [...prev, response])
      return response
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create table')
      throw err
    }
  }

  const updateTable = async (id: string, data: Partial<Table>) => {
    try {
      const response = await apiClient.updateTable(id, data)
      setTables(prev => prev.map(table => table._id === id ? response : table))
      return response
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update table')
      throw err
    }
  }

  const deleteTable = async (id: string) => {
    try {
      await apiClient.deleteTable(id)
      setTables(prev => prev.filter(table => table._id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete table')
      throw err
    }
  }

  const generateQRCode = async (id: string) => {
    try {
      const response = await apiClient.generateQRCode(id)
      await updateTable(id, { qrCode: response.qrCode })
      return response.qrCode
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate QR code')
      throw err
    }
  }

  useEffect(() => {
    fetchTables()
  }, [])

  return {
    tables,
    loading,
    error,
    refetch: fetchTables,
    createTable,
    updateTable,
    deleteTable,
    generateQRCode
  }
}


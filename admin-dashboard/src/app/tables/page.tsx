'use client'

import { useState } from 'react'
import { useTables } from '@/hooks/useTables'
import { QrCode, Plus, Edit, Trash2, Download, Printer, Eye, Loader2 } from 'lucide-react'
import Sidebar from '@/components/Sidebar'
import Image from 'next/image'

export default function TablesPage() {
  const { tables, loading, error, createTable, updateTable, deleteTable, generateQRCode } = useTables()
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingTable, setEditingTable] = useState<any>(null)
  const [formData, setFormData] = useState({
    number: '',
    capacity: '',
    isActive: true
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editingTable) {
        await updateTable(editingTable._id, formData)
        setEditingTable(null)
      } else {
        await createTable(formData)
      }
      setFormData({ number: '', capacity: '', isActive: true })
      setShowAddModal(false)
    } catch (error) {
      console.error('Error saving table:', error)
    }
  }

  const handleEdit = (table: any) => {
    setEditingTable(table)
    setFormData({
      number: table.number,
      capacity: table.capacity.toString(),
      isActive: table.isActive
    })
    setShowAddModal(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this table?')) {
      try {
        await deleteTable(id)
      } catch (error) {
        console.error('Error deleting table:', error)
      }
    }
  }

  const handleGenerateQR = async (table: any) => {
    try {
      await generateQRCode(table._id)
    } catch (error) {
      console.error('Error generating QR code:', error)
    }
  }

  const downloadQRCode = (qrCode: string, tableNumber: string) => {
    const link = document.createElement('a')
    link.href = qrCode
    link.download = `qr-code-table-${tableNumber}.png`
    link.click()
  }

  const printQRCode = (qrCode: string, tableNumber: string) => {
    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head><title>QR Code - Table ${tableNumber}</title></head>
          <body style="text-align: center; padding: 20px;">
            <h2>Table ${tableNumber} QR Code</h2>
            <img src="${qrCode}" alt="QR Code" style="max-width: 300px;" />
          </body>
        </html>
      `)
      printWindow.document.close()
      printWindow.print()
    }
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
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-navy-800">Table Management</h1>
            <p className="text-gray-600 mt-2">Manage your restaurant tables and QR codes</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus className="h-5 w-5" />
            <span>Add Table</span>
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Tables Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {tables.map((table) => (
            <div key={table._id} className="card hover:shadow-lg transition-shadow duration-300">
              {/* QR Code Display */}
              <div className="text-center mb-4">
                <div className="w-32 h-32 mx-auto bg-gray-100 rounded-lg flex items-center justify-center mb-4">
                  {table.qrCode ? (
                    <Image
                      src={table.qrCode}
                      alt={`QR Code for Table ${table.number}`}
                      width={128}
                      height={128}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <QrCode className="w-16 h-16 text-gray-400" />
                  )}
                </div>
                <h3 className="text-xl font-semibold text-navy-800">Table {table.number}</h3>
                <p className="text-gray-600">Capacity: {table.capacity} people</p>
                <div className={`inline-flex px-3 py-1 rounded-full text-xs font-medium mt-2 ${
                  table.isActive
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                }`}>
                  {table.isActive ? 'Active' : 'Inactive'}
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2">
                <button
                  onClick={() => handleGenerateQR(table)}
                  className="w-full btn-primary flex items-center justify-center space-x-2"
                >
                  <QrCode className="h-4 w-4" />
                  <span>{table.qrCode ? 'Regenerate QR' : 'Generate QR'}</span>
                </button>

                {table.qrCode && (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => downloadQRCode(table.qrCode, table.number)}
                      className="flex items-center justify-center space-x-1 px-3 py-2 text-gray-600 hover:text-green-600 transition-colors"
                    >
                      <Download className="h-4 w-4" />
                      <span className="text-sm">Download</span>
                    </button>
                    <button
                      onClick={() => printQRCode(table.qrCode, table.number)}
                      className="flex items-center justify-center space-x-1 px-3 py-2 text-gray-600 hover:text-blue-600 transition-colors"
                    >
                      <Printer className="h-4 w-4" />
                      <span className="text-sm">Print</span>
                    </button>
                  </div>
                )}

                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEdit(table)}
                    className="flex-1 flex items-center justify-center space-x-1 px-3 py-2 text-gray-600 hover:text-primary-600 transition-colors"
                  >
                    <Edit className="h-4 w-4" />
                    <span className="text-sm">Edit</span>
                  </button>
                  <button
                    onClick={() => handleDelete(table._id)}
                    className="flex-1 flex items-center justify-center space-x-1 px-3 py-2 text-gray-600 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span className="text-sm">Delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {tables.length === 0 && (
          <div className="text-center py-12">
            <QrCode className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No tables found</h3>
            <p className="text-gray-500 mb-4">Get started by adding your first table.</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="btn-primary"
            >
              Add Table
            </button>
          </div>
        )}

        {/* Add/Edit Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-md p-6">
              <h2 className="text-2xl font-bold text-navy-800 mb-6">
                {editingTable ? 'Edit Table' : 'Add Table'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Table Number
                  </label>
                  <input
                    type="text"
                    value={formData.number}
                    onChange={(e) => setFormData({...formData, number: e.target.value})}
                    required
                    className="input-field"
                    placeholder="e.g., 1, 2, A1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Capacity
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={formData.capacity}
                    onChange={(e) => setFormData({...formData, capacity: e.target.value})}
                    required
                    className="input-field"
                    placeholder="Number of people"
                  />
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({...formData, isActive: e.target.checked})}
                    className="mr-2"
                  />
                  <label htmlFor="isActive" className="text-sm text-gray-700">
                    Table is active
                  </label>
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddModal(false)
                      setEditingTable(null)
                      setFormData({ number: '', capacity: '', isActive: true })
                    }}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary"
                  >
                    {editingTable ? 'Update Table' : 'Add Table'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Sidebar>
  )
}


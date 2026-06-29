'use client'

import { useState, useEffect } from 'react'
import { Save } from 'lucide-react'
import { toast } from 'react-hot-toast'
import Sidebar from '@/components/Sidebar'

export default function SettingsPage() {
  const [taxRate, setTaxRate] = useState<string>('0')
  const [taxType, setTaxType] = useState<'inclusive' | 'exclusive'>('exclusive')
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/settings?restaurantId=default-restaurant')
      const data = await response.json()
      if (data) {
        setTaxRate(data.taxRate.toString())
        setTaxType(data.taxType)
      }
    } catch (error) {
      console.error('Error fetching settings:', error)
      toast.error('Failed to load settings')
    } finally {
      setInitialLoading(false)
    }
  }

  const handleSave = async () => {
    setLoading(true)
    try {
      const response = await fetch('http://localhost:3001/api/settings?restaurantId=default-restaurant', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          taxRate: parseFloat(taxRate) || 0,
          taxType,
        }),
      })

      if (!response.ok) throw new Error('Failed to save settings')
      toast.success('Settings saved successfully!')
    } catch (error) {
      console.error('Error saving settings:', error)
      toast.error('Failed to save settings')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Sidebar>
      <div className="p-8 max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
            <p className="text-gray-500 mt-2">Manage your restaurant's tax and billing configuration.</p>
          </div>
          <button
            onClick={handleSave}
            disabled={loading}
            className="flex items-center space-x-2 bg-primary-600 text-white px-6 py-2.5 rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50"
          >
            <Save className="h-5 w-5" />
            <span>{loading ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>

        {initialLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-8">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Tax Configuration</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tax Rate (%)
                  </label>
                  <input
                    type="number"
                    value={taxRate}
                    onChange={(e) => setTaxRate(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-shadow bg-white text-gray-900"
                    placeholder="e.g. 5"
                    step="0.01"
                    min="0"
                  />
                  <p className="text-sm text-gray-500 mt-2">The percentage of tax applied to orders.</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tax Type
                  </label>
                  <select
                    value={taxType}
                    onChange={(e) => setTaxType(e.target.value as 'inclusive' | 'exclusive')}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-shadow bg-white text-gray-900"
                  >
                    <option value="exclusive">Exclusive (Added to Subtotal)</option>
                    <option value="inclusive">Inclusive (Included in Item Price)</option>
                  </select>
                  <p className="text-sm text-gray-500 mt-2">
                    {taxType === 'exclusive' 
                      ? 'Tax will be added on top of the menu prices.'
                      : 'Menu prices already include this tax amount.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Sidebar>
  )
}

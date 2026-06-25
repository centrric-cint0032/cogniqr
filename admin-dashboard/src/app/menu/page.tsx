'use client'

import { useState, useEffect } from 'react'
import { useProducts } from '@/hooks/useProducts'
import { Plus, Edit, Trash2, Star, TrendingUp, Loader2, Image as ImageIcon } from 'lucide-react'
import Sidebar from '@/components/Sidebar'
import Image from 'next/image'
import ImageUpload from '@/components/ImageUpload'
import { toast } from 'react-hot-toast'

export default function MenuPage() {
  const { products, loading, error, createProduct, updateProduct, deleteProduct } = useProducts()
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState<any>(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'mains',
    isRecommended: false,
    isBestSeller: false,
    isAvailable: true,
    image: ''
  })

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      if (params.get('add') === 'true') {
        setShowAddModal(true)
        window.history.replaceState({}, '', '/menu')
      }
    }
  }, [])

  const categories = [
    { value: 'mains', label: 'Main Courses' },
    { value: 'appetizers', label: 'Appetizers' },
    { value: 'salads', label: 'Salads' },
    { value: 'desserts', label: 'Desserts' },
    { value: 'beverages', label: 'Beverages' },
    { value: 'sides', label: 'Sides' }
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const productData: any = {
        ...formData,
        price: parseFloat(formData.price)
      }
      
      // Only include image if it's a new upload (starts with http://localhost:3001 or cogniqr.blob.core.windows.net)
      // Don't include external URLs like istockphoto.com
      if (productData.image && !productData.image.startsWith('http://localhost:3001') && !productData.image.startsWith('https://cogniqr.blob.core.windows.net')) {
        // If it's an external URL, don't include it in the update
        delete productData.image
      }
      
      if (editingProduct) {
        await updateProduct(editingProduct._id, productData)
        setEditingProduct(null)
        toast.success('Product updated successfully!')
      } else {
        await createProduct(productData)
        toast.success('Product created successfully!')
      }
      setFormData({
        name: '',
        description: '',
        price: '',
        category: 'mains',
        isRecommended: false,
        isBestSeller: false,
        isAvailable: true,
        image: ''
      })
      setShowAddModal(false)
    } catch (error) {
      console.error('Error saving product:', error)
      toast.error('Failed to save product')
    }
  }

  const handleEdit = (product: any) => {
    setEditingProduct(product)
    setFormData({
      name: product.name,
      description: product.description || '',
      price: product.price.toString(),
      category: product.category,
      isRecommended: product.isRecommended,
      isBestSeller: product.isBestSeller,
      isAvailable: product.isAvailable,
      image: '' // Don't pre-fill external URLs, let user upload new image
    })
    setShowAddModal(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this menu item?')) {
      try {
        await deleteProduct(id)
        toast.success('Product deleted')
      } catch (error) {
        console.error('Error deleting product:', error)
        toast.error('Failed to delete product')
      }
    }
  }

  const toggleRecommendation = async (product: any) => {
    try {
      await updateProduct(product._id, { isRecommended: !product.isRecommended })
      toast.success(product.isRecommended ? 'Removed from recommended' : 'Added to recommended')
    } catch (error) {
      console.error('Error updating recommendation:', error)
      toast.error('Failed to update recommendation')
    }
  }

  const toggleBestSeller = async (product: any) => {
    try {
      await updateProduct(product._id, { isBestSeller: !product.isBestSeller })
      toast.success(product.isBestSeller ? 'Removed from best sellers' : 'Added to best sellers')
    } catch (error) {
      console.error('Error updating best seller:', error)
      toast.error('Failed to update best seller')
    }
  }

  const toggleAvailability = async (product: any) => {
    try {
      await updateProduct(product._id, { isAvailable: !product.isAvailable })
      toast.success(product.isAvailable ? 'Marked as unavailable' : 'Marked as available')
    } catch (error) {
      console.error('Error updating availability:', error)
      toast.error('Failed to update availability')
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
            <h1 className="text-3xl font-bold text-navy-800">Menu Management</h1>
            <p className="text-gray-600 mt-2">Manage your restaurant menu items</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus className="h-5 w-5" />
            <span>Add Item</span>
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Menu Items Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <div key={product._id} className="card hover:shadow-lg transition-shadow duration-300">
              {/* Product Image */}
              <div className="relative mb-4">
                <div className="w-full h-48 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                  {product.image ? (
                    <Image
                      src={product.image}
                      alt={product.name}
                      width={200}
                      height={200}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="w-16 h-16 text-gray-400" />
                  )}
                </div>
                
                {/* Badges */}
                <div className="absolute top-2 left-2 flex space-x-1">
                  {product.isRecommended && (
                    <span className="bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center">
                      <Star className="w-3 h-3 mr-1" />
                      Recommended
                    </span>
                  )}
                  {product.isBestSeller && (
                    <span className="bg-green-500 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      Best Seller
                    </span>
                  )}
                </div>

                {/* Availability Badge */}
                <div className="absolute top-2 right-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    product.isAvailable
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {product.isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                </div>
              </div>

              {/* Product Info */}
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-navy-800 mb-1">{product.name}</h3>
                <p className="text-gray-600 text-sm mb-2 line-clamp-2">{product.description}</p>
                <p className="text-xl font-bold text-primary-600">${product.price.toFixed(2)}</p>
                <p className="text-sm text-gray-500 capitalize">{product.category}</p>
              </div>

              {/* Actions */}
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => toggleRecommendation(product)}
                    className={`flex items-center justify-center space-x-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      product.isRecommended
                        ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Star className="h-4 w-4" />
                    <span>Recommended</span>
                  </button>
                  <button
                    onClick={() => toggleBestSeller(product)}
                    className={`flex items-center justify-center space-x-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      product.isBestSeller
                        ? 'bg-green-100 text-green-800 hover:bg-green-200'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <TrendingUp className="h-4 w-4" />
                    <span>Best Seller</span>
                  </button>
                </div>

                <button
                  onClick={() => toggleAvailability(product)}
                  className={`w-full px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    product.isAvailable
                      ? 'bg-red-100 text-red-800 hover:bg-red-200'
                      : 'bg-green-100 text-green-800 hover:bg-green-200'
                  }`}
                >
                  {product.isAvailable ? 'Mark Unavailable' : 'Mark Available'}
                </button>

                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEdit(product)}
                    className="flex-1 flex items-center justify-center space-x-1 px-3 py-2 text-gray-600 hover:text-primary-600 transition-colors"
                  >
                    <Edit className="h-4 w-4" />
                    <span className="text-sm">Edit</span>
                  </button>
                  <button
                    onClick={() => handleDelete(product._id)}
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

        {products.length === 0 && (
          <div className="text-center py-12">
            <ImageIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No menu items found</h3>
            <p className="text-gray-500 mb-4">Get started by adding your first menu item.</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="btn-primary"
            >
              Add Menu Item
            </button>
          </div>
        )}

        {/* Add/Edit Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold text-navy-800 mb-6">
                {editingProduct ? 'Edit Menu Item' : 'Add Menu Item'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Item Name *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      required
                      className="input-field"
                      placeholder="e.g., Signature Burger"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Price *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.price}
                      onChange={(e) => setFormData({...formData, price: e.target.value})}
                      required
                      className="input-field"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    rows={3}
                    className="input-field"
                    placeholder="Describe the menu item..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category *
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({...formData, category: e.target.value})}
                      required
                      className="input-field"
                    >
                      {categories.map((category) => (
                        <option key={category.value} value={category.value}>
                          {category.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Product Image
                    </label>
                    <ImageUpload
                      value={formData.image}
                      onChange={(url) => setFormData({...formData, image: url})}
                      className="mb-2"
                    />
                    <input
                      type="url"
                      value={formData.image}
                      onChange={(e) => setFormData({...formData, image: e.target.value})}
                      className="input-field"
                      placeholder="Or enter image URL directly"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="isRecommended"
                      checked={formData.isRecommended}
                      onChange={(e) => setFormData({...formData, isRecommended: e.target.checked})}
                      className="mr-2"
                    />
                    <label htmlFor="isRecommended" className="text-sm text-gray-700">
                      Mark as Recommended
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="isBestSeller"
                      checked={formData.isBestSeller}
                      onChange={(e) => setFormData({...formData, isBestSeller: e.target.checked})}
                      className="mr-2"
                    />
                    <label htmlFor="isBestSeller" className="text-sm text-gray-700">
                      Mark as Best Seller
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="isAvailable"
                      checked={formData.isAvailable}
                      onChange={(e) => setFormData({...formData, isAvailable: e.target.checked})}
                      className="mr-2"
                    />
                    <label htmlFor="isAvailable" className="text-sm text-gray-700">
                      Item is available
                    </label>
                  </div>
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddModal(false)
                      setEditingProduct(null)
                      setFormData({
                        name: '',
                        description: '',
                        price: '',
                        category: 'mains',
                        isRecommended: false,
                        isBestSeller: false,
                        isAvailable: true,
                        image: ''
                      })
                    }}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary"
                  >
                    {editingProduct ? 'Update Item' : 'Add Item'}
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


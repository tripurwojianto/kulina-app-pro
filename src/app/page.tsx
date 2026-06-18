'use client'

import React, { useEffect, useState } from 'react'
import { useCartStore } from '@/store/cart'
import { Menu as MenuIcon, Search, Clipboard, Store, Info, Instagram, Facebook, Youtube, Music, MapPin, Phone, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { useNavigation } from '@/contexts/NavigationContext'
import { useAdminAuth } from '@/contexts/AdminAuthContext'
import { ImageCarousel } from "@/components/ImageCarousel"

interface Product {
  id: string
  name: string
  description: string | null
  price: number
  image: string
  category: string
  available: boolean
}

// Checkout View with smooth animation and sticky order summary
const CheckoutView = () => {
  const { setView } = useNavigation()
  const { adminSettings } = useAdminAuth()
  const { items, getTotalPrice } = useCartStore()
  const [isAnimating, setIsAnimating] = useState(false)
  const [mounted, setMounted] = useState(false)
  const formRef = React.useRef<HTMLFormElement>(null)

  // Trigger animation on mount
  useEffect(() => {
    setMounted(true)
    // Small delay to ensure smooth transition
    const timer = setTimeout(() => {
      setIsAnimating(true)
    }, 50)
    return () => clearTimeout(timer)
  }, [])

  const { adminSettings: checkoutAdminSettings } = useAdminAuth()
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    paymentMethod: ''
  })
  const [loading, setLoading] = useState(false)

  // Set default payment method based on available options
  useEffect(() => {
    if (!formData.paymentMethod) {
      if (checkoutAdminSettings?.enableCod) {
        setFormData(prev => ({ ...prev, paymentMethod: 'cod' }))
      } else if (checkoutAdminSettings?.bankName && checkoutAdminSettings?.accountNumber) {
        setFormData(prev => ({ ...prev, paymentMethod: 'transfer' }))
      } else if (checkoutAdminSettings?.qrisImageUrl) {
        setFormData(prev => ({ ...prev, paymentMethod: 'qris' }))
      }
    }
  }, [checkoutAdminSettings])

  const availablePaymentMethods = [
    ...(checkoutAdminSettings?.bankName && checkoutAdminSettings?.accountNumber ? [{ value: 'transfer', label: 'Bank Transfer' }] : []),
    ...(checkoutAdminSettings?.qrisImageUrl ? [{ value: 'qris', label: 'QRIS' }] : []),
    ...(checkoutAdminSettings?.enableCod ? [{ value: 'cod', label: 'Cash on Delivery' }] : [])
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: formData.name,
          customerPhone: formData.phone,
          customerAddress: formData.address,
          paymentMethod: formData.paymentMethod,
          items
        })
      })

      const data = await response.json()

      if (data.success) {
        window.location.href = data.whatsappUrl
      } else {
        alert(data.error)
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Failed to process order')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className={`max-w-md mx-auto transition-all duration-300 ease-out ${
        isAnimating
          ? 'opacity-100 translate-y-0'
          : 'opacity-0 translate-y-5'
      }`}
    >
      <Button
        variant="ghost"
        onClick={() => setView('products')}
        className="mb-4"
      >
        ← Back to Products
      </Button>

      <Card>
        <CardContent className="pt-6">
          <h2 className="text-xl font-bold mb-4">Checkout</h2>
          <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Name *</label>
              <input
                type="text"
                required
                className="w-full px-3 py-2 border rounded-md"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">WhatsApp Number *</label>
              <input
                type="tel"
                required
                placeholder="6288973641682"
                className="w-full px-3 py-2 border rounded-md"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Delivery Address *</label>
              <textarea
                required
                rows={3}
                className="w-full px-3 py-2 border rounded-md"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />
            </div>

            {availablePaymentMethods.length > 0 && (
              <div>
                <label className="block text-sm font-medium mb-2">Payment Method *</label>
                <select
                  required
                  className="w-full px-3 py-2 border rounded-md"
                  value={formData.paymentMethod}
                  onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                >
                  {availablePaymentMethods.map(method => (
                    <option key={method.value} value={method.value}>
                      {method.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Bank Transfer Info */}
            {formData.paymentMethod === 'transfer' && checkoutAdminSettings?.bankName && checkoutAdminSettings?.accountNumber && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-sm mb-3 text-blue-900">Bank Transfer Details</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-blue-700">Bank:</span>
                    <span className="font-medium text-blue-900">{checkoutAdminSettings.bankName}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-blue-700">Account Number:</span>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-blue-900">{checkoutAdminSettings.accountNumber}</span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(checkoutAdminSettings.accountNumber || '')
                          alert('Account number copied!')
                        }}
                        className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700"
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                  <div className="flex justify-between items-start">
                    <span className="text-blue-700">Account Holder:</span>
                    <span className="font-medium text-blue-900 text-right">{checkoutAdminSettings.accountHolderName || '-'}</span>
                  </div>
                </div>
              </div>
            )}

            {/* QRIS Info */}
            {formData.paymentMethod === 'qris' && checkoutAdminSettings?.qrisImageUrl && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                <h4 className="font-semibold text-sm mb-3 text-green-900">Scan QRIS</h4>
                <img
                  src={checkoutAdminSettings.qrisImageUrl}
                  alt="QRIS Payment"
                  className="mx-auto max-w-48 h-auto rounded-lg"
                />
                <p className="text-xs text-green-700 mt-2">
                  Scan the QR code to complete payment
                </p>
              </div>
            )}

            {/* COD Info */}
            {formData.paymentMethod === 'cod' && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h4 className="font-semibold text-sm mb-2 text-yellow-900">Cash on Delivery</h4>
                <p className="text-sm text-yellow-700">
                  Please prepare the exact amount: <span className="font-bold">Rp{getTotalPrice().toLocaleString()}</span>
                </p>
              </div>
            )}

            {availablePaymentMethods.length === 0 && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                <p className="text-sm text-red-700">
                  No payment methods available. Please contact the administrator.
                </p>
              </div>
            )}

            {/* Spacer for sticky footer */}
            <div className="h-24 md:hidden" />
          </form>
        </CardContent>
      </Card>

      {/* Sticky Order Summary - Mobile Only */}
      <div className="fixed bottom-16 left-0 right-0 bg-white border-t shadow-[0_-4px_20px_rgba(0,0,0,0.08)] rounded-t-2xl p-4 md:hidden z-40">
        <div className="max-w-md mx-auto">
          <div className="flex justify-between items-center mb-3">
            <span className="text-sm font-medium text-muted-foreground">Total</span>
            <span className="text-lg font-bold text-green-600">Rp{getTotalPrice().toLocaleString()}</span>
          </div>
          <Button
            type="button"
            onClick={() => {
              if (formRef.current) {
                formRef.current.requestSubmit()
              }
            }}
            disabled={loading || availablePaymentMethods.length === 0}
            className="w-full bg-green-600 hover:bg-green-700 h-12 text-base font-semibold"
          >
            {loading ? 'Processing...' : 'Order via WhatsApp'}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  const { view, setView } = useNavigation()
  const { logout: adminLogout, adminSettings } = useAdminAuth()
  const [products, setProducts] = useState<Product[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const { items, addToCart, updateQuantity, removeFromCart, getTotalPrice } = useCartStore()

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products')
      const data = await response.json()
      setProducts(data)
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  const categories = ['all', ...Array.from(new Set((products || []).map(p => p.category)))]

  const filteredProducts = selectedCategory === 'all'
    ? (products || []).filter(p => p.available)
    : (products || []).filter(p => p.category === selectedCategory && p.available)

  const handleAddToCart = (product: Product) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image
    })
  }

  const CheckoutForm = () => {
    const { adminSettings } = useAdminAuth()
    const [formData, setFormData] = useState({
      name: '',
      phone: '',
      address: '',
      paymentMethod: ''
    })
    const [loading, setLoading] = useState(false)

    // Set default payment method based on available options
    useEffect(() => {
      if (!formData.paymentMethod) {
        if (adminSettings?.enableCod) {
          setFormData(prev => ({ ...prev, paymentMethod: 'cod' }))
        } else if (adminSettings?.bankName && adminSettings?.accountNumber) {
          setFormData(prev => ({ ...prev, paymentMethod: 'transfer' }))
        } else if (adminSettings?.qrisImageUrl) {
          setFormData(prev => ({ ...prev, paymentMethod: 'qris' }))
        }
      }
    }, [adminSettings])

    const availablePaymentMethods = [
      ...(adminSettings?.bankName && adminSettings?.accountNumber ? [{ value: 'transfer', label: 'Bank Transfer' }] : []),
      ...(adminSettings?.qrisImageUrl ? [{ value: 'qris', label: 'QRIS' }] : []),
      ...(adminSettings?.enableCod ? [{ value: 'cod', label: 'Cash on Delivery' }] : [])
    ]

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault()
      setLoading(true)

      try {
        const response = await fetch('/api/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            customerName: formData.name,
            customerPhone: formData.phone,
            customerAddress: formData.address,
            paymentMethod: formData.paymentMethod,
            items
          })
        })

        const data = await response.json()

        if (data.success) {
          window.location.href = data.whatsappUrl
        } else {
          alert(data.error)
        }
      } catch (error) {
        console.error('Error:', error)
        alert('Failed to process order')
      } finally {
        setLoading(false)
      }
    }

    return (
      <form onSubmit={handleSubmit} className="space-y-4 pb-32">
        <div>
          <label className="block text-sm font-medium mb-2">Name *</label>
          <input
            type="text"
            required
            className="w-full px-3 py-2 border rounded-md"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">WhatsApp Number *</label>
          <input
            type="tel"
            required
            placeholder="628123456789"
            className="w-full px-3 py-2 border rounded-md"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Delivery Address *</label>
          <textarea
            required
            rows={3}
            className="w-full px-3 py-2 border rounded-md"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          />
        </div>

        {availablePaymentMethods.length > 0 && (
          <div>
            <label className="block text-sm font-medium mb-2">Payment Method *</label>
            <select
              required
              className="w-full px-3 py-2 border rounded-md"
              value={formData.paymentMethod}
              onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
            >
              {availablePaymentMethods.map(method => (
                <option key={method.value} value={method.value}>
                  {method.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Bank Transfer Info */}
        {formData.paymentMethod === 'transfer' && adminSettings?.bankName && adminSettings?.accountNumber && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-sm mb-3 text-blue-900">Bank Transfer Details</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-blue-700">Bank:</span>
                <span className="font-medium text-blue-900">{adminSettings.bankName}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-blue-700">Account Number:</span>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-blue-900">{adminSettings.accountNumber}</span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(adminSettings.accountNumber || '')
                      alert('Account number copied!')
                    }}
                    className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700"
                  >
                    Copy
                  </button>
                </div>
              </div>
              <div className="flex justify-between items-start">
                <span className="text-blue-700">Account Holder:</span>
                <span className="font-medium text-blue-900 text-right">{adminSettings.accountHolderName || '-'}</span>
              </div>
            </div>
          </div>
        )}

        {/* QRIS Info */}
        {formData.paymentMethod === 'qris' && adminSettings?.qrisImageUrl && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
            <h4 className="font-semibold text-sm mb-3 text-green-900">Scan QRIS</h4>
            <img
              src={adminSettings.qrisImageUrl}
              alt="QRIS Payment"
              className="mx-auto max-w-48 h-auto rounded-lg"
            />
            <p className="text-xs text-green-700 mt-2">
              Scan the QR code to complete payment
            </p>
          </div>
        )}

        {/* COD Info */}
        {formData.paymentMethod === 'cod' && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h4 className="font-semibold text-sm mb-2 text-yellow-900">Cash on Delivery</h4>
            <p className="text-sm text-yellow-700">
              Please prepare the exact amount: <span className="font-bold">Rp{getTotalPrice().toLocaleString()}</span>
            </p>
          </div>
        )}

        {availablePaymentMethods.length === 0 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
            <p className="text-sm text-red-700">
              No payment methods available. Please contact the administrator.
            </p>
          </div>
        )}
      </form>
    )
  }

  const AdminPanel = () => {
    const { logout: adminLogout, adminSettings, refreshAdminSettings } = useAdminAuth()
    const [activeTab, setActiveTab] = useState<'products' | 'profile' | 'security'>('products')
    
    // Product form state
    const [formData, setFormData] = useState({
      name: '',
      description: '',
      price: '',
      image: '',
      category: 'Main Course',
      available: true
    })
    const [loading, setLoading] = useState(false)

    // Profile form state
    const [profileData, setProfileData] = useState({
      storeName: adminSettings?.storeName || 'KulinaFood',
      email: adminSettings?.email || 'admin@kulina.biz.id',
      faviconUrl: adminSettings?.faviconUrl || '',
      whatsappNumber: adminSettings?.whatsappNumber || '6288973641682',
      tagline: adminSettings?.tagline || 'Delicious Food, Delivered Fast',
      primaryColor: adminSettings?.primaryColor || '#16a34a',
      fontColor: adminSettings?.fontColor || '#1f2937',
      backgroundColor: adminSettings?.backgroundColor || '#ffffff',
      accentColor: adminSettings?.accentColor || '#22c55e',
      logoUrl: adminSettings?.logoUrl || '',
      storeAddress: adminSettings?.storeAddress || '',
      googleMapsUrl: adminSettings?.googleMapsUrl || '',
      businessHours: adminSettings?.businessHours || '',
      instagramUrl: adminSettings?.instagramUrl || '',
      tiktokUrl: adminSettings?.tiktokUrl || '',
      facebookUrl: adminSettings?.facebookUrl || '',
      youtubeUrl: adminSettings?.youtubeUrl || '',
      bankName: adminSettings?.bankName || '',
      accountNumber: adminSettings?.accountNumber || '',
      accountHolderName: adminSettings?.accountHolderName || '',
      qrisImageUrl: adminSettings?.qrisImageUrl || '',
      enableCod: adminSettings?.enableCod || false
    })
    const [savingProfile, setSavingProfile] = useState(false)
    
    // Security form state
    const [passwordData, setPasswordData] = useState({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    })
    const [changingPassword, setChangingPassword] = useState(false)

    // Don't render until adminSettings is loaded
    if (!adminSettings) {
      return (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <p className="text-muted-foreground">Loading admin settings...</p>
          </div>
        </div>
      )
    }

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault()
      setLoading(true)

      try {
        const response = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...formData,
            price: parseFloat(formData.price)
          })
        })

        if (response.ok) {
          await fetchProducts()
          setFormData({
            name: '',
            description: '',
            price: '',
            image: '',
            category: 'Main Course',
            available: true
          })
          alert('Product added successfully!')
        } else {
          const data = await response.json()

          if (response.status === 403) {
            // Product limit reached
            alert(data.message || data.error)
          } else {
            alert(data.error || 'Failed to add product')
          }
        }
      } catch (error) {
        console.error('Error:', error)
        alert('Failed to add product')
      } finally {
        setLoading(false)
      }
    }

    const handleDelete = async (id: string) => {
      if (!confirm('Are you sure you want to delete this product?')) return

      try {
        const response = await fetch(`/api/products/${id}`, {
          method: 'DELETE'
        })

        if (response.ok) {
          await fetchProducts()
        }
      } catch (error) {
        console.error('Error:', error)
        alert('Failed to delete product')
      }
    }

    const handleProfileSubmit = async (e: React.FormEvent) => {
      e.preventDefault()
      setSavingProfile(true)

      try {
        const response = await fetch('/api/admin/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(profileData)
        })

        const data = await response.json()
        if (data.success) {
          await refreshAdminSettings()
          alert('Profile settings updated successfully!')
          
          // Update document title
          document.title = `${profileData.storeName} - Order Food Online`
          
          // Update favicon if provided
          if (profileData.faviconUrl) {
            const favicon = document.querySelector("link[rel*='icon']") as HTMLLinkElement
            if (favicon) {
              favicon.href = profileData.faviconUrl
            }
          }
        } else {
          alert(data.error || 'Failed to update profile')
        }
      } catch (error) {
        console.error('Error updating profile:', error)
        alert('Failed to update profile')
      } finally {
        setSavingProfile(false)
      }
    }

    const handlePasswordSubmit = async (e: React.FormEvent) => {
      e.preventDefault()
      
      if (passwordData.newPassword !== passwordData.confirmPassword) {
        alert('New passwords do not match')
        return
      }
      
      if (passwordData.newPassword.length < 6) {
        alert('New password must be at least 6 characters long')
        return
      }

      setChangingPassword(true)

      try {
        const response = await fetch('/api/admin/change-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            currentPassword: passwordData.currentPassword,
            newPassword: passwordData.newPassword
          })
        })

        const data = await response.json()
        if (data.success) {
          alert('Password changed successfully!')
          setPasswordData({
            currentPassword: '',
            newPassword: '',
            confirmPassword: ''
          })
        } else {
          alert(data.error || 'Failed to change password')
        }
      } catch (error) {
        console.error('Error changing password:', error)
        alert('Failed to change password')
      } finally {
        setChangingPassword(false)
      }
    }

    return (
      <div className="space-y-6">
        <div className="flex justify-end mb-4">
          <Button
            onClick={adminLogout}
            variant="destructive"
            className="w-full md:w-auto md:px-8"
          >
            Logout
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'products' | 'profile' | 'security')}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="products">Products</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
          </TabsList>

          {/* Products Tab */}
          <TabsContent value="products" className="space-y-6">
            {/* Product Limit Indicator */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold">Product Usage</h3>
                  <Badge variant={adminSettings.plan === 'profesional' ? 'default' : 'secondary'}>
                    {adminSettings.plan?.charAt(0).toUpperCase() + adminSettings.plan?.slice(1)} Plan
                  </Badge>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Products</span>
                    <span className="font-medium">
                      {products.length} / {adminSettings.plan === 'profesional' ? 'Unlimited' :
                         adminSettings.plan === 'mandiri' ? '50' : '20'}
                    </span>
                  </div>
                  {adminSettings.plan !== 'profesional' && (
                    <div className="w-full bg-secondary rounded-full h-2.5 overflow-hidden">
                      <div
                        className="bg-green-600 h-2.5 rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.min(
                            (products.length / (adminSettings.plan === 'mandiri' ? 50 : 20)) * 100,
                            100
                          )}%`
                        }}
                      />
                    </div>
                  )}
                  {adminSettings.plan !== 'profesional' && products.length >= (adminSettings.plan === 'mandiri' ? 50 : 20) && (
                    <p className="text-xs text-red-600 font-medium">
                      ⚠️ Product limit reached! Upgrade your plan to add more products.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h3 className="font-semibold mb-4">Add New Product</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Product Name *</label>
                    <input
                      type="text"
                      required
                      className="w-full px-3 py-2 border rounded-md"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Description</label>
                    <textarea
                      rows={2}
                      className="w-full px-3 py-2 border rounded-md"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Price (Rp) *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      className="w-full px-3 py-2 border rounded-md"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Image URL *</label>
                    <input
                      type="url"
                      required
                      className="w-full px-3 py-2 border rounded-md"
                      value={formData.image}
                      onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Category *</label>
                    <select
                      required
                      className="w-full px-3 py-2 border rounded-md"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    >
                      <option value="Main Course">Main Course</option>
                      <option value="Appetizer">Appetizer</option>
                      <option value="Beverage">Beverage</option>
                      <option value="Dessert">Dessert</option>
                      <option value="Snack">Snack</option>
                    </select>
                  </div>
                  <Button type="submit" disabled={loading} className="w-full">
                    {loading ? 'Adding...' : 'Add Product'}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h3 className="font-semibold mb-4">Manage Products</h3>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {(products || []).map((product) => (
                    <div key={product.id} className="flex items-center gap-3 p-3 border rounded-lg">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-12 h-12 object-cover rounded-md"
                      />
                      <div className="flex-1">
                        <h4 className="font-medium text-sm">{product.name}</h4>
                        <p className="text-xs text-muted-foreground">Rp{product.price.toLocaleString()}</p>
                      </div>
                      <Badge variant={product.available ? "default" : "secondary"}>
                        {product.available ? 'Available' : 'Unavailable'}
                      </Badge>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(product.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6">
            <Card>
              <CardContent className="pt-6">
                <h3 className="font-semibold mb-4">Profile Settings</h3>
                <form onSubmit={handleProfileSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Store Name *</label>
                    <input
                      type="text"
                      required
                      className="w-full px-3 py-2 border rounded-md"
                      value={profileData.storeName}
                      onChange={(e) => setProfileData({ ...profileData, storeName: e.target.value })}
                      placeholder="My Restaurant"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      This will appear in the browser tab and header
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Admin Email *</label>
                    <input
                      type="email"
                      required
                      className="w-full px-3 py-2 border rounded-md"
                      value={profileData.email}
                      onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                      placeholder="admin@example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Favicon URL</label>
                    <input
                      type="url"
                      className="w-full px-3 py-2 border rounded-md"
                      value={profileData.faviconUrl}
                      onChange={(e) => setProfileData({ ...profileData, faviconUrl: e.target.value })}
                      placeholder="https://example.com/favicon.ico"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Enter a URL to use as your website favicon (recommended: 32x32 or 16x16 PNG/ICO)
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">WhatsApp Number *</label>
                    <input
                      type="tel"
                      required
                      className="w-full px-3 py-2 border rounded-md"
                      value={profileData.whatsappNumber}
                      onChange={(e) => setProfileData({ ...profileData, whatsappNumber: e.target.value })}
                      placeholder="628123456789"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Enter your WhatsApp number to receive orders (format: 628123456789, no + or spaces)
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Tagline</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border rounded-md"
                      value={profileData.tagline}
                      onChange={(e) => setProfileData({ ...profileData, tagline: e.target.value })}
                      placeholder="Delicious Food, Delivered Fast"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      A short description of your business
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Primary Color</label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        className="w-12 h-10 border rounded cursor-pointer"
                        value={profileData.primaryColor}
                        onChange={(e) => setProfileData({ ...profileData, primaryColor: e.target.value })}
                      />
                      <input
                        type="text"
                        className="flex-1 px-3 py-2 border rounded-md"
                        value={profileData.primaryColor}
                        onChange={(e) => setProfileData({ ...profileData, primaryColor: e.target.value })}
                        placeholder="#16a34a"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Font Color</label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        className="w-12 h-10 border rounded cursor-pointer"
                        value={profileData.fontColor}
                        onChange={(e) => setProfileData({ ...profileData, fontColor: e.target.value })}
                      />
                      <input
                        type="text"
                        className="flex-1 px-3 py-2 border rounded-md"
                        value={profileData.fontColor}
                        onChange={(e) => setProfileData({ ...profileData, fontColor: e.target.value })}
                        placeholder="#1f2937"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Background Color</label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        className="w-12 h-10 border rounded cursor-pointer"
                        value={profileData.backgroundColor}
                        onChange={(e) => setProfileData({ ...profileData, backgroundColor: e.target.value })}
                      />
                      <input
                        type="text"
                        className="flex-1 px-3 py-2 border rounded-md"
                        value={profileData.backgroundColor}
                        onChange={(e) => setProfileData({ ...profileData, backgroundColor: e.target.value })}
                        placeholder="#ffffff"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Accent Color</label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        className="w-12 h-10 border rounded cursor-pointer"
                        value={profileData.accentColor}
                        onChange={(e) => setProfileData({ ...profileData, accentColor: e.target.value })}
                      />
                      <input
                        type="text"
                        className="flex-1 px-3 py-2 border rounded-md"
                        value={profileData.accentColor}
                        onChange={(e) => setProfileData({ ...profileData, accentColor: e.target.value })}
                        placeholder="#22c55e"
                      />
                    </div>
                  </div>

                  <div className="border-t pt-4 mt-4">
                    <h4 className="font-semibold mb-4 text-sm uppercase text-muted-foreground">Store Information</h4>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Logo URL</label>
                    <input
                      type="url"
                      className="w-full px-3 py-2 border rounded-md"
                      value={profileData.logoUrl}
                      onChange={(e) => setProfileData({ ...profileData, logoUrl: e.target.value })}
                      placeholder="https://example.com/logo.png"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Enter your store logo URL. Used in header branding and store page.
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Store Address</label>
                    <textarea
                      rows={2}
                      className="w-full px-3 py-2 border rounded-md"
                      value={profileData.storeAddress}
                      onChange={(e) => setProfileData({ ...profileData, storeAddress: e.target.value })}
                      placeholder="Jl. Example No. 123, Jakarta"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Your store address. Will appear in footer and store page.
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Google Maps URL</label>
                    <input
                      type="url"
                      className="w-full px-3 py-2 border rounded-md"
                      value={profileData.googleMapsUrl}
                      onChange={(e) => setProfileData({ ...profileData, googleMapsUrl: e.target.value })}
                      placeholder="https://maps.google.com/..."
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Link to your location on Google Maps.
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Business Hours</label>
                    <textarea
                      rows={2}
                      className="w-full px-3 py-2 border rounded-md"
                      value={profileData.businessHours}
                      onChange={(e) => setProfileData({ ...profileData, businessHours: e.target.value })}
                      placeholder="Monday - Friday : 09:00 - 21:00&#10;Saturday - Sunday : 10:00 - 22:00"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Enter your business hours. Will appear in footer.
                    </p>
                  </div>

                  <div className="border-t pt-4 mt-4">
                    <h4 className="font-semibold mb-4 text-sm uppercase text-muted-foreground">Social Media</h4>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Instagram URL</label>
                    <input
                      type="url"
                      className="w-full px-3 py-2 border rounded-md"
                      value={profileData.instagramUrl}
                      onChange={(e) => setProfileData({ ...profileData, instagramUrl: e.target.value })}
                      placeholder="https://instagram.com/yourstore"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Your Instagram profile URL.
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">TikTok URL</label>
                    <input
                      type="url"
                      className="w-full px-3 py-2 border rounded-md"
                      value={profileData.tiktokUrl}
                      onChange={(e) => setProfileData({ ...profileData, tiktokUrl: e.target.value })}
                      placeholder="https://tiktok.com/@yourstore"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Your TikTok profile URL.
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Facebook URL (Optional)</label>
                    <input
                      type="url"
                      className="w-full px-3 py-2 border rounded-md"
                      value={profileData.facebookUrl}
                      onChange={(e) => setProfileData({ ...profileData, facebookUrl: e.target.value })}
                      placeholder="https://facebook.com/yourstore"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">YouTube URL (Optional)</label>
                    <input
                      type="url"
                      className="w-full px-3 py-2 border rounded-md"
                      value={profileData.youtubeUrl}
                      onChange={(e) => setProfileData({ ...profileData, youtubeUrl: e.target.value })}
                      placeholder="https://youtube.com/@yourchannel"
                    />
                  </div>

                  <div className="border-t pt-4 mt-4">
                    <h4 className="font-semibold mb-4 text-sm uppercase text-muted-foreground">Payment Settings</h4>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Bank Name</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border rounded-md"
                      value={profileData.bankName}
                      onChange={(e) => setProfileData({ ...profileData, bankName: e.target.value })}
                      placeholder="BCA / BRI / Mandiri / BNI"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Enter your bank name for bank transfer payments.
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Account Number</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border rounded-md"
                      value={profileData.accountNumber}
                      onChange={(e) => setProfileData({ ...profileData, accountNumber: e.target.value })}
                      placeholder="1234567890"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Your bank account number for receiving payments.
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Account Holder Name</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border rounded-md"
                      value={profileData.accountHolderName}
                      onChange={(e) => setProfileData({ ...profileData, accountHolderName: e.target.value })}
                      placeholder="PT Kulina Food Indonesia"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      The name of the account holder.
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">QRIS Image URL</label>
                    <input
                      type="url"
                      className="w-full px-3 py-2 border rounded-md"
                      value={profileData.qrisImageUrl}
                      onChange={(e) => setProfileData({ ...profileData, qrisImageUrl: e.target.value })}
                      placeholder="https://example.com/qris.png"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Enter QRIS image URL. If empty, QRIS option will be hidden.
                    </p>
                  </div>

                  {profileData.qrisImageUrl && (
                    <div className="flex items-center gap-3 p-3 border rounded-lg bg-muted/50">
                      <img
                        src={profileData.qrisImageUrl}
                        alt="QRIS Preview"
                        className="h-20 w-20 object-contain"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none'
                        }}
                      />
                      <span className="text-sm text-muted-foreground">QRIS Preview</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div>
                      <label className="block text-sm font-medium mb-2">Enable COD</label>
                      <p className="text-xs text-muted-foreground">
                        Enable Cash On Delivery payment option
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setProfileData({ ...profileData, enableCod: !profileData.enableCod })}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        profileData.enableCod ? 'bg-green-600' : 'bg-gray-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          profileData.enableCod ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>

                  {profileData.faviconUrl && (
                    <div className="flex items-center gap-3 p-3 border rounded-lg bg-muted/50">
                      <img
                        src={profileData.faviconUrl}
                        alt="Favicon preview"
                        className="w-8 h-8 object-contain"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none'
                        }}
                      />
                      <span className="text-sm text-muted-foreground">Favicon Preview</span>
                    </div>
                  )}

                  {profileData.logoUrl && (
                    <div className="flex items-center gap-3 p-3 border rounded-lg bg-muted/50">
                      <img
                        src={profileData.logoUrl}
                        alt="Logo preview"
                        className="w-12 h-12 object-contain"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none'
                        }}
                      />
                      <span className="text-sm text-muted-foreground">Logo Preview</span>
                    </div>
                  )}
                  <Button type="submit" disabled={savingProfile} className="w-full">
                    {savingProfile ? 'Saving...' : 'Save Changes'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security" className="space-y-6">
            <Card>
              <CardContent className="pt-6">
                <h3 className="font-semibold mb-4">Change Password</h3>
                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Current Password *</label>
                    <input
                      type="password"
                      required
                      className="w-full px-3 py-2 border rounded-md"
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                      placeholder="Enter current password"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">New Password *</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      className="w-full px-3 py-2 border rounded-md"
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                      placeholder="Enter new password (min. 6 characters)"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Confirm New Password *</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      className="w-full px-3 py-2 border rounded-md"
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                      placeholder="Confirm new password"
                    />
                  </div>
                  <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
                    <p className="text-xs text-yellow-800">
                      <strong>Security Tip:</strong> Use a strong password with a mix of letters, numbers, and special characters.
                    </p>
                  </div>
                  <Button type="submit" disabled={changingPassword} className="w-full">
                    {changingPassword ? 'Changing...' : 'Change Password'}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h3 className="font-semibold mb-4">Current Admin Info</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">Email:</span>
                    <span className="font-medium">{adminSettings?.email || 'Not set'}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">Store Name:</span>
                    <span className="font-medium">{adminSettings?.storeName || 'Not set'}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">WhatsApp:</span>
                    <span className="font-medium">{adminSettings?.whatsappNumber || 'Not set'}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-muted-foreground">Favicon:</span>
                    <span className="font-medium">
                      {adminSettings?.faviconUrl ? (
                        <img
                          src={adminSettings.faviconUrl}
                          alt="Favicon"
                          className="w-6 h-6 object-contain inline"
                        />
                      ) : 'Not set'}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    )
}

  const SearchView = () => {
    const filteredProducts = (products || []).filter(p =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description?.toLowerCase().includes(searchQuery.toLowerCase())
    )

    return (
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search menu items..."
            className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            autoFocus
          />
        </div>

        {searchQuery && filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <Search className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No products found for "{searchQuery}"</p>
          </div>
        )}

        {filteredProducts.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {filteredProducts.filter(p => p.available).map((product) => {
              const cartItem = items.find(item => item.id === product.id)
              return (
                <Card key={product.id} className="overflow-hidden">
                  <div className="relative md:aspect-[4/3]">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-32 md:h-full object-cover"
                    />
                    <Badge className="absolute top-2 right-2 bg-green-600">
                      {product.category}
                    </Badge>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-sm line-clamp-1">{product.name}</h3>
                    <p className="text-green-600 font-bold mt-2">
                      Rp{product.price.toLocaleString()}
                    </p>
                  </CardContent>
                  <CardFooter className="p-4 pt-0">
                    {cartItem ? (
                      <div className="flex items-center gap-2 w-full">
                        <button
                          onClick={() => updateQuantity(product.id, cartItem.quantity - 1)}
                          className="flex-1 h-7 border rounded hover:bg-muted"
                        >
                          -
                        </button>
                        <span className="text-sm font-medium w-8 text-center">{cartItem.quantity}</span>
                        <button
                          onClick={() => updateQuantity(product.id, cartItem.quantity + 1)}
                          className="flex-1 h-7 border rounded hover:bg-muted"
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <Button
                        className="w-full bg-green-600 hover:bg-green-700"
                        size="sm"
                        onClick={() => handleAddToCart(product)}
                      >
                        Add to Cart
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    )
  }

  const OrdersView = () => {
    const mockOrders = [
      { id: 'ORD001', date: '2024-01-15', status: 'Delivered', total: 45000 },
      { id: 'ORD002', date: '2024-01-14', status: 'Delivered', total: 62000 },
      { id: 'ORD003', date: '2024-01-13', status: 'Cancelled', total: 28000 },
    ]

    return (
      <div className="space-y-4">
        <h2 className="text-xl font-bold">My Orders</h2>
        {mockOrders.length === 0 ? (
          <div className="text-center py-12">
            <Clipboard className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No orders yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {mockOrders.map((order) => (
              <Card key={order.id}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold">{order.id}</h3>
                      <p className="text-sm text-muted-foreground">{order.date}</p>
                    </div>
                    <Badge
                      variant={order.status === 'Delivered' ? 'default' : 'secondary'}
                    >
                      {order.status}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center mt-4">
                    <span className="text-sm font-medium">Total</span>
                    <span className="font-bold text-green-600">Rp{order.total.toLocaleString()}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    )
  }

  const StoreInfoView = () => {
    return (
      <div className="space-y-4">
        {adminSettings?.storeName && (
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4 mb-6">
                {adminSettings?.logoUrl ? (
                  <img
                    src={adminSettings.logoUrl}
                    alt={adminSettings.storeName || 'Store Logo'}
                    className="h-16 w-16 object-contain rounded-lg"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none'
                    }}
                  />
                ) : (
                  <div className="h-16 w-16 bg-green-600 rounded-full flex items-center justify-center">
                    <Store className="h-8 w-8 text-white" />
                  </div>
                )}
                <div>
                  <h2 className="text-xl font-bold">{adminSettings.storeName}</h2>
                  {adminSettings?.tagline && (
                    <p className="text-sm text-muted-foreground">
                      {adminSettings.tagline}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                {adminSettings?.tagline && (
                  <div>
                    <h3 className="font-semibold flex items-center gap-2">
                      <Info className="h-4 w-4" />
                      About Us
                    </h3>
                    <p className="text-sm text-muted-foreground mt-2">
                      {adminSettings.tagline}
                    </p>
                  </div>
                )}

                {adminSettings?.storeAddress && (
                  <div>
                    <h3 className="font-semibold mb-2">Address</h3>
                    <p className="text-sm text-muted-foreground flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      {adminSettings.storeAddress}
                    </p>
                    {adminSettings.googleMapsUrl && (
                      <a
                        href={adminSettings.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-2 text-sm text-green-600 hover:text-green-700 font-medium"
                      >
                        <MapPin className="h-4 w-4" />
                        View on Google Maps
                      </a>
                    )}
                  </div>
                )}

                {adminSettings?.businessHours && (
                  <div>
                    <h3 className="font-semibold mb-2">Business Hours</h3>
                    <div className="text-sm text-muted-foreground whitespace-pre-line">
                      {adminSettings.businessHours}
                    </div>
                  </div>
                )}

                {(adminSettings?.whatsappNumber || adminSettings?.email) && (
                  <div>
                    <h3 className="font-semibold mb-2">Contact Information</h3>
                    <div className="text-sm text-muted-foreground space-y-1">
                      {adminSettings?.whatsappNumber && (
                        <p className="flex items-center gap-2">
                          <Phone className="h-4 w-4" />
                          WhatsApp: {adminSettings.whatsappNumber}
                        </p>
                      )}
                      {adminSettings?.email && (
                        <p className="flex items-center gap-2">
                          <Mail className="h-4 w-4" />
                          Email: {adminSettings.email}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {(adminSettings?.instagramUrl || adminSettings?.tiktokUrl || adminSettings?.facebookUrl || adminSettings?.youtubeUrl) && (
                  <div>
                    <h3 className="font-semibold mb-3">Follow Us</h3>
                    <div className="flex gap-4">
                      {adminSettings?.instagramUrl && (
                        <a
                          href={adminSettings.instagramUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-pink-600 transition-colors"
                        >
                          <Instagram className="h-5 w-5" />
                          Instagram
                        </a>
                      )}
                      {adminSettings?.tiktokUrl && (
                        <a
                          href={adminSettings.tiktokUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-black dark:hover:text-white transition-colors"
                        >
                          <Music className="h-5 w-5" />
                          TikTok
                        </a>
                      )}
                      {adminSettings?.facebookUrl && (
                        <a
                          href={adminSettings.facebookUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-blue-600 transition-colors"
                        >
                          <Facebook className="h-5 w-5" />
                          Facebook
                        </a>
                      )}
                      {adminSettings?.youtubeUrl && (
                        <a
                          href={adminSettings.youtubeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-red-600 transition-colors"
                        >
                          <Youtube className="h-5 w-5" />
                          YouTube
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {adminSettings?.storeName && (adminSettings?.bankName || adminSettings?.qrisImageUrl || adminSettings?.enableCod) && (
          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold mb-3">Payment Methods</h3>
              <div className="flex flex-wrap gap-2">
                {adminSettings?.bankName && adminSettings?.accountNumber && (
                  <Badge variant="outline" className="text-sm">Bank Transfer</Badge>
                )}
                {adminSettings?.qrisImageUrl && (
                  <Badge variant="outline" className="text-sm">QRIS</Badge>
                )}
                {adminSettings?.enableCod && (
                  <Badge variant="outline" className="text-sm">Cash on Delivery</Badge>
                )}
              </div>

              {/* Bank Transfer Details */}
              {adminSettings?.bankName && adminSettings?.accountNumber && (
                <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm font-medium text-blue-900 mb-1">Bank Transfer</p>
                  <p className="text-xs text-blue-700">
                    {adminSettings.bankName} - {adminSettings.accountNumber}
                    {adminSettings.accountHolderName && ` (${adminSettings.accountHolderName})`}
                  </p>
                </div>
              )}

              {/* QRIS Note */}
              {adminSettings?.qrisImageUrl && (
                <p className="text-xs text-muted-foreground mt-2">
                  QRIS payment available at checkout
                </p>
              )}
            </CardContent>
          </Card>
        )}

        {!adminSettings?.storeName && (
          <Card>
            <CardContent className="p-6 text-center">
              <Store className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-sm text-muted-foreground">
                Store information not available. Please contact the administrator.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    )
  }

  return (
    <>
      {/* Mobile Header - Hanya muncul di mobile, ikut tergulir saat scroll */}
      <header className="md:hidden bg-background border-b">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center h-14 gap-2">
            {adminSettings?.logoUrl ? (
              <img
                src={adminSettings.logoUrl}
                alt={adminSettings.storeName || 'Logo'}
                className="h-7 w-7 object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none'
                }}
              />
            ) : null}
            <span className="text-lg font-bold text-green-600">
              {adminSettings?.storeName || 'KulinaFood'}
            </span>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="container mx-auto px-4 py-6 md:py-6">
        {view === 'products' && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            {/* Image Carousel */}
            <div className="mb-6">
              <ImageCarousel />
            </div>

            {/* Category Filter */}
            <div className="flex gap-2 overflow-x-auto pb-4 mb-4 -mx-4 px-4 sm:mx-0 sm:px-0">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                  className="whitespace-nowrap"
                >
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </Button>
              ))}
            </div>

            {/* Product Grid */}
            {loading ? (
              <div className="grid grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <Card key={i} className="animate-pulse">
                    <div className="h-32 bg-muted" />
                    <CardContent className="pt-4">
                      <div className="h-4 bg-muted rounded mb-2" />
                      <div className="h-3 bg-muted rounded w-1/2" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-12">
                <MenuIcon className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No products available</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {filteredProducts.map((product) => {
                  const cartItem = items.find(item => item.id === product.id)
                  return (
                    <Card key={product.id} className="overflow-hidden p-0">
                      <div className="relative md:aspect-[4/3] w-full rounded-t-xl overflow-hidden">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-32 md:h-full object-cover"
                        />
                        <Badge className="absolute top-2 right-2 bg-green-600">
                          {product.category}
                        </Badge>
                      </div>
                      <CardContent className="p-4">
                        <h3 className="font-semibold text-sm line-clamp-1">{product.name}</h3>
                        {product.description && (
                          <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                            {product.description}
                          </p>
                        )}
                        <p className="text-green-600 font-bold mt-2">
                          Rp{product.price.toLocaleString()}
                        </p>
                      </CardContent>
                      <CardFooter className="p-4 pt-0">
                        {cartItem ? (
                          <div className="flex items-center gap-2 w-full">
                            <button
                              onClick={() => updateQuantity(product.id, cartItem.quantity - 1)}
                              className="flex-1 h-7 border rounded hover:bg-muted"
                            >
                              -
                            </button>
                            <span className="text-sm font-medium w-8 text-center">{cartItem.quantity}</span>
                            <button
                              onClick={() => updateQuantity(product.id, cartItem.quantity + 1)}
                              className="flex-1 h-7 border rounded hover:bg-muted"
                            >
                              +
                            </button>
                          </div>
                        ) : (
                          <Button
                            className="w-full bg-green-600 hover:bg-green-700"
                            size="sm"
                            onClick={() => handleAddToCart(product)}
                          >
                            Add to Cart
                          </Button>
                        )}
                      </CardFooter>
                    </Card>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {view === 'search' && (
          <SearchView />
        )}

        {view === 'orders' && (
          <OrdersView />
        )}

        {view === 'storeInfo' && (
          <StoreInfoView />
        )}

        {view === 'checkout' && (
          <CheckoutView />
        )}

        {view === 'admin' && (
          <div className="max-w-2xl mx-auto">
            <Button
              variant="ghost"
              onClick={() => setView('products')}
              className="mb-4"
            >
              ← Back to Products
            </Button>
            <AdminPanel />
          </div>
        )}

        {/* Desktop Footer - Hanya muncul di desktop */}
        <footer className="hidden md:flex border-t mt-12 pt-8 pb-6 bg-muted/30">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-3 gap-8">
              {/* Brand & Copyright */}
              <div>
                <h3 className="text-lg font-bold text-green-600 mb-3">
                  {adminSettings?.storeName || 'KulinaFood'}
                </h3>
                {adminSettings?.tagline && (
                  <p className="text-sm text-muted-foreground mb-4">
                    {adminSettings.tagline}
                  </p>
                )}
                {adminSettings?.storeAddress && (
                  <p className="text-sm text-muted-foreground mb-4">
                    <MapPin className="inline-block w-4 h-4 mr-1" />
                    {adminSettings.storeAddress}
                  </p>
                )}
                <div className="flex gap-4 mt-4">
                  {adminSettings?.instagramUrl && (
                    <a
                      href={adminSettings.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-pink-600 transition-colors"
                    >
                      <Instagram className="w-5 h-5" />
                    </a>
                  )}
                  {adminSettings?.tiktokUrl && (
                    <a
                      href={adminSettings.tiktokUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-black dark:hover:text-white transition-colors"
                    >
                      <Music className="w-5 h-5" />
                    </a>
                  )}
                  {adminSettings?.facebookUrl && (
                    <a
                      href={adminSettings.facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-blue-600 transition-colors"
                    >
                      <Facebook className="w-5 h-5" />
                    </a>
                  )}
                  {adminSettings?.youtubeUrl && (
                    <a
                      href={adminSettings.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-red-600 transition-colors"
                    >
                      <Youtube className="w-5 h-5" />
                    </a>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-4">
                  © {new Date().getFullYear()} {adminSettings?.storeName || 'KulinaFood'}. All rights reserved.
                </p>
              </div>

              {/* Business Hours */}
              {adminSettings?.businessHours && (
                <div>
                  <h4 className="font-semibold mb-3">Business Hours</h4>
                  <div className="text-sm text-muted-foreground whitespace-pre-line">
                    {adminSettings.businessHours}
                  </div>
                  {adminSettings?.googleMapsUrl && (
                    <a
                      href={adminSettings.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-2 text-sm text-green-600 hover:text-green-700 font-medium"
                    >
                      <MapPin className="w-4 h-4" />
                      View on Google Maps
                    </a>
                  )}
                </div>
              )}

              {/* Contact Info */}
              {(adminSettings?.whatsappNumber || adminSettings?.email) && (
                <div>
                  <h4 className="font-semibold mb-3">Contact Us</h4>
                  <div className="text-sm text-muted-foreground space-y-2">
                    {adminSettings?.whatsappNumber && (
                      <p className="flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        WhatsApp: {adminSettings.whatsappNumber}
                      </p>
                    )}
                    {adminSettings?.email && (
                      <p className="flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        Email: {adminSettings.email}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </footer>
      </div>
    </>
  )
}

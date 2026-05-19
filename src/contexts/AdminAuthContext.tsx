'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface AdminAuthContextType {
  isAuthenticated: boolean
  login: (password: string) => Promise<boolean>
  logout: () => void
  showLoginModal: boolean
  setShowLoginModal: (show: boolean) => void
  adminSettings: {
    storeName?: string
    email?: string
    faviconUrl?: string
    whatsappNumber?: string
    tagline?: string
    primaryColor?: string
    fontColor?: string
    backgroundColor?: string
    accentColor?: string
    logoUrl?: string
    storeAddress?: string
    googleMapsUrl?: string
    businessHours?: string
    instagramUrl?: string
    tiktokUrl?: string
    facebookUrl?: string
    youtubeUrl?: string
    bankName?: string
    accountNumber?: string
    accountHolderName?: string
    qrisImageUrl?: string
    enableCod?: boolean
    plan?: string
  } | null
  refreshAdminSettings: () => Promise<void>
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined)

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [adminSettings, setAdminSettings] = useState<{
    storeName?: string
    email?: string
    faviconUrl?: string
    whatsappNumber?: string
    tagline?: string
    primaryColor?: string
    fontColor?: string
    backgroundColor?: string
    accentColor?: string
    logoUrl?: string
    storeAddress?: string
    googleMapsUrl?: string
    businessHours?: string
    instagramUrl?: string
    tiktokUrl?: string
    facebookUrl?: string
    youtubeUrl?: string
    bankName?: string
    accountNumber?: string
    accountHolderName?: string
    qrisImageUrl?: string
    enableCod?: boolean
    plan?: string
  } | null>(null)

  const fetchAdminSettings = async () => {
    try {
      const response = await fetch('/api/admin/settings')
      const data = await response.json()
      setAdminSettings(data)
    } catch (error) {
      console.error('Error fetching admin settings:', error)
    }
  }

  // Check localStorage and sync state
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    const savedAuth = localStorage.getItem('adminAuthenticated')
    const isAuth = savedAuth === 'true'

    // Use callback pattern to avoid setState in effect body
    setIsAuthenticated((prev) => {
      if (prev !== isAuth) {
        return isAuth
      }
      return prev
    })

    // Load admin settings if authenticated
    if (isAuth) {
      fetchAdminSettings()
    }
  }, [])

  const login = async (password: string): Promise<boolean> => {
    try {
      const response = await fetch('/api/verify-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      })

      const data = await response.json()

      if (data.success) {
        setIsAuthenticated(true)
        localStorage.setItem('adminAuthenticated', 'true')
        setShowLoginModal(false)
        await fetchAdminSettings()
        return true
      }
      return false
    } catch (error) {
      console.error('Login error:', error)
      return false
    }
  }

  const logout = () => {
    setIsAuthenticated(false)
    localStorage.removeItem('adminAuthenticated')
    setAdminSettings(null)
  }

  const refreshAdminSettings = async () => {
    await fetchAdminSettings()
  }

  return (
    <AdminAuthContext.Provider
      value={{
        isAuthenticated,
        login,
        logout,
        showLoginModal,
        setShowLoginModal,
        adminSettings,
        refreshAdminSettings
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  )
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext)
  if (context === undefined) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider')
  }
  return context
}

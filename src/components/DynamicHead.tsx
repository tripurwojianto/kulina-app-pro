'use client'

import { useEffect } from 'react'

interface DynamicHeadProps {
  storeName?: string
  faviconUrl?: string
}

export function DynamicHead({ storeName, faviconUrl }: DynamicHeadProps) {
  useEffect(() => {
    // Update document title
    if (storeName) {
      document.title = `${storeName} - Order Food Online`
    }

    // Update favicon
    if (faviconUrl) {
      const favicon = document.querySelector("link[rel*='icon']") as HTMLLinkElement
      if (favicon) {
        favicon.href = faviconUrl
      } else {
        const newFavicon = document.createElement('link')
        newFavicon.rel = 'icon'
        newFavicon.href = faviconUrl
        document.head.appendChild(newFavicon)
      }
    }
  }, [storeName, faviconUrl])

  return null
}

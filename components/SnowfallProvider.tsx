'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'

interface SnowfallContextType {
  enabled: boolean
  toggle: () => void
}

const SnowfallContext = createContext<SnowfallContextType | undefined>(undefined)

export function useSnowfall() {
  const context = useContext(SnowfallContext)
  if (!context) {
    throw new Error('useSnowfall must be used within a SnowfallProvider')
  }
  return context
}

export function SnowfallProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(true)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const stored = localStorage.getItem('snowfall-enabled')
    if (stored !== null) {
      setEnabled(stored === 'true')
    }
  }, [])

  const toggle = () => {
    const newValue = !enabled
    setEnabled(newValue)
    localStorage.setItem('snowfall-enabled', String(newValue))
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'snowfall-enabled',
      newValue: String(newValue),
    }))
  }

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'snowfall-enabled' && e.newValue !== null) {
        setEnabled(e.newValue === 'true')
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  if (!mounted) {
    return <>{children}</>
  }

  return (
    <SnowfallContext.Provider value={{ enabled, toggle }}>
      {children}
    </SnowfallContext.Provider>
  )
}
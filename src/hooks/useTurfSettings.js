// src/hooks/useTurfSettings.js
// Single source of truth for turf settings across the ENTIRE site
// Both admin pages (writing) and user pages (reading) use this

import { useState, useEffect } from 'react'

const DEFAULT_SETTINGS = {
  turfName: 'TurfZone Arena',
  address: 'No. 12, Ambattur Industrial Estate, Chennai – 600058',
  phone: '+91 98765 43210',
  email: 'hello@turfzone.in',
  whatsapp: '919876543210',
  openFrom: '06:00',
  openTo: '22:00'
}

export function useTurfSettings() {
  const [settings, setSettings] = useState(() => {
    try {
      const stored = localStorage.getItem('tz_admin_settings')
      if (stored) {
        const parsed = JSON.parse(stored)
        return {
          ...DEFAULT_SETTINGS,
          ...parsed,
          address: parsed.address || parsed.turfAddress || DEFAULT_SETTINGS.address,
          openFrom: parsed.openFrom || parsed.operatingHoursFrom || DEFAULT_SETTINGS.openFrom,
          openTo: parsed.openTo || parsed.operatingHoursTo || DEFAULT_SETTINGS.openTo
        }
      }
      return DEFAULT_SETTINGS
    } catch {
      return DEFAULT_SETTINGS
    }
  })

  useEffect(() => {
    // Listen for changes made in OTHER tabs/windows
    function handleStorageChange(e) {
      if (e.key === 'tz_admin_settings') {
        try {
          const updated = e.newValue ? JSON.parse(e.newValue) : DEFAULT_SETTINGS
          setSettings({
            ...DEFAULT_SETTINGS,
            ...updated,
            address: updated.address || updated.turfAddress || DEFAULT_SETTINGS.address,
            openFrom: updated.openFrom || updated.operatingHoursFrom || DEFAULT_SETTINGS.openFrom,
            openTo: updated.openTo || updated.operatingHoursTo || DEFAULT_SETTINGS.openTo
          })
        } catch {}
      }
    }
    window.addEventListener('storage', handleStorageChange)

    // ALSO listen for a custom event fired within the SAME tab
    function handleCustomUpdate(e) {
      const updated = e.detail || DEFAULT_SETTINGS
      setSettings({
        ...DEFAULT_SETTINGS,
        ...updated,
        address: updated.address || updated.turfAddress || DEFAULT_SETTINGS.address,
        openFrom: updated.openFrom || updated.operatingHoursFrom || DEFAULT_SETTINGS.openFrom,
        openTo: updated.openTo || updated.operatingHoursTo || DEFAULT_SETTINGS.openTo
      })
    }
    window.addEventListener('turfSettingsUpdated', handleCustomUpdate)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('turfSettingsUpdated', handleCustomUpdate)
    }
  }, [])

  return settings
}

// Call this from the Admin Settings page whenever settings are saved
export function saveTurfSettings(newSettings) {
  const mapped = {
    ...newSettings,
    address: newSettings.address || newSettings.turfAddress,
    turfAddress: newSettings.turfAddress || newSettings.address,
    openFrom: newSettings.openFrom || newSettings.operatingHoursFrom,
    operatingHoursFrom: newSettings.operatingHoursFrom || newSettings.openFrom,
    openTo: newSettings.openTo || newSettings.operatingHoursTo,
    operatingHoursTo: newSettings.operatingHoursTo || newSettings.openTo
  }
  const merged = { ...DEFAULT_SETTINGS, ...mapped }
  localStorage.setItem('tz_admin_settings', JSON.stringify(merged))

  // Fire a custom event so components in the SAME tab update instantly
  window.dispatchEvent(new CustomEvent('turfSettingsUpdated', { detail: merged }))

  return merged
}

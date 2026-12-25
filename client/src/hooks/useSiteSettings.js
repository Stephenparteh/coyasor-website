import { useEffect, useState } from 'react'
import { loadSettings, mergePayments, mergeSite, mergeStats } from '../lib/siteSettings'

// Starts from the built-in defaults, then switches to the edited values once they arrive.
function useSettings() {
  const [settings, setSettings] = useState({})
  useEffect(() => {
    let live = true
    loadSettings().then((s) => live && setSettings(s))
    return () => { live = false }
  }, [])
  return settings
}

export const useSite = () => mergeSite(useSettings())
export const usePaymentInstructions = () => mergePayments(useSettings())
export const useStats = () => mergeStats(useSettings())

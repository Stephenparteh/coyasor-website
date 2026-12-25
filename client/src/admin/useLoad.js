import { useCallback, useEffect, useState } from 'react'
import { api } from '../lib/api'

// Loads a GET url. Returns { data, error, loading, reload }.
export default function useLoad(url) {
  const [state, setState] = useState({ url: null, data: null, error: null })
  const [tick, setTick] = useState(0)
  useEffect(() => {
    let live = true
    api
      .get(url)
      .then((data) => live && setState({ url, data, error: null }))
      .catch((error) => live && setState({ url, data: null, error }))
    return () => { live = false }
  }, [url, tick])
  const reload = useCallback(() => setTick((n) => n + 1), [])
  return { data: state.data, error: state.error, loading: state.url !== url && !state.error, reload }
}

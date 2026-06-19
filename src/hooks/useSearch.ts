import { useState, useEffect, useRef } from 'react'
import type { Item } from '../types'
import { searchItems } from '../services/mockApi'

export interface UseSearchReturn {
  query: string
  setQuery: (q: string) => void
  results: Item[]
  isLoading: boolean
  error: string | null
}

export function useSearch(): UseSearchReturn {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Item[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Tracks the latest request so stale responses from earlier requests are discarded.
  // Using a ref means incrementing it doesn't trigger re-renders.
  const requestIdRef = useRef(0)

  useEffect(() => {
    // Clear any previous error when the query changes
    setError(null)

    // Debounce: schedule the search 300 ms after the user stops typing.
    const timerId = setTimeout(async () => {
      // Capture this request's ID at the moment we fire it.
      const currentRequestId = ++requestIdRef.current

      setIsLoading(true)

      try {
        const data = await searchItems(query)

        // Stale-response guard: only commit results if this is still the
        // latest request. If the user kept typing, currentRequestId will be
        // less than requestIdRef.current and we silently drop the response.
        if (currentRequestId === requestIdRef.current) {
          setResults(data)
          setIsLoading(false)
        }
      } catch (err) {
        if (currentRequestId === requestIdRef.current) {
          setError(err instanceof Error ? err.message : 'Something went wrong')
          setIsLoading(false)
        }
      }
    }, 300)

    // Cleanup: cancel the pending timer whenever the query changes or
    // the component unmounts. This is the standard React pattern and
    // prevents both timer leaks and state updates after unmount.
    return () => clearTimeout(timerId)
  }, [query]) // Only re-run when query changes — isLoading is NOT a dependency

  return { query, setQuery, results, isLoading, error }
}
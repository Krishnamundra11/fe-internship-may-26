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

/**
 * Extended version of useSearch that:
 *  - Reads the initial query from ?q= in the URL on mount
 *  - Syncs every query change back to the URL (replaceState, no history entries)
 *
 * Drop-in replacement for useSearch.
 */
export function useSearchWithUrl(): UseSearchReturn {
  // Initialise from the URL if a ?q= param is present
  const initialQuery = new URLSearchParams(window.location.search).get('q') ?? ''

  const [query, setQueryState] = useState(initialQuery)
  const [results, setResults] = useState<Item[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const requestIdRef = useRef(0)

  // Wrap setQuery so it also syncs the URL
  const setQuery = (q: string) => {
    setQueryState(q)
    const url = new URL(window.location.href)
    if (q) {
      url.searchParams.set('q', q)
    } else {
      url.searchParams.delete('q')
    }
    window.history.replaceState(null, '', url.toString())
  }

  useEffect(() => {
    setError(null)

    const timerId = setTimeout(async () => {
      const currentRequestId = ++requestIdRef.current
      setIsLoading(true)

      try {
        const data = await searchItems(query)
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

    return () => clearTimeout(timerId)
  }, [query])

  return { query, setQuery, results, isLoading, error }
}
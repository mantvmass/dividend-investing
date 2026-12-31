import { useCallback, useEffect, useState } from 'react'
import type { Holding } from './types'
import { sampleHoldings } from './sample'
import { readHoldings, writeHoldings } from './storage'

/** Portfolio state, persisted to this browser only. */
export function useHoldings() {
  const [holdings, setHoldings] = useState<Holding[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setHoldings(readHoldings())
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (loaded) writeHoldings(holdings)
  }, [holdings, loaded])

  const upsert = useCallback((holding: Holding) => {
    setHoldings((current) => {
      const index = current.findIndex((item) => item.id === holding.id)
      if (index === -1) return [...current, holding]
      const next = [...current]
      next[index] = holding
      return next
    })
  }, [])

  const remove = useCallback((id: string) => {
    setHoldings((current) => current.filter((item) => item.id !== id))
  }, [])

  const loadSample = useCallback(() => setHoldings(sampleHoldings), [])
  const clear = useCallback(() => setHoldings([]), [])

  const replace = useCallback((next: Holding[]) => setHoldings(next), [])

  return { holdings, loaded, upsert, remove, loadSample, clear, replace }
}

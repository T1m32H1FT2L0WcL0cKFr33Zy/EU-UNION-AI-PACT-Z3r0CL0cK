import { useState, useEffect, useCallback } from 'react'

export function useAPI<T>(url: string, refreshMs = 0) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch_ = useCallback(() => {
    fetch(url)
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
      .catch(e => { setError(String(e)); setLoading(false) })
  }, [url])

  useEffect(() => {
    fetch_()
    if (refreshMs > 0) {
      const id = setInterval(fetch_, refreshMs)
      return () => clearInterval(id)
    }
  }, [fetch_, refreshMs])

  return { data, loading, error, refetch: fetch_ }
}

export async function postJob(body: object) {
  const res = await fetch('/api/jobs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return res.json()
}

export async function deleteJob(id: string) {
  await fetch(`/api/jobs/${id}`, { method: 'DELETE' })
}

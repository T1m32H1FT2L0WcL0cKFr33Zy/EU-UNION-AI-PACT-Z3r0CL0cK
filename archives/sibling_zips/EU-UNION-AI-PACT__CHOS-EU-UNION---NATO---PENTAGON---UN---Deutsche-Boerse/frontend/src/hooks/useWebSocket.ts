import { useEffect, useRef, useCallback } from 'react'
import type { WsMessage } from '../types'

type Handler = (msg: WsMessage) => void

export function useWebSocket(onMessage: Handler) {
  const wsRef = useRef<WebSocket | null>(null)
  const handlerRef = useRef(onMessage)
  handlerRef.current = onMessage

  const connect = useCallback(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const url = `${protocol}//${window.location.hostname}:3001`
    const ws = new WebSocket(url)
    wsRef.current = ws

    ws.onopen = () => console.log('[WS] Connected to HCOS backend')
    ws.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data) as WsMessage
        handlerRef.current(msg)
      } catch {}
    }
    ws.onclose = () => {
      console.log('[WS] Disconnected — reconnecting in 3s...')
      setTimeout(connect, 3000)
    }
    ws.onerror = () => ws.close()
  }, [])

  useEffect(() => {
    connect()
    return () => {
      wsRef.current?.close()
    }
  }, [connect])

  return wsRef
}

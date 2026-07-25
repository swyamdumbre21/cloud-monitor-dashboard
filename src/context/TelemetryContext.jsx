import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  createInitialState,
  stepServers,
  stepHistory,
  generateAlerts,
  generateLogs,
  generateLiveLogEntry,
  ACTIVITY_TEMPLATES,
} from '../data/mockData'

const TICK_MS = 3000
const TelemetryContext = createContext(null)

export function TelemetryProvider({ children }) {
  const init = useRef(createInitialState())
  const [servers, setServers] = useState(init.current.servers)
  const [history, setHistory] = useState(init.current.history)
  const [logs, setLogs] = useState(() => generateLogs(60))
  const [loading, setLoading] = useState(true)
  const [activity, setActivity] = useState(() =>
    ACTIVITY_TEMPLATES.slice(0, 5).map((a, i) => ({
      ...a,
      id: i,
      time: Date.now() - i * 1000 * 60 * 7,
    }))
  )

  useEffect(() => {
    // Simulates the initial telemetry fetch so the UI has a real loading
    // state to show skeletons for, rather than always rendering instantly.
    const t = setTimeout(() => setLoading(false), 900)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    function tick() {
      // Skip work while the tab isn't visible — no point burning CPU/battery
      // animating charts nobody is looking at. Data picks back up seamlessly
      // next tick once the tab is visible again.
      if (document.visibilityState === 'hidden') return

      setServers((prev) => stepServers(prev))
      setHistory((prev) => stepHistory(prev))
      if (Math.random() > 0.55) {
        const template = ACTIVITY_TEMPLATES[Math.floor(Math.random() * ACTIVITY_TEMPLATES.length)]
        setActivity((prev) => [{ ...template, id: Date.now(), time: Date.now() }, ...prev].slice(0, 12))
      }
      if (Math.random() > 0.35) {
        setLogs((prev) => [generateLiveLogEntry(), ...prev].slice(0, 200))
      }
    }

    const interval = setInterval(tick, TICK_MS)
    return () => clearInterval(interval)
  }, [])

  // Recomputed only when servers actually change, instead of on every render
  // of the provider (which previously happened on every logs/activity tick
  // too, even when server state hadn't changed).
  const alerts = useMemo(() => generateAlerts(servers), [servers])

  // Stable context value reference — without this, every consumer
  // (Sidebar, Topbar, every page) re-rendered on every tick regardless of
  // which piece of state actually changed, since `value={{...}}` created a
  // brand new object every render.
  const value = useMemo(
    () => ({ servers, history, activity, alerts, logs, loading }),
    [servers, history, activity, alerts, logs, loading]
  )

  return <TelemetryContext.Provider value={value}>{children}</TelemetryContext.Provider>
}

export function useTelemetry() {
  const ctx = useContext(TelemetryContext)
  if (!ctx) throw new Error('useTelemetry must be used within TelemetryProvider')
  return ctx
}

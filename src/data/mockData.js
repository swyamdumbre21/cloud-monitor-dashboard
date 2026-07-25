// Simulated telemetry engine — generates realistic, smoothly-varying
// server metrics so the dashboard feels alive without a real backend.

const LOCATIONS = ['Mumbai', 'Singapore', 'Frankfurt', 'N. Virginia', 'São Paulo', 'Tokyo']
const NAME_PREFIXES = ['api', 'web', 'db', 'cache', 'worker', 'edge', 'auth', 'media']

function seededServers(count = 12) {
  const servers = []
  for (let i = 0; i < count; i++) {
    const prefix = NAME_PREFIXES[i % NAME_PREFIXES.length]
    const loc = LOCATIONS[i % LOCATIONS.length]
    servers.push({
      id: `srv-${1000 + i}`,
      name: `${prefix}-${loc.slice(0, 3).toLowerCase()}-${String(i + 1).padStart(2, '0')}`,
      location: loc,
      ip: `10.${(i * 7) % 255}.${(i * 13) % 255}.${(i * 3 + 4) % 255}`,
      cpu: 20 + Math.random() * 40,
      ram: 30 + Math.random() * 40,
      storage: 25 + Math.random() * 55,
      latency: 8 + Math.random() * 60,
      status: Math.random() > 0.88 ? 'warning' : Math.random() > 0.97 ? 'offline' : 'online',
      lastChecked: Date.now(),
    })
  }
  return servers
}

// Random walk clamp — keeps values wandering realistically instead of jumping.
function drift(value, min, max, jitter = 3) {
  const next = value + (Math.random() - 0.5) * jitter
  return Math.min(max, Math.max(min, next))
}

export function stepServers(servers) {
  return servers.map((s) => {
    if (s.status === 'offline') {
      // ~15% chance per tick to come back online. Previously this branch
      // always returned early and the recovery check further down was
      // unreachable dead code, so offline servers stayed offline forever.
      const recovered = Math.random() > 0.85
      if (!recovered) {
        return { ...s, cpu: 0, latency: 0, lastChecked: Date.now() }
      }
      s = { ...s, status: 'online', cpu: 15, latency: 40 }
    }

    const cpu = drift(s.cpu, 8, 97, 6)
    const ram = drift(s.ram, 15, 95, 3)
    const storage = drift(s.storage, s.storage, Math.min(99, s.storage + 0.3), 0.6)
    const latency = drift(s.latency, 4, 220, 12)
    let status = 'online'
    if (cpu > 90 || ram > 92 || latency > 180) status = 'warning'
    if (Math.random() > 0.996) status = 'offline'
    return { ...s, cpu, ram, storage, latency, status, lastChecked: Date.now() }
  })
}

export function createInitialState() {
  const servers = seededServers(12)
  const now = Date.now()
  const history = Array.from({ length: 24 }, (_, i) => {
    const t = now - (23 - i) * 3000
    return {
      time: t,
      label: new Date(t).toLocaleTimeString('en-IN', { hour12: false, minute: '2-digit', second: '2-digit' }),
      cpu: 30 + Math.random() * 30,
      ram: 40 + Math.random() * 25,
      network: 100 + Math.random() * 300,
      requests: 400 + Math.random() * 600,
    }
  })
  return { servers, history }
}

export function stepHistory(history) {
  const last = history[history.length - 1]
  const now = Date.now()
  const next = {
    time: now,
    label: new Date(now).toLocaleTimeString('en-IN', { hour12: false, minute: '2-digit', second: '2-digit' }),
    cpu: drift(last.cpu, 15, 95, 8),
    ram: drift(last.ram, 20, 90, 5),
    network: drift(last.network, 60, 480, 40),
    requests: drift(last.requests, 200, 1400, 150),
  }
  return [...history.slice(1), next]
}

export const DISK_BREAKDOWN = [
  { name: 'Application', value: 34, color: '#2DD9C4' },
  { name: 'Database', value: 26, color: '#8D7FFF' },
  { name: 'Logs', value: 14, color: '#4E8FFF' },
  { name: 'Backups', value: 18, color: '#F5A623' },
  { name: 'Free', value: 8, color: '#232C42' },
]

export const MONTHLY_PERFORMANCE = [
  { month: 'Feb', score: 94 }, { month: 'Mar', score: 91 }, { month: 'Apr', score: 96 },
  { month: 'May', score: 89 }, { month: 'Jun', score: 97 }, { month: 'Jul', score: 95 },
]

// Deterministic hash → [0, 1). Used instead of Math.random() for alert
// metadata that must stay stable across ticks (see generateAlerts below).
function seededFraction(seed) {
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  }
  return (hash % 10000) / 10000
}

export function generateAlerts(servers) {
  const alerts = []

  servers.forEach((s) => {
    // Each alert's id is derived from the server + condition, not a
    // sequential counter, so the same underlying issue keeps the same id
    // across ticks. Previously ids were reassigned sequentially every call,
    // which meant dismissing or marking "server X CPU alert" as read could
    // silently apply to a completely different alert a few seconds later
    // once the set of active alerts changed shape.
    let condition = null
    if (s.status === 'offline') {
      condition = { key: 'offline', severity: 'critical', title: 'Server offline', detail: `${s.name} stopped responding to health checks`, windowMinutes: 40 }
    } else if (s.cpu > 90) {
      condition = { key: 'cpu', severity: 'critical', title: 'CPU usage above 90%', detail: `${s.name} sustained high CPU load for 5+ minutes`, windowMinutes: 90 }
    } else if (s.ram > 88) {
      condition = { key: 'ram', severity: 'warning', title: 'High memory usage', detail: `${s.name} memory usage climbing steadily`, windowMinutes: 120 }
    } else if (s.storage > 85) {
      condition = { key: 'storage', severity: 'warning', title: 'Disk almost full', detail: `${s.name} storage at ${s.storage.toFixed(0)}% capacity`, windowMinutes: 200 }
    } else if (s.latency > 150) {
      condition = { key: 'latency', severity: 'warning', title: 'Elevated network latency', detail: `${s.name} responding slower than baseline`, windowMinutes: 30 }
    }

    if (condition) {
      const id = `${s.id}-${condition.key}`
      const seed = seededFraction(id)
      alerts.push({
        id,
        severity: condition.severity,
        title: condition.title,
        detail: condition.detail,
        server: s.name,
        time: Date.now() - seed * 60 * 1000 * condition.windowMinutes,
        read: condition.severity === 'warning' && seed > 0.6,
      })
    }
  })

  // A couple of evergreen informational alerts so the panel never feels empty
  alerts.push({ id: 'info-backup', severity: 'info', title: 'Backup completed', detail: 'Nightly snapshot finished across all regions', server: 'db-mum-03', time: Date.now() - 1000 * 60 * 60 * 3, read: true })
  alerts.push({ id: 'info-db-pool', severity: 'info', title: 'Database connection pool healthy', detail: 'Connection count within expected range', server: 'db-sin-05', time: Date.now() - 1000 * 60 * 60 * 6, read: true })

  return alerts.sort((a, b) => b.time - a.time)
}

export const ACTIVITY_TEMPLATES = [
  { type: 'login', text: 'Admin user logged in from 103.21.244.8' },
  { type: 'restart', text: 'web-mum-01 restarted after deploy' },
  { type: 'backup', text: 'Backup completed for db-sin-05' },
  { type: 'alert', text: 'New alert raised: elevated latency on edge-tok-06' },
  { type: 'spike', text: 'CPU spike detected on worker-fra-04' },
  { type: 'db', text: 'Database connection pool re-established' },
]

const LOG_TEMPLATES = [
  { level: 'info', service: 'api-gateway', message: 'Request completed in {ms}ms — GET /v1/servers' },
  { level: 'info', service: 'auth-service', message: 'Session refreshed for user {id}' },
  { level: 'success', service: 'billing', message: 'Invoice #{id} generated successfully' },
  { level: 'success', service: 'db-primary', message: 'Nightly backup completed without errors' },
  { level: 'warning', service: 'worker-queue', message: 'Queue depth exceeded 500 jobs, scaling worker pool' },
  { level: 'warning', service: 'edge-cache', message: 'Cache hit ratio dropped below 80% for region ap-south-1' },
  { level: 'error', service: 'db-primary', message: 'Connection pool exhausted, retrying in 3s' },
  { level: 'error', service: 'notifications', message: 'Failed to deliver webhook after 3 attempts' },
  { level: 'info', service: 'api-gateway', message: 'Rate limit window reset for client {id}' },
  { level: 'error', service: 'auth-service', message: 'Token validation failed — signature mismatch' },
]

// Simpler templates (no {ms}/{id} placeholders) reused for the live log
// stream tick in TelemetryContext — single source of truth instead of a
// second near-identical array living in the context file.
export const LOG_STREAM_TEMPLATES = [
  { level: 'info', service: 'api-gateway', message: 'Request completed — GET /v1/metrics' },
  { level: 'success', service: 'db-primary', message: 'Health check passed across all replicas' },
  { level: 'warning', service: 'worker-queue', message: 'Job retried after transient failure' },
  { level: 'error', service: 'notifications', message: 'Webhook delivery failed, queued for retry' },
]

function fillTemplate(message) {
  return message
    .replace('{ms}', Math.round(20 + Math.random() * 300))
    .replace('{id}', Math.round(1000 + Math.random() * 8999))
}

export function generateLogs(count = 60) {
  const logs = []
  let t = Date.now()
  for (let i = 0; i < count; i++) {
    const template = LOG_TEMPLATES[Math.floor(Math.random() * LOG_TEMPLATES.length)]
    t -= Math.random() * 45000
    logs.push({
      id: `log-${i}`,
      time: t,
      level: template.level,
      service: template.service,
      message: fillTemplate(template.message),
    })
  }
  return logs.sort((a, b) => b.time - a.time)
}

/** Generates a single live log entry for the streaming tick. */
export function generateLiveLogEntry() {
  const template = LOG_STREAM_TEMPLATES[Math.floor(Math.random() * LOG_STREAM_TEMPLATES.length)]
  return { id: `log-${Date.now()}`, time: Date.now(), ...template }
}


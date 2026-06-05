const UTM_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'fbclid',
  '_fbp',
  '_fbc',
  'ttclid',
  '_ttp',
  'ScCid',
] as const

const STORAGE_KEY = 'assel_utm'

function readCookies(): Record<string, string> {
  if (typeof document === 'undefined') return {}
  const result: Record<string, string> = {}
  document.cookie.split(';').forEach((cookie) => {
    const idx = cookie.indexOf('=')
    if (idx === -1) return
    const name = cookie.slice(0, idx).trim()
    const value = cookie.slice(idx + 1).trim()
    if (['_fbp', '_fbc', '_ttp'].includes(name) && value) {
      result[name] = decodeURIComponent(value)
    }
  })
  return result
}

export function captureUtms(): void {
  if (typeof window === 'undefined') return

  const existing = localStorage.getItem(STORAGE_KEY)
  if (existing) return

  const params = new URLSearchParams(window.location.search)
  const utms: Record<string, string> = {}

  UTM_KEYS.forEach((key) => {
    const value = params.get(key)
    if (value) utms[key] = value
  })

  const cookies = readCookies()
  Object.assign(utms, cookies)

  if (Object.keys(utms).length > 0) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(utms))
  }
}

export function getUtms(): Record<string, string> {
  if (typeof window === 'undefined') return {}
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? (JSON.parse(stored) as Record<string, string>) : {}
  } catch {
    return {}
  }
}

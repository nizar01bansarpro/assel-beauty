import { v4 as uuidv4 } from 'uuid'

export type PixelEventName =
  | 'PageView'
  | 'ViewContent'
  | 'AddToCart'
  | 'InitiateCheckout'
  | 'Purchase'
  | 'UpsellAccepted'

export interface TrackingEventData {
  content_ids?: string[]
  content_name?: string
  content_type?: string
  currency?: string
  value?: number
  num_items?: number
  order_id?: string
  [key: string]: unknown
}

interface QueuedEvent {
  name: PixelEventName
  eventId: string
  data: TrackingEventData
}

type PixelKey = 'meta' | 'tiktok' | 'snap'

const loadedPixels = new Set<PixelKey>()
const eventQueue: QueuedEvent[] = []

const DEBUG =
  typeof process !== 'undefined' &&
  process.env.NEXT_PUBLIC_TRACKING_DEBUG === 'true'

function log(...args: unknown[]): void {
  if (DEBUG) console.log('[tracking]', ...args)
}

function fireOnMeta(event: QueuedEvent): void {
  const w = window as Window & { fbq?: Function }
  if (typeof w.fbq === 'function') {
    w.fbq('track', event.name, event.data, { eventID: event.eventId })
    log('meta', event.name, event.eventId)
  }
}

function fireOnTiktok(event: QueuedEvent): void {
  const w = window as Window & { ttq?: { track: Function } }
  if (w.ttq && typeof w.ttq.track === 'function') {
    w.ttq.track(event.name, event.data, { event_id: event.eventId })
    log('tiktok', event.name, event.eventId)
  }
}

function fireOnSnap(event: QueuedEvent): void {
  const w = window as Window & { snaptr?: Function }
  if (typeof w.snaptr === 'function') {
    w.snaptr('track', event.name, {
      ...event.data,
      client_dedup_id: event.eventId,
    })
    log('snap', event.name, event.eventId)
  }
}

function dispatchEvent(event: QueuedEvent): void {
  if (loadedPixels.has('meta')) fireOnMeta(event)
  if (loadedPixels.has('tiktok')) fireOnTiktok(event)
  if (loadedPixels.has('snap')) fireOnSnap(event)
}

function flushQueueForPixel(pixel: PixelKey): void {
  eventQueue.forEach((event) => {
    if (pixel === 'meta') fireOnMeta(event)
    if (pixel === 'tiktok') fireOnTiktok(event)
    if (pixel === 'snap') fireOnSnap(event)
  })
}

export function onPixelLoaded(pixel: PixelKey): void {
  if (loadedPixels.has(pixel)) return
  loadedPixels.add(pixel)
  flushQueueForPixel(pixel)
}

export function track(
  name: PixelEventName,
  data: TrackingEventData = {},
  eventId?: string
): string {
  const eid = eventId ?? uuidv4()
  const event: QueuedEvent = { name, eventId: eid, data }

  if (loadedPixels.size > 0) {
    dispatchEvent(event)
  } else {
    eventQueue.push(event)
    log('queued', name, eid)
  }

  return eid
}

const PURCHASE_SESSION_PREFIX = 'assel_purchase_'

export function trackPurchaseOnce(
  orderId: string,
  data: TrackingEventData & { eventId?: string }
): void {
  if (typeof window === 'undefined') return

  const key = PURCHASE_SESSION_PREFIX + orderId
  if (sessionStorage.getItem(key)) {
    log('purchase dedup skip', orderId)
    return
  }

  sessionStorage.setItem(key, '1')
  const { eventId, ...rest } = data
  track('Purchase', { ...rest, order_id: orderId, currency: 'MAD' }, eventId)
}

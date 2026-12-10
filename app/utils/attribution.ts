export interface OrderAttribution {
  utmSource: string | null
  utmMedium: string | null
  utmCampaign: string | null
  utmContent: string | null
  utmTerm: string | null
  fbclid: string | null
  gclid: string | null
  ttclid: string | null
  referrer: string | null
  landingPage: string | null
  capturedAt: number
}

const STORAGE_KEY = 'oa-attribution-v1'
const MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000

function clean(value: string | null, max = 300): string | null {
  const trimmed = (value ?? '').trim()
  return trimmed ? trimmed.slice(0, max) : null
}

function read(): OrderAttribution | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<OrderAttribution>
    if (!parsed || typeof parsed.capturedAt !== 'number') return null
    return {
      utmSource: clean(parsed.utmSource ?? null),
      utmMedium: clean(parsed.utmMedium ?? null),
      utmCampaign: clean(parsed.utmCampaign ?? null),
      utmContent: clean(parsed.utmContent ?? null),
      utmTerm: clean(parsed.utmTerm ?? null),
      fbclid: clean(parsed.fbclid ?? null),
      gclid: clean(parsed.gclid ?? null),
      ttclid: clean(parsed.ttclid ?? null),
      referrer: clean(parsed.referrer ?? null, 500),
      landingPage: clean(parsed.landingPage ?? null, 500),
      capturedAt: parsed.capturedAt,
    }
  } catch {
    return null
  }
}

/**
 * First-touch attribution. Captured once per browser, refreshed after 90 days.
 * Never blocks the page if localStorage is unavailable.
 */
export function captureAttribution(): void {
  if (typeof window === 'undefined') return
  if (window.location.pathname.startsWith('/admin')) return

  const existing = read()
  if (existing && Date.now() - existing.capturedAt < MAX_AGE_MS) return

  const params = new URLSearchParams(window.location.search)
  const externalReferrer = document.referrer && !document.referrer.startsWith(window.location.origin)
    ? document.referrer
    : null

  const attribution: OrderAttribution = {
    utmSource: clean(params.get('utm_source')),
    utmMedium: clean(params.get('utm_medium')),
    utmCampaign: clean(params.get('utm_campaign')),
    utmContent: clean(params.get('utm_content')),
    utmTerm: clean(params.get('utm_term')),
    fbclid: clean(params.get('fbclid')),
    gclid: clean(params.get('gclid')),
    ttclid: clean(params.get('ttclid')),
    referrer: clean(externalReferrer, 500),
    landingPage: clean(`${window.location.pathname}${window.location.search}`, 500),
    capturedAt: Date.now(),
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(attribution))
  } catch {
    /* private mode / quota — attribution is best effort */
  }
}

export function getStoredAttribution(): OrderAttribution | null {
  const stored = read()
  if (!stored) return null
  if (Date.now() - stored.capturedAt >= MAX_AGE_MS) return null
  return stored
}

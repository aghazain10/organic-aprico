import { hearAboutUsLabel } from './locations'

export interface OrderSourceInput {
  orderSource?: string | null
  utmSource?: string | null
  utmMedium?: string | null
  utmCampaign?: string | null
  utmContent?: string | null
  utmTerm?: string | null
  fbclid?: string | null
  gclid?: string | null
  ttclid?: string | null
  referrer?: string | null
  landingPage?: string | null
  hearAboutUs?: string | null
}

export interface OrderSourceSummary {
  channel: string
  label: string
  campaign: string | null
  medium: string | null
  content: string | null
  term: string | null
  referrerHost: string | null
  landingPage: string | null
  hearAboutUs: string | null
  clickId: string | null
  isPaid: boolean
  hasAttribution: boolean
}

function clean(value: string | null | undefined): string | null {
  const trimmed = (value ?? '').trim()
  return trimmed || null
}

function titleCase(value: string): string {
  return value
    .replace(/[_-]+/g, ' ')
    .replace(/\b[a-z]/g, (letter) => letter.toUpperCase())
}

function channelFor(source: string | null): string | null {
  if (!source) return null
  const key = source.toLowerCase().replace(/\s+/g, '_')
  if (['facebook', 'fb', 'meta', 'facebook_ads', 'fb_ads'].includes(key)) return 'Meta'
  if (['instagram', 'ig', 'instagram_ads'].includes(key)) return 'Instagram'
  if (['google', 'google_ads', 'googleads', 'adwords'].includes(key)) return 'Google'
  if (['tiktok', 'tik_tok', 'tt'].includes(key)) return 'TikTok'
  if (['youtube', 'yt'].includes(key)) return 'YouTube'
  if (['snapchat', 'snap'].includes(key)) return 'Snapchat'
  if (['whatsapp', 'wa'].includes(key)) return 'WhatsApp'
  if (['email', 'newsletter', 'mail'].includes(key)) return 'Email'
  return titleCase(source)
}

function referrerHostFor(referrer: string | null): string | null {
  if (!referrer) return null
  try {
    return new URL(referrer).hostname.replace(/^www\./, '')
  } catch {
    return null
  }
}

/**
 * Human-readable attribution for an order. Uses UTM first, then click IDs,
 * then the external referrer, then the order source. Never returns an empty
 * label: an order with no tracking data is simply "Direct".
 */
export function orderSourceSummary(order: OrderSourceInput): OrderSourceSummary {
  const utmSource = clean(order.utmSource)
  const utmMedium = clean(order.utmMedium)
  const utmCampaign = clean(order.utmCampaign)
  const utmContent = clean(order.utmContent)
  const utmTerm = clean(order.utmTerm)
  const referrer = clean(order.referrer)
  const landingPage = clean(order.landingPage)
  const referrerHost = referrerHostFor(referrer)
  const clickId = clean(order.fbclid)
    ? 'Meta'
    : clean(order.gclid)
      ? 'Google'
      : clean(order.ttclid)
        ? 'TikTok'
        : null

  const fallbackSource = order.orderSource && order.orderSource !== 'website'
    ? channelFor(order.orderSource) ?? titleCase(order.orderSource)
    : 'Direct'
  const channel = channelFor(utmSource)
    ?? clickId
    ?? (referrerHost ? 'Referral' : null)
    ?? fallbackSource

  const medium = utmMedium ? titleCase(utmMedium) : null
  const campaign = utmCampaign
  const hearAboutUs = order.hearAboutUs ? hearAboutUsLabel(order.hearAboutUs) : null
  const label = campaign
    ? `${channel} · ${campaign}`
    : (channel === 'Direct' && hearAboutUs ? `Direct · ${hearAboutUs}` : channel)
  const isPaid = Boolean(
    clickId
    || (utmMedium && /(cpc|ppc|paid|display|ads)/i.test(utmMedium)),
  )

  return {
    channel,
    label,
    campaign,
    medium,
    content: utmContent,
    term: utmTerm,
    referrerHost,
    landingPage,
    hearAboutUs,
    clickId,
    isPaid,
    hasAttribution: Boolean(
      utmSource || utmMedium || utmCampaign || utmContent || utmTerm
      || referrer || clickId,
    ),
  }
}

export function orderSourceLabel(order: OrderSourceInput): string {
  return orderSourceSummary(order).label
}

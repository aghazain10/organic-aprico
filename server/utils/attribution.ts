import { isHearAboutUs, type HearAboutUs } from '#shared/utils/locations'

export interface AttributionInput {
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
}

export interface SanitizedAttribution {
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
}

function clean(value: string | null | undefined, max = 300): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed ? trimmed.slice(0, max) : null
}

export function sanitizeAttribution(input: AttributionInput | null | undefined): SanitizedAttribution {
  return {
    utmSource: clean(input?.utmSource),
    utmMedium: clean(input?.utmMedium),
    utmCampaign: clean(input?.utmCampaign),
    utmContent: clean(input?.utmContent),
    utmTerm: clean(input?.utmTerm),
    fbclid: clean(input?.fbclid),
    gclid: clean(input?.gclid),
    ttclid: clean(input?.ttclid),
    referrer: clean(input?.referrer, 500),
    landingPage: clean(input?.landingPage, 500),
  }
}

export function sanitizeHearAboutUs(value: string | null | undefined): HearAboutUs | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return isHearAboutUs(trimmed) ? trimmed : null
}

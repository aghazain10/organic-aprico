const DIAL_CODES: Record<string, string> = {
  PK: '92', AE: '971', SA: '966', QA: '974', OM: '968', KW: '965', BH: '973',
  GB: '44', US: '1', CA: '1', AU: '61', DE: '49', NO: '47', SE: '46',
  DK: '45', NL: '31', FR: '33', IT: '39', ES: '34', IE: '353', TR: '90',
  MY: '60', SG: '65', CN: '86', JP: '81', KR: '82', NZ: '64', ZA: '27',
}

/**
 * Pragmatic phone normalisation for customer matching and WhatsApp links.
 * Pakistan numbers (03xx…, 3xx…, 92…, +92…) become +92xxxxxxxxxx. Other
 * countries use a small dial-code table when the number is written with a
 * leading zero; no libphonenumber dependency.
 */
export function normalizePhone(raw: string, countryCode: string | null = 'PK'): string {
  let value = String(raw ?? '').trim()
  if (!value) return ''

  // `00` international prefix → `+`.
  value = value.replace(/^00/, '+')
  const hadPlus = value.startsWith('+')

  let digits = value.replace(/\D/g, '')
  if (!digits) return ''

  if (countryCode === 'PK') {
    if (digits.startsWith('0') && digits.length === 11) {
      digits = `92${digits.slice(1)}`
    } else if (digits.length === 10 && digits.startsWith('3')) {
      digits = `92${digits}`
    } else if (digits.startsWith('92') && digits.length === 12) {
      // Already in country format.
    }
  } else if (!hadPlus && digits.startsWith('0')) {
    const dial = countryCode ? DIAL_CODES[countryCode] : null
    digits = dial ? `${dial}${digits.replace(/^0+/, '')}` : digits.replace(/^0+/, '')
  }

  return `+${digits}`
}

/** Digits only, suitable for a wa.me link. */
export function phoneDigits(phone: string): string {
  return String(phone ?? '').replace(/\D/g, '')
}

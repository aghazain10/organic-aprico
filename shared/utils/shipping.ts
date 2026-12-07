export const PAKISTAN_SHIPPING_FEE = 250
/** Flat delivery fee for same-day orders inside Lahore. */
export const LAHORE_SAME_DAY_FEE = 250

export function isPakistan(country: string): boolean {
  const c = country.trim().toLowerCase()
  return c === 'pakistan' || c === 'pk'
}

/** True when the free-text city field names Lahore. */
export function isLahoreCity(city: string): boolean {
  return city.trim().toLowerCase().includes('lahore')
}

export function shippingFor(country: string, city = ''): number {
  if (!isPakistan(country)) return 0
  return isLahoreCity(city) ? LAHORE_SAME_DAY_FEE : PAKISTAN_SHIPPING_FEE
}

export function deliveryEstimateFor(country: string, city = ''): string {
  if (!isPakistan(country)) return '10 to 14 days'
  return isLahoreCity(city) ? 'Same-day in Lahore' : '3 to 5 working days'
}

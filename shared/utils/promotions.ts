import { PRODUCTS } from './catalog'

/**
 * The live free-gift promotion. Keep every rule in this one object so the
 * storefront, cart, checkout, order API and emails all agree.
 *
 * 1 free bottle per order — a 50 g jar can be on the order, but the gift is
 * capped at one. Retail jars only (the wholesale 1 kg / 5 kg variants are not
 * eligible). Change `enabled` to false or the end date to pause the offer.
 */
export const FREE_DROPS_PROMO = {
  id: 'free-drops-30ml-with-50g-resin',
  buyProduct: 'resin',
  buySize: '50g',
  giftProduct: 'drops',
  giftSize: '30ml',
  maxGiftsPerOrder: 1,
  startsAt: '2026-12-09T00:00:00+05:00',
  endsAt: '2027-01-31T23:59:59+05:00',
  enabled: true,
  giftValue: 2000,
  label: 'Free 30 ml Shilajit Drops',
  shortLabel: 'Free 30 ml drops',
  endsLabel: '31 January 2027',
  terms: 'One free 30 ml bottle per order. Retail 50 g jars only. While stocks last. Ends 31 January 2027.',
} as const

export type PromoCartLine = {
  product: string
  size: string
  qty: number
}

/** True while the offer is enabled and inside its start/end window. */
export function isPromoActive(now: Date = new Date()): boolean {
  if (!FREE_DROPS_PROMO.enabled) return false
  const time = now.getTime()
  return time >= Date.parse(FREE_DROPS_PROMO.startsAt) && time <= Date.parse(FREE_DROPS_PROMO.endsAt)
}

/**
 * Number of free 30 ml bottles earned by the paid cart lines. Only one bottle
 * is granted per order, even when several 50 g jars are added.
 */
export function promoGiftQty(lines: PromoCartLine[], now: Date = new Date()): number {
  if (!isPromoActive(now)) return 0
  const hasEligibleJar = lines.some(
    (line) =>
      line.product === FREE_DROPS_PROMO.buyProduct &&
      line.size === FREE_DROPS_PROMO.buySize &&
      line.qty > 0,
  )
  return hasEligibleJar ? FREE_DROPS_PROMO.maxGiftsPerOrder : 0
}

/** Current catalogue price of the gift bottle (used for the "value" copy). */
export function promoGiftValue(): number {
  const product = PRODUCTS.find((p) => p.key === FREE_DROPS_PROMO.giftProduct)
  return product?.sizes.find((s) => s.id === FREE_DROPS_PROMO.giftSize)?.price ?? FREE_DROPS_PROMO.giftValue
}

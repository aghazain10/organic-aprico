/**
 * Profit maths shared by the admin API and the dashboard. All amounts are
 * integer PKR. Costs are optional so an order can exist before its delivery
 * charge (or its product cost) is known — in that case profit is `null`, never
 * a misleading zero.
 */
export interface OrderMoneyInput {
  total: number
  subtotal: number
  shippingCharged: number
  cogsTotal?: number | null
  deliveryExtra?: number | null
}

export interface OrderMoneyResult {
  /** Full Postex charge: what the customer paid for shipping plus the deficit. */
  courierCost: number | null
  /** Product margin before the delivery result. */
  productMargin: number | null
  /** Shipping result: positive means the Rs 250 covered Postex, negative means a loss. */
  shippingMargin: number | null
  profit: number | null
  marginPct: number | null
}

export function courierCostFor(
  shippingCharged: number,
  deliveryExtra: number | null | undefined,
): number | null {
  if (deliveryExtra === null || deliveryExtra === undefined) return null
  return shippingCharged + deliveryExtra
}

export function orderMoney(input: OrderMoneyInput): OrderMoneyResult {
  const cogs = input.cogsTotal
  const courierCost = courierCostFor(input.shippingCharged, input.deliveryExtra)

  const productMargin = cogs === null || cogs === undefined
    ? null
    : input.subtotal - cogs

  const shippingMargin = courierCost === null
    ? null
    : input.shippingCharged - courierCost

  const profit = cogs === null || cogs === undefined || courierCost === null
    ? null
    : input.total - cogs - courierCost

  const marginPct = profit === null || input.total <= 0
    ? null
    : Math.round((profit / input.total) * 1000) / 10

  return { courierCost, productMargin, shippingMargin, profit, marginPct }
}

/** Formats a percentage for the admin UI, e.g. 48.2%. */
export function formatMargin(pct: number | null): string {
  if (pct === null) return '—'
  return `${pct.toFixed(1)}%`
}

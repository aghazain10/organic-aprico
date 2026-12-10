export const ORDER_STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

/**
 * `processing` was used by the previous dashboard. Rows may still exist in the
 * database until the one-off status backfill is applied, so every read path
 * treats it as `confirmed` instead of showing an unknown status.
 */
export function normalizeOrderStatus(value: string): OrderStatus {
  if (value === 'processing') return 'confirmed'
  return isOrderStatus(value) ? value : 'pending'
}

export function isOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value)
}

export const ORDER_CANCEL_REASONS = [
  { value: 'customer_cancelled', label: 'Customer cancelled' },
  { value: 'unreachable', label: 'Customer unreachable' },
  { value: 'fake_order', label: 'Fake / duplicate order' },
  { value: 'out_of_stock', label: 'Out of stock' },
  { value: 'address_issue', label: 'Address issue' },
  { value: 'returned_to_sender', label: 'Returned to sender (RTO)' },
  { value: 'other', label: 'Other' },
] as const

export type OrderCancelReason = (typeof ORDER_CANCEL_REASONS)[number]['value']

export function isOrderCancelReason(value: string): value is OrderCancelReason {
  return ORDER_CANCEL_REASONS.some((reason) => reason.value === value)
}

export interface OrderItem {
  product: string
  size: string
  qty: number
  price: number
  /** Internal all-in cost snapshot. Never exposed to the storefront. */
  cost?: number
  /** True when `cost` came from the 20% placeholder rather than an exact cost. */
  costEstimated?: boolean
  /** True for a promotional free gift line (price is always 0). */
  gift?: boolean
}

export interface OrderEvent {
  id: number
  orderId: number
  type: string
  message: string
  meta?: unknown
  actor?: string | null
  createdAt: string
}

export interface AdminOrder {
  /** Numeric order number (auto-increment, starting at 10001). */
  id: number
  name: string
  email: string
  phone: string
  address?: string
  city: string
  country: string
  postalCode?: string | null
  paymentMethod: string
  status: string
  notes?: string | null
  items: OrderItem[] | unknown
  total: number

  phoneNormalized?: string | null
  cityNormalized?: string | null
  province?: string | null
  countryCode?: string | null

  orderSource?: string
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
  isRepeatCustomer?: boolean
  customerId?: number | null

  subtotal: number
  shippingCharged: number
  cogsTotal?: number | null
  deliveryExtra?: number | null
  courierCost?: number | null
  profit?: number | null
  costEstimated: boolean

  courier?: string | null
  trackingNumber?: string | null
  trackingUrl?: string | null
  confirmedAt?: string | null
  confirmedVia?: string | null
  dispatchedAt?: string | null
  deliveredAt?: string | null
  cancelledAt?: string | null
  cancelReason?: string | null
  trackingEmailSentAt?: string | null
  trackingEmailCount: number
  internalNotes?: string | null

  events?: OrderEvent[]

  createdAt: string
  updatedAt?: string
}

export const ADMIN_SESSION_COOKIE = 'oa_admin'

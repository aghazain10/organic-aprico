import type { Order } from '@prisma/client'
import type { AdminOrder, OrderItem } from '#shared/utils/order'
import { normalizeOrderStatus } from '#shared/utils/order'
import { orderMoney } from '#shared/utils/profit'

export function orderItems(order: Pick<Order, 'items'>): OrderItem[] {
  return Array.isArray(order.items) ? (order.items as unknown as OrderItem[]) : []
}

/**
 * Normalises old rows created before `subtotal` / `shippingCharged` existed.
 * The values are only used for display and calculation; they are not written
 * back to the database here.
 */
export function effectiveOrderMoney(order: Order) {
  const items = orderItems(order)
  const itemSubtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0)
  const subtotal = order.subtotal || itemSubtotal
  const shippingCharged = order.shippingCharged || Math.max(0, order.total - subtotal)

  const money = orderMoney({
    total: order.total,
    subtotal,
    shippingCharged,
    cogsTotal: order.cogsTotal,
    deliveryExtra: order.deliveryExtra,
  })

  // Cancelled orders store their realised result (0 before dispatch, courier
  // loss after dispatch), so never recompute a positive projected profit.
  const profit = order.status === 'cancelled' ? order.profit : money.profit

  return {
    items,
    subtotal,
    shippingCharged,
    courierCost: money.courierCost,
    productMargin: money.productMargin,
    shippingMargin: money.shippingMargin,
    profit,
    marginPct: profit === null || order.total <= 0
      ? null
      : Math.round((profit / order.total) * 1000) / 10,
  }
}

type OrderWithEvents = Order & { events?: AdminOrder['events'] }

export function toAdminOrder(order: OrderWithEvents): AdminOrder {
  const money = effectiveOrderMoney(order)
  return {
    ...order,
    status: normalizeOrderStatus(order.status),
    subtotal: money.subtotal,
    shippingCharged: money.shippingCharged,
    courierCost: money.courierCost,
    profit: money.profit,
    items: money.items,
  } as unknown as AdminOrder
}

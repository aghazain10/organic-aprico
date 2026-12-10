import { prisma } from '../../../../utils/prisma'
import {
  ORDER_CANCEL_REASONS,
  isOrderCancelReason,
  normalizeOrderStatus,
} from '#shared/utils/order'
import { logOrderEvent } from '../../../../utils/events'
import { effectiveOrderMoney, toAdminOrder } from '../../../../utils/orders'

export default defineEventHandler(async (event) => {
  requireAdmin(event)

  const id = parseOrderId(getRouterParam(event, 'id'))
  const body = await readBody<{ reason?: string }>(event)

  if (!body?.reason || !isOrderCancelReason(body.reason)) {
    throw createError({ statusCode: 400, statusMessage: 'Choose a cancellation reason.' })
  }

  const order = await prisma.order.findUnique({ where: { id } })
  if (!order) {
    throw createError({ statusCode: 404, statusMessage: 'Order not found' })
  }

  const status = normalizeOrderStatus(order.status)
  if (status === 'delivered') {
    throw createError({ statusCode: 409, statusMessage: 'A delivered order cannot be cancelled.' })
  }
  if (status === 'cancelled') {
    return toAdminOrder(order)
  }

  // Before dispatch there is no money lost. After dispatch the parcel may come
  // back, so the courier charge is the realised loss (product assumed restocked).
  const money = effectiveOrderMoney(order)
  const dispatched = Boolean(order.dispatchedAt) || status === 'shipped'
  const profit = dispatched
    ? (money.courierCost === null ? null : -money.courierCost)
    : 0

  const updated = await prisma.order.update({
    where: { id },
    data: {
      status: 'cancelled',
      cancelledAt: new Date(),
      cancelReason: body.reason,
      profit,
    },
  })

  const label = ORDER_CANCEL_REASONS.find((reason) => reason.value === body.reason)?.label || body.reason
  await logOrderEvent(id, 'cancelled', `Order cancelled — ${label}`, {
    reason: body.reason,
    profit,
  })

  return toAdminOrder(updated)
})

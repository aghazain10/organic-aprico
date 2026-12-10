import { prisma } from '../../../../utils/prisma'
import { normalizeOrderStatus } from '#shared/utils/order'
import { logOrderEvent } from '../../../../utils/events'
import { toAdminOrder } from '../../../../utils/orders'

export default defineEventHandler(async (event) => {
  requireAdmin(event)

  const id = parseOrderId(getRouterParam(event, 'id'))
  const order = await prisma.order.findUnique({ where: { id } })

  if (!order) {
    throw createError({ statusCode: 404, statusMessage: 'Order not found' })
  }

  const status = normalizeOrderStatus(order.status)
  if (status === 'cancelled') {
    throw createError({ statusCode: 409, statusMessage: 'A cancelled order cannot be delivered.' })
  }
  if (status === 'delivered') {
    return toAdminOrder(order)
  }
  if (status !== 'shipped') {
    throw createError({ statusCode: 409, statusMessage: 'Add the tracking number before marking this order delivered.' })
  }

  const updated = await prisma.order.update({
    where: { id },
    data: {
      status: 'delivered',
      deliveredAt: order.deliveredAt ?? new Date(),
    },
  })

  await logOrderEvent(
    id,
    'delivered',
    `Order marked delivered${updated.paymentMethod === 'cod' ? ' · COD collected' : ''}`,
    { profit: updated.profit },
  )

  return toAdminOrder(updated)
})

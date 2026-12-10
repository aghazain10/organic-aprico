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

  if (normalizeOrderStatus(order.status) !== 'confirmed') {
    throw createError({
      statusCode: 409,
      statusMessage: 'Only confirmed orders can be moved back to pending.',
    })
  }

  const updated = await prisma.order.update({
    where: { id },
    data: {
      status: 'pending',
      confirmedAt: null,
      confirmedVia: null,
    },
  })

  await logOrderEvent(
    id,
    'status',
    'Confirmation undone — order moved back to pending',
    { previousStatus: 'confirmed', status: 'pending' },
  )

  return toAdminOrder(updated)
})

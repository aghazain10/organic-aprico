import { prisma } from '../../../utils/prisma'
import { toAdminOrder } from '../../../utils/orders'

export default defineEventHandler(async (event) => {
  requireAdmin(event)

  const id = parseOrderId(getRouterParam(event, 'id'))
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      events: { orderBy: { createdAt: 'desc' } },
    },
  })

  if (!order) {
    throw createError({ statusCode: 404, statusMessage: 'Order not found' })
  }

  return toAdminOrder(order)
})

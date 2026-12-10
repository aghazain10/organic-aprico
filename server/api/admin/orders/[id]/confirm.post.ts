import { prisma } from '../../../../utils/prisma'
import { normalizeOrderStatus } from '#shared/utils/order'
import { logOrderEvent } from '../../../../utils/events'
import { toAdminOrder } from '../../../../utils/orders'

const CONFIRM_METHODS = ['whatsapp', 'call', 'sms'] as const

export default defineEventHandler(async (event) => {
  requireAdmin(event)

  const id = parseOrderId(getRouterParam(event, 'id'))
  const body = await readBody<{ via?: string }>(event).catch(() => ({}))
  const via = CONFIRM_METHODS.includes(body?.via as (typeof CONFIRM_METHODS)[number])
    ? (body.via as string)
    : 'whatsapp'

  const order = await prisma.order.findUnique({ where: { id } })
  if (!order) {
    throw createError({ statusCode: 404, statusMessage: 'Order not found' })
  }

  const status = normalizeOrderStatus(order.status)
  if (status === 'cancelled') {
    throw createError({ statusCode: 409, statusMessage: 'A cancelled order cannot be confirmed.' })
  }
  if (status === 'delivered' || status === 'shipped') {
    return toAdminOrder(order)
  }

  const updated = await prisma.order.update({
    where: { id },
    data: {
      status: 'confirmed',
      confirmedAt: order.confirmedAt ?? new Date(),
      confirmedVia: via,
    },
  })

  await logOrderEvent(
    id,
    'confirmed',
    `Order confirmed via ${via === 'call' ? 'phone call' : via.toUpperCase()}`,
    { via },
  )

  return toAdminOrder(updated)
})

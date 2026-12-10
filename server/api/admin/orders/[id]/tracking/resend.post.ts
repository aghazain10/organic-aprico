import { prisma } from '../../../../../utils/prisma'
import { normalizeOrderStatus } from '#shared/utils/order'
import { logOrderEvent } from '../../../../../utils/events'
import { orderItems, toAdminOrder } from '../../../../../utils/orders'
import { sendTrackingEmail } from '../../../../../utils/mailer'

export default defineEventHandler(async (event) => {
  requireAdmin(event)

  const id = parseOrderId(getRouterParam(event, 'id'))
  const order = await prisma.order.findUnique({ where: { id } })

  if (!order) {
    throw createError({ statusCode: 404, statusMessage: 'Order not found' })
  }
  if (normalizeOrderStatus(order.status) === 'cancelled') {
    throw createError({ statusCode: 409, statusMessage: 'A cancelled order cannot be notified.' })
  }
  if (!order.trackingNumber) {
    throw createError({ statusCode: 400, statusMessage: 'Add a tracking number first.' })
  }
  if (!order.email?.trim()) {
    throw createError({ statusCode: 400, statusMessage: 'This order has no email address.' })
  }

  const result = await sendTrackingEmail({
    id: order.id,
    name: order.name,
    email: order.email,
    phone: order.phone,
    address: order.address,
    city: order.city,
    country: order.country,
    postalCode: order.postalCode,
    paymentMethod: order.paymentMethod,
    notes: order.notes,
    items: orderItems(order),
    total: order.total,
    trackingNumber: order.trackingNumber,
    trackingUrl: order.trackingUrl,
    courier: order.courier,
  })

  if (!result.ok) {
    return { ok: false, error: result.error }
  }

  const updated = await prisma.order.update({
    where: { id },
    data: {
      trackingEmailSentAt: new Date(),
      trackingEmailCount: { increment: 1 },
    },
  })

  await logOrderEvent(id, 'email', `Tracking email re-sent to ${order.email}`, {
    kind: 'tracking',
  })

  return { ok: true, order: toAdminOrder(updated) }
})

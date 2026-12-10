import { prisma } from '../../../../utils/prisma'
import { normalizeOrderStatus, type OrderItem } from '#shared/utils/order'
import { orderMoney } from '#shared/utils/profit'
import { logOrderEvent } from '../../../../utils/events'
import { effectiveOrderMoney, orderItems, toAdminOrder } from '../../../../utils/orders'
import { sendTrackingEmail } from '../../../../utils/mailer'

const COURIERS = ['postex', 'lahore_rider', 'dhl', 'other'] as const

interface TrackingBody {
  trackingNumber?: string
  courier?: string
  deliveryExtra?: number | string | null
  trackingUrl?: string | null
}

export default defineEventHandler(async (event) => {
  requireAdmin(event)

  const id = parseOrderId(getRouterParam(event, 'id'))
  const body = await readBody<TrackingBody>(event)

  const trackingNumber = String(body?.trackingNumber ?? '').trim()
  if (!trackingNumber) {
    throw createError({ statusCode: 400, statusMessage: 'Tracking number is required.' })
  }
  if (trackingNumber.length > 100) {
    throw createError({ statusCode: 400, statusMessage: 'Tracking number is too long.' })
  }

  const courier = COURIERS.includes(body?.courier as (typeof COURIERS)[number])
    ? (body.courier as string)
    : 'postex'

  const rawExtra = body?.deliveryExtra
  const deliveryExtra = rawExtra === null || rawExtra === undefined || rawExtra === ''
    ? null
    : Number(rawExtra)

  if (deliveryExtra !== null && !Number.isFinite(deliveryExtra)) {
    throw createError({ statusCode: 400, statusMessage: 'Extra delivery charge must be a number.' })
  }
  const extra = deliveryExtra === null ? null : Math.round(deliveryExtra)

  const trackingUrl = String(body?.trackingUrl ?? '').trim() || null
  if (trackingUrl && !/^https?:\/\//i.test(trackingUrl)) {
    throw createError({ statusCode: 400, statusMessage: 'Tracking link must start with http:// or https://' })
  }
  if (trackingUrl && trackingUrl.length > 500) {
    throw createError({ statusCode: 400, statusMessage: 'Tracking link is too long.' })
  }

  const order = await prisma.order.findUnique({ where: { id } })
  if (!order) {
    throw createError({ statusCode: 404, statusMessage: 'Order not found' })
  }
  if (normalizeOrderStatus(order.status) === 'cancelled') {
    throw createError({ statusCode: 409, statusMessage: 'A cancelled order cannot be shipped.' })
  }

  // Normalise rows created before subtotal/shippingCharged existed, so an old
  // order gets the correct shipping amount the first time tracking is saved.
  const current = effectiveOrderMoney(order)
  const subtotal = current.subtotal
  const shippingCharged = current.shippingCharged
  const money = orderMoney({
    total: order.total,
    subtotal,
    shippingCharged,
    cogsTotal: order.cogsTotal,
    deliveryExtra: extra,
  })

  const nextStatus = normalizeOrderStatus(order.status) === 'delivered' ? 'delivered' : 'shipped'

  let updated = await prisma.order.update({
    where: { id },
    data: {
      status: nextStatus,
      subtotal,
      shippingCharged,
      courier,
      trackingNumber,
      trackingUrl,
      deliveryExtra: extra,
      courierCost: money.courierCost,
      profit: money.profit,
      dispatchedAt: order.dispatchedAt ?? new Date(),
    },
  })

  await logOrderEvent(
    id,
    'tracking',
    `Tracking ${trackingNumber} saved (${courier})${extra === null ? ' · delivery charge pending' : ` · extra delivery ${extra >= 0 ? '+' : ''}${extra}`}`,
    {
      trackingNumber,
      courier,
      deliveryExtra: extra,
      courierCost: money.courierCost,
      status: nextStatus,
    },
  )

  let email: { ok: boolean; reason?: string; error?: string } = { ok: false }

  if (!updated.trackingEmailSentAt) {
    if (!updated.email?.trim()) {
      email = { ok: false, reason: 'no_email' }
    } else {
      const result = await sendTrackingEmail({
        id: updated.id,
        name: updated.name,
        email: updated.email,
        phone: updated.phone,
        address: updated.address,
        city: updated.city,
        country: updated.country,
        postalCode: updated.postalCode,
        paymentMethod: updated.paymentMethod,
        notes: updated.notes,
        items: orderItems(updated) as OrderItem[],
        total: updated.total,
        trackingNumber,
        trackingUrl,
        courier,
      })

      if (result.ok) {
        updated = await prisma.order.update({
          where: { id },
          data: {
            trackingEmailSentAt: new Date(),
            trackingEmailCount: { increment: 1 },
          },
        })
        email = { ok: true, reason: 'sent' }
        await logOrderEvent(id, 'email', `Tracking email sent to ${updated.email}`, {
          kind: 'tracking',
        })
      } else {
        email = { ok: false, reason: 'failed', error: result.error }
        await logOrderEvent(
          id,
          'email',
          `Tracking email failed: ${result.error || 'unknown error'}`,
          { kind: 'tracking', ok: false },
        )
      }
    }
  } else {
    email = { ok: true, reason: 'already_sent' }
  }

  return {
    order: toAdminOrder(updated),
    email,
  }
})

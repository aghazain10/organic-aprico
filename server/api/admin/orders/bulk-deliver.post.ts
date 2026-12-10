import { prisma } from '../../../utils/prisma'
import { normalizeOrderStatus } from '#shared/utils/order'
import { logOrderEvent } from '../../../utils/events'

interface Skipped {
  id: number
  reason: string
}

export default defineEventHandler(async (event) => {
  requireAdmin(event)

  const body = await readBody<{ ids?: unknown }>(event)
  const ids = [...new Set(
    (Array.isArray(body?.ids) ? body.ids : [])
      .map((id) => Number(id))
      .filter((id) => Number.isInteger(id) && id > 0),
  )]

  if (!ids.length) {
    throw createError({ statusCode: 400, statusMessage: 'Select at least one order.' })
  }
  if (ids.length > 100) {
    throw createError({ statusCode: 400, statusMessage: 'Select up to 100 orders at a time.' })
  }

  const orders = await prisma.order.findMany({
    where: { id: { in: ids } },
    select: { id: true, status: true },
  })
  const byId = new Map(orders.map((order) => [order.id, order]))

  const deliverable: number[] = []
  const skipped: Skipped[] = []

  for (const id of ids) {
    const order = byId.get(id)
    if (!order) {
      skipped.push({ id, reason: 'Order not found.' })
      continue
    }

    const status = normalizeOrderStatus(order.status)
    if (status === 'shipped') {
      deliverable.push(id)
      continue
    }
    if (status === 'delivered') {
      skipped.push({ id, reason: 'Already delivered.' })
      continue
    }
    if (status === 'cancelled') {
      skipped.push({ id, reason: 'Cancelled.' })
      continue
    }
    skipped.push({ id, reason: 'Add tracking first.' })
  }

  if (!deliverable.length) {
    return { delivered: [], skipped }
  }

  await prisma.order.updateMany({
    where: { id: { in: deliverable }, status: 'shipped' },
    data: { status: 'delivered', deliveredAt: new Date() },
  })

  await Promise.all(
    deliverable.map((id) =>
      logOrderEvent(id, 'delivered', 'Order marked delivered', { bulk: true }),
    ),
  )

  return { delivered: deliverable, skipped }
})

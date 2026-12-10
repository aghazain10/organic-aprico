import { prisma } from '../../../utils/prisma'
import { logOrderEvent } from '../../../utils/events'
import { toAdminOrder } from '../../../utils/orders'

export default defineEventHandler(async (event) => {
  requireAdmin(event)

  const id = parseOrderId(getRouterParam(event, 'id'))
  const body = await readBody<{ internalNotes?: string | null }>(event)

  if (body?.internalNotes === undefined) {
    throw createError({ statusCode: 400, statusMessage: 'Nothing to update.' })
  }

  const internalNotes = body.internalNotes === null
    ? null
    : String(body.internalNotes).trim().slice(0, 5000) || null

  try {
    const order = await prisma.order.update({
      where: { id },
      data: { internalNotes },
    })
    await logOrderEvent(id, 'note', 'Internal notes updated')
    return toAdminOrder(order)
  } catch {
    throw createError({ statusCode: 404, statusMessage: 'Order not found' })
  }
})

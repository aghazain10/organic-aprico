import type { Prisma } from '@prisma/client'
import { prisma } from './prisma'

/**
 * Best-effort activity log. A logging failure must never break an order or a
 * fulfilment action, so errors are swallowed after being reported.
 */
export async function logOrderEvent(
  orderId: number,
  type: string,
  message: string,
  meta?: Prisma.InputJsonValue,
): Promise<void> {
  try {
    await prisma.orderEvent.create({
      data: {
        orderId,
        type,
        message,
        meta: meta ?? undefined,
      },
    })
  } catch (error) {
    console.error('[order-event] Failed to write event:', error)
  }
}

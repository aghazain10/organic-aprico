import type { Prisma } from '@prisma/client'
import { prisma } from '../../../utils/prisma'
import { ORDER_STATUSES, isOrderStatus } from '#shared/utils/order'
import { toAdminOrder } from '../../../utils/orders'

const PAGE_SIZE = 15

export default defineEventHandler(async (event) => {
  requireAdmin(event)

  const query = getQuery(event)
  const page = Math.max(1, Number(query.page) || 1)
  const status = typeof query.status === 'string' && query.status ? query.status : undefined
  const search = typeof query.search === 'string' ? query.search.trim() : ''
  const filter = typeof query.filter === 'string' ? query.filter : undefined

  const where: Prisma.OrderWhereInput = {}
  const and: Prisma.OrderWhereInput[] = []

  if (status === 'processing') {
    and.push({ status: { in: ['confirmed', 'processing'] } })
  } else if (status && isOrderStatus(status)) {
    and.push({ status })
  }

  if (filter === 'missing_delivery') {
    and.push({ status: { in: ['shipped', 'delivered'] }, deliveryExtra: null })
  }

  if (search) {
    const or: Prisma.OrderWhereInput[] = [
      { name: { contains: search } },
      { email: { contains: search } },
      { phone: { contains: search } },
      { trackingNumber: { contains: search } },
    ]
    // Order ids are numeric, so they are matched by exact number rather than
    // the substring search used for the text columns.
    if (/^\d+$/.test(search)) or.push({ id: Number(search) })
    and.push({ OR: or })
  }

  if (and.length) where.AND = and

  const [orders, total, grouped] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.order.count({ where }),
    prisma.order.groupBy({ by: ['status'], _count: { _all: true } }),
  ])

  const counts: Record<string, number> = {
    all: 0,
    ...Object.fromEntries(ORDER_STATUSES.map((item) => [item, 0])),
  }
  for (const row of grouped) {
    const key = row.status === 'processing' ? 'confirmed' : row.status
    if (key in counts) counts[key] += row._count._all
    counts.all += row._count._all
  }

  return {
    orders: orders.map(toAdminOrder),
    total,
    page,
    pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    counts,
  }
})

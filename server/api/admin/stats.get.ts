import { prisma } from '../../utils/prisma'
import { ORDER_STATUSES } from '#shared/utils/order'
import { startOfPakistanDay } from '../../utils/dates'

export default defineEventHandler(async (event) => {
  requireAdmin(event)

  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
  const today = startOfPakistanDay()

  const [grouped, revenue, deliveredRevenue, deliveredProfit, pendingDelivery, ordersToday, ordersThisWeek, estimatedOrders] = await Promise.all([
    prisma.order.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.order.aggregate({
      where: { status: { not: 'cancelled' } },
      _sum: { total: true },
    }),
    prisma.order.aggregate({
      where: { status: 'delivered' },
      _sum: { total: true },
    }),
    prisma.order.aggregate({
      where: { status: 'delivered' },
      _sum: { profit: true },
    }),
    prisma.order.count({
      where: { status: { in: ['shipped', 'delivered'] }, deliveryExtra: null },
    }),
    prisma.order.count({ where: { createdAt: { gte: today } } }),
    prisma.order.count({ where: { createdAt: { gte: weekAgo } } }),
    prisma.order.count({ where: { costEstimated: true, status: { not: 'cancelled' } } }),
  ])

  const counts: Record<string, number> = Object.fromEntries(
    ORDER_STATUSES.map((status) => [status, 0]),
  )
  for (const row of grouped) {
    const key = row.status === 'processing' ? 'confirmed' : row.status
    if (key in counts) counts[key] += row._count._all
  }

  return {
    totalOrders: grouped.reduce((sum, row) => sum + row._count._all, 0),
    pendingOrders: counts.pending,
    confirmedOrders: counts.confirmed,
    shippedOrders: counts.shipped,
    deliveredOrders: counts.delivered,
    cancelledOrders: counts.cancelled,
    totalRevenue: revenue._sum.total ?? 0,
    deliveredRevenue: deliveredRevenue._sum.total ?? 0,
    deliveredProfit: deliveredProfit._sum.profit ?? 0,
    pendingDeliveryCosts: pendingDelivery,
    ordersToday,
    ordersThisWeek,
    estimatedCostOrders: estimatedOrders,
  }
})

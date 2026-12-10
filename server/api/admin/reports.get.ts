import { prisma } from '../../utils/prisma'
import { buildReport, type ProfitGroupBy } from '../../utils/reports'
import type { ReportType } from '#shared/utils/reports'

const REPORT_TYPES = ['profit', 'locations', 'products', 'customers', 'campaigns'] as const
const GROUP_BY = ['day', 'week', 'month'] as const

function dateKey(value: string | null | undefined): string | null {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = new Date(`${value}T00:00:00Z`)
  return Number.isNaN(date.getTime()) ? null : value
}

function shiftDays(key: string, days: number): string {
  const [year, month, day] = key.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

function todayKey(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Karachi',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

export default defineEventHandler(async (event) => {
  requireAdmin(event)

  const query = getQuery(event)
  const type = REPORT_TYPES.includes(query.type as ReportType)
    ? (query.type as ReportType)
    : 'profit'
  const groupBy = GROUP_BY.includes(query.groupBy as ProfitGroupBy)
    ? (query.groupBy as ProfitGroupBy)
    : 'day'

  const toKey = dateKey(typeof query.to === 'string' ? query.to : null) ?? todayKey()
  const fromKey = dateKey(typeof query.from === 'string' ? query.from : null) ?? shiftDays(toKey, -29)

  const from = new Date(`${fromKey}T00:00:00+05:00`)
  const to = new Date(`${toKey}T23:59:59.999+05:00`)

  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime()) || from > to) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid report date range.' })
  }

  const orders = await prisma.order.findMany({
    where: { createdAt: { gte: from, lte: to } },
    include: {
      customer: {
        select: { id: true, name: true, phoneNormalized: true },
      },
    },
    orderBy: { createdAt: 'asc' },
  })

  return buildReport(type, orders, fromKey, toKey, groupBy)
})

import type { Customer, Order } from '@prisma/client'
import type { OrderItem } from '#shared/utils/order'
import { PRODUCTS } from '#shared/utils/catalog'
import {
  hearAboutUsLabel,
  normalizeLocation,
  type NormalizedLocation,
} from '#shared/utils/locations'
import { normalizePhone } from '#shared/utils/phone'
import { orderSourceSummary } from '#shared/utils/source'
import type {
  CampaignRow,
  CampaignsReport,
  CustomerRow,
  CustomerSummary,
  CustomersReport,
  HearAboutRow,
  LocationRow,
  LocationsReport,
  ProductRow,
  ProductsReport,
  ProfitReport,
  ProfitRow,
  ReportResponse,
  ReportSummary,
  ReportType,
} from '#shared/utils/reports'

export type ReportOrder = Order & {
  customer?: Pick<Customer, 'id' | 'name' | 'phoneNormalized'> | null
}

export type ProfitGroupBy = 'day' | 'week' | 'month'

const PKT_TIME_ZONE = 'Asia/Karachi'

function round1(value: number): number {
  return Math.round(value * 10) / 10
}

function sum<T>(rows: T[], pick: (row: T) => number): number {
  return rows.reduce((total, row) => total + pick(row), 0)
}

function locationFor(order: ReportOrder): NormalizedLocation {
  if (order.cityNormalized) {
    return {
      city: order.city,
      cityNormalized: order.cityNormalized,
      province: (order.province ?? null) as NormalizedLocation['province'],
      countryCode: order.countryCode,
    }
  }
  return normalizeLocation(order.city, order.country)
}

function countryFor(order: ReportOrder, location: NormalizedLocation): string {
  const code = order.countryCode || location.countryCode
  if (code === 'PK') return 'Pakistan'
  return order.country?.trim() || code || 'Unknown'
}

function summaryFor(orders: ReportOrder[]): ReportSummary {
  const delivered = orders.filter((order) => order.status === 'delivered')
  const billable = orders.filter((order) => order.status !== 'cancelled')
  const deliveredRevenue = sum(delivered, (order) => order.total)
  const profitOrders = delivered.filter((order) => order.profit !== null)
  const profitRevenue = sum(profitOrders, (order) => order.total)
  const profit = sum(profitOrders, (order) => order.profit ?? 0)
  const deliveredOrders = delivered.length

  return {
    orders: orders.length,
    deliveredOrders,
    cancelledOrders: orders.filter((order) => order.status === 'cancelled').length,
    uncostedOrders: orders.filter((order) => order.cogsTotal === null).length,
    revenue: sum(billable, (order) => order.total),
    deliveredRevenue,
    cogs: sum(
      delivered.filter((order) => order.cogsTotal !== null),
      (order) => order.cogsTotal ?? 0,
    ),
    courierCost: sum(
      delivered.filter((order) => order.courierCost !== null),
      (order) => order.courierCost ?? 0,
    ),
    deliveryExtra: sum(
      delivered.filter((order) => order.deliveryExtra !== null),
      (order) => order.deliveryExtra ?? 0,
    ),
    profit,
    marginPct: profitRevenue > 0 ? round1((profit / profitRevenue) * 100) : null,
    avgOrderValue: deliveredOrders > 0 ? Math.round(deliveredRevenue / deliveredOrders) : null,
  }
}

function pktParts(date: Date): { year: string; month: string; day: string } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: PKT_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '00'
  return { year: get('year'), month: get('month'), day: get('day') }
}

function periodKey(date: Date, groupBy: ProfitGroupBy): string {
  const { year, month, day } = pktParts(date)
  if (groupBy === 'month') return `${year}-${month}`
  if (groupBy === 'day') return `${year}-${month}-${day}`

  // ISO week starting Monday, expressed as the Monday date in PKT.
  const monday = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)))
  const weekday = monday.getUTCDay()
  monday.setUTCDate(monday.getUTCDate() - ((weekday + 6) % 7))
  return monday.toISOString().slice(0, 10)
}

function buildProfit(orders: ReportOrder[], groupBy: ProfitGroupBy): ProfitReport {
  const map = new Map<string, ProfitRow>()

  for (const order of orders) {
    const period = periodKey(order.createdAt, groupBy)
    const row = map.get(period) ?? {
      period,
      orders: 0,
      delivered: 0,
      cancelled: 0,
      revenue: 0,
      deliveredRevenue: 0,
      profit: 0,
      marginPct: null,
    }

    row.orders += 1
    if (order.status === 'cancelled') {
      row.cancelled += 1
    } else {
      row.revenue += order.total
    }
    if (order.status === 'delivered') {
      row.delivered += 1
      row.deliveredRevenue += order.total
      if (order.profit !== null) row.profit += order.profit
    }

    map.set(period, row)
  }

  const series = [...map.values()]
    .sort((a, b) => a.period.localeCompare(b.period))
    .map((row) => ({
      ...row,
      marginPct: row.deliveredRevenue > 0 ? round1((row.profit / row.deliveredRevenue) * 100) : null,
    }))

  return { summary: summaryFor(orders), series }
}

function buildLocations(orders: ReportOrder[]): LocationsReport {
  const map = new Map<string, LocationRow>()

  for (const order of orders) {
    const location = locationFor(order)
    const city = location.cityNormalized?.trim() || order.city?.trim() || 'Unknown'
    const countryCode = order.countryCode || location.countryCode
    const key = `${countryCode ?? 'ZZ'}:${city.toLowerCase()}`

    const row = map.get(key) ?? {
      countryCode,
      country: countryFor(order, location),
      city,
      province: location.province ?? null,
      orders: 0,
      delivered: 0,
      cancelled: 0,
      uncosted: 0,
      revenue: 0,
      deliveredRevenue: 0,
      cogs: 0,
      courierCost: 0,
      deliveryExtra: 0,
      profit: 0,
      marginPct: null,
    }

    row.orders += 1
    if (order.status === 'cancelled') {
      row.cancelled += 1
    } else {
      row.revenue += order.total
    }
    if (order.cogsTotal === null) row.uncosted += 1
    if (order.status === 'delivered') {
      row.delivered += 1
      row.deliveredRevenue += order.total
      if (order.cogsTotal !== null) row.cogs += order.cogsTotal
      if (order.courierCost !== null) row.courierCost += order.courierCost
      if (order.deliveryExtra !== null) row.deliveryExtra += order.deliveryExtra
      if (order.profit !== null) row.profit += order.profit
    }

    map.set(key, row)
  }

  const rows = [...map.values()]
    .map((row) => ({
      ...row,
      marginPct: row.deliveredRevenue > 0 ? round1((row.profit / row.deliveredRevenue) * 100) : null,
    }))
    .sort((a, b) => b.orders - a.orders || b.revenue - a.revenue)

  const unmapped = rows.filter((row) => row.countryCode === 'PK' && !row.province)

  return { summary: summaryFor(orders), rows, unmapped }
}

interface ProductAgg extends ProductRow {
  orderIds: Set<number>
}

function buildProducts(orders: ReportOrder[]): ProductsReport {
  const map = new Map<string, ProductAgg>()

  for (const order of orders) {
    // Old orders have no product-cost snapshot; including them would show a
    // fake 100% product margin. The report is for costed orders only.
    if (order.status === 'cancelled' || order.cogsTotal === null) continue
    const items = Array.isArray(order.items) ? (order.items as unknown as OrderItem[]) : []

    for (const item of items) {
      const key = `${item.product}:${item.size}`
      const catalogProduct = PRODUCTS.find((product) => product.key === item.product)
      const catalogVariant = catalogProduct?.sizes.find((size) => size.id === item.size)
      const row = map.get(key) ?? {
        product: item.product,
        size: item.size,
        name: catalogProduct?.name || item.product,
        variant: catalogVariant?.label || item.size,
        units: 0,
        orders: 0,
        revenue: 0,
        cogs: 0,
        margin: 0,
        giftUnits: 0,
        giftCost: 0,
        uncostedUnits: 0,
        orderIds: new Set<number>(),
      }

      row.units += item.qty
      row.orderIds.add(order.id)
      row.revenue += item.price * item.qty
      if (item.cost === undefined || item.cost === null) {
        row.uncostedUnits += item.qty
      } else {
        row.cogs += item.cost * item.qty
      }
      if (item.gift) {
        row.giftUnits += item.qty
        row.giftCost += (item.cost ?? 0) * item.qty
      }

      map.set(key, row)
    }
  }

  const rows = [...map.values()]
    .map(({ orderIds, ...row }) => ({
      ...row,
      orders: orderIds.size,
      margin: row.revenue - row.cogs,
    }))
    .sort((a, b) => b.revenue - a.revenue || b.units - a.units)

  return { summary: summaryFor(orders), rows }
}

interface CustomerAgg extends CustomerRow {
  firstDate: Date | null
  lastDate: Date | null
  sawRepeatFlag: boolean
}

function buildCustomers(orders: ReportOrder[]): CustomersReport {
  const map = new Map<string, CustomerAgg>()

  for (const order of orders) {
    const phoneNormalized = order.phoneNormalized
      || normalizePhone(order.phone, order.countryCode || 'PK')
      || `order:${order.id}`
    const row = map.get(phoneNormalized) ?? {
      customerId: order.customerId ?? null,
      name: order.customer?.name || order.name,
      phone: order.phone,
      phoneNormalized,
      city: order.cityNormalized || order.city,
      country: order.country,
      orders: 0,
      delivered: 0,
      cancelled: 0,
      revenue: 0,
      profit: 0,
      firstOrderAt: null,
      lastOrderAt: null,
      repeat: false,
      firstDate: null,
      lastDate: null,
      sawRepeatFlag: false,
    }

    row.customerId = row.customerId ?? order.customerId ?? null
    row.name = order.customer?.name || order.name
    row.phone = order.phone
    row.city = order.cityNormalized || order.city
    row.country = order.country
    row.orders += 1
    if (order.status === 'cancelled') {
      row.cancelled += 1
    } else {
      row.revenue += order.total
    }
    if (order.status === 'delivered') {
      row.delivered += 1
      if (order.profit !== null) row.profit += order.profit
    }
    if (order.isRepeatCustomer) row.sawRepeatFlag = true
    if (!row.firstDate || order.createdAt < row.firstDate) row.firstDate = order.createdAt
    if (!row.lastDate || order.createdAt > row.lastDate) row.lastDate = order.createdAt

    map.set(phoneNormalized, row)
  }

  const rows = [...map.values()]
    .map(({ firstDate, lastDate, sawRepeatFlag, ...row }) => ({
      ...row,
      repeat: row.orders > 1 || sawRepeatFlag,
      firstOrderAt: firstDate ? firstDate.toISOString() : null,
      lastOrderAt: lastDate ? lastDate.toISOString() : null,
    }))
    .sort((a, b) => b.revenue - a.revenue || b.orders - a.orders)

  const repeatCustomers = rows.filter((row) => row.repeat).length
  const repeatOrders = sum(
    rows.filter((row) => row.repeat),
    (row) => row.orders,
  )
  const customerSummary: CustomerSummary = {
    customers: rows.length,
    newCustomers: rows.length - repeatCustomers,
    repeatCustomers,
    repeatRate: rows.length > 0 ? round1((repeatCustomers / rows.length) * 100) : null,
    newOrders: orders.length - repeatOrders,
    repeatOrders,
  }

  return { summary: summaryFor(orders), rows, customerSummary }
}

type CampaignAgg = CampaignRow

function emptyCampaign(source: string, campaign: string): CampaignAgg {
  return {
    source,
    campaign,
    orders: 0,
    delivered: 0,
    cancelled: 0,
    revenue: 0,
    profit: 0,
    newOrders: 0,
    repeatOrders: 0,
    rtoRate: null,
    marginPct: null,
  }
}

function addCampaignOrder(row: CampaignAgg, order: ReportOrder): void {
  row.orders += 1
  if (order.status === 'cancelled') {
    row.cancelled += 1
  } else {
    row.revenue += order.total
  }
  if (order.status === 'delivered') {
    row.delivered += 1
    if (order.profit !== null) row.profit += order.profit
  }
  if (order.isRepeatCustomer) row.repeatOrders += 1
  else row.newOrders += 1
}

function finalizeCampaign(row: CampaignAgg): CampaignRow {
  return {
    ...row,
    rtoRate: row.orders > 0 ? round1((row.cancelled / row.orders) * 100) : null,
    marginPct: row.revenue > 0 ? round1((row.profit / row.revenue) * 100) : null,
  }
}

type HearAgg = HearAboutRow

function buildCampaigns(orders: ReportOrder[]): CampaignsReport {
  const sourceMap = new Map<string, CampaignAgg>()
  const campaignMap = new Map<string, CampaignAgg>()
  const hearMap = new Map<string, HearAgg>()

  for (const order of orders) {
    const attribution = orderSourceSummary(order)
    const source = attribution.channel
    const campaign = attribution.campaign || '—'
    const sourceKey = source.toLowerCase()
    const campaignKey = `${sourceKey}|${campaign.toLowerCase()}`

    const sourceRow = sourceMap.get(sourceKey) ?? emptyCampaign(source, 'All campaigns')
    const campaignRow = campaignMap.get(campaignKey) ?? emptyCampaign(source, campaign)
    addCampaignOrder(sourceRow, order)
    addCampaignOrder(campaignRow, order)
    sourceMap.set(sourceKey, sourceRow)
    campaignMap.set(campaignKey, campaignRow)

    const hearKey = order.hearAboutUs || 'not_answered'
    const hearRow = hearMap.get(hearKey) ?? {
      source: hearKey,
      label: hearAboutUsLabel(order.hearAboutUs),
      orders: 0,
      delivered: 0,
      revenue: 0,
      profit: 0,
    }
    hearRow.orders += 1
    if (order.status === 'cancelled') {
      // revenue stays zero
    } else {
      hearRow.revenue += order.total
    }
    if (order.status === 'delivered') {
      hearRow.delivered += 1
      if (order.profit !== null) hearRow.profit += order.profit
    }
    hearMap.set(hearKey, hearRow)
  }

  const sources = [...sourceMap.values()]
    .map(finalizeCampaign)
    .sort((a, b) => b.orders - a.orders || b.revenue - a.revenue)
  const campaigns = [...campaignMap.values()]
    .map(finalizeCampaign)
    .sort((a, b) => b.orders - a.orders || b.revenue - a.revenue)
  const hearAboutUs = [...hearMap.values()]
    .sort((a, b) => b.orders - a.orders || b.revenue - a.revenue)

  return { summary: summaryFor(orders), sources, campaigns, hearAboutUs }
}

export function buildReport(
  type: ReportType,
  orders: ReportOrder[],
  from: string,
  to: string,
  groupBy: ProfitGroupBy = 'day',
): ReportResponse {
  const range = { from, to }

  if (type === 'locations') {
    return { type, range, locations: buildLocations(orders) }
  }
  if (type === 'products') {
    return { type, range, products: buildProducts(orders) }
  }
  if (type === 'customers') {
    return { type, range, customers: buildCustomers(orders) }
  }
  if (type === 'campaigns') {
    return { type, range, campaigns: buildCampaigns(orders) }
  }
  return { type: 'profit', range, profit: buildProfit(orders, groupBy) }
}

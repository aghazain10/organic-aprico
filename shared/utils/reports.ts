export type ReportType = 'profit' | 'locations' | 'products' | 'customers' | 'campaigns'

export interface ReportRange {
  from: string
  to: string
}

export interface ReportSummary {
  orders: number
  deliveredOrders: number
  cancelledOrders: number
  uncostedOrders: number
  revenue: number
  deliveredRevenue: number
  cogs: number
  courierCost: number
  deliveryExtra: number
  profit: number
  marginPct: number | null
  avgOrderValue: number | null
}

export interface ProfitRow {
  period: string
  orders: number
  delivered: number
  cancelled: number
  revenue: number
  deliveredRevenue: number
  profit: number
  marginPct: number | null
}

export interface LocationRow {
  countryCode: string | null
  country: string
  city: string
  province: string | null
  orders: number
  delivered: number
  cancelled: number
  uncosted: number
  revenue: number
  deliveredRevenue: number
  cogs: number
  courierCost: number
  deliveryExtra: number
  profit: number
  marginPct: number | null
}

export interface ProductRow {
  product: string
  size: string
  name: string
  variant: string
  units: number
  orders: number
  revenue: number
  cogs: number
  margin: number
  giftUnits: number
  giftCost: number
  uncostedUnits: number
}

export interface CustomerRow {
  customerId: number | null
  name: string
  phone: string
  phoneNormalized: string
  city: string
  country: string
  orders: number
  delivered: number
  cancelled: number
  revenue: number
  profit: number
  firstOrderAt: string | null
  lastOrderAt: string | null
  repeat: boolean
}

export interface CustomerSummary {
  customers: number
  newCustomers: number
  repeatCustomers: number
  repeatRate: number | null
  newOrders: number
  repeatOrders: number
}

export interface CampaignRow {
  source: string
  campaign: string
  orders: number
  delivered: number
  cancelled: number
  revenue: number
  profit: number
  newOrders: number
  repeatOrders: number
  rtoRate: number | null
  marginPct: number | null
}

export interface HearAboutRow {
  source: string
  label: string
  orders: number
  delivered: number
  revenue: number
  profit: number
}

export interface ProfitReport {
  summary: ReportSummary
  series: ProfitRow[]
}

export interface LocationsReport {
  summary: ReportSummary
  rows: LocationRow[]
  unmapped: LocationRow[]
}

export interface ProductsReport {
  summary: ReportSummary
  rows: ProductRow[]
}

export interface CustomersReport {
  summary: ReportSummary
  rows: CustomerRow[]
  customerSummary: CustomerSummary
}

export interface CampaignsReport {
  summary: ReportSummary
  sources: CampaignRow[]
  campaigns: CampaignRow[]
  hearAboutUs: HearAboutRow[]
}

export interface ReportResponse {
  type: ReportType
  range: ReportRange
  profit?: ProfitReport
  locations?: LocationsReport
  products?: ProductsReport
  customers?: CustomersReport
  campaigns?: CampaignsReport
}

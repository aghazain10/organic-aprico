<template>
  <div>
    <div class="admin-page-head">
      <div>
        <h1>Reports</h1>
        <p class="admin-page-sub">Profit, locations, products, customers and campaigns.</p>
      </div>
      <button type="button" class="btn btn-ghost" :disabled="loading || !report" @click="exportCsv">
        Export CSV
      </button>
    </div>

    <div class="admin-filters-scroll">
      <div class="admin-filters" role="tablist" aria-label="Report type">
        <button
          v-for="tab in tabs"
          :key="tab.value"
          type="button"
          class="admin-filter"
          :class="{ active: active === tab.value }"
          role="tab"
          :aria-selected="active === tab.value"
          @click="active = tab.value"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>

    <section class="admin-card admin-report-bar">
      <div class="admin-report-presets">
        <button type="button" class="admin-report-preset" @click="applyPreset('today')">Today</button>
        <button type="button" class="admin-report-preset" @click="applyPreset('7d')">7 days</button>
        <button type="button" class="admin-report-preset" @click="applyPreset('30d')">30 days</button>
        <button type="button" class="admin-report-preset" @click="applyPreset('month')">This month</button>
        <button type="button" class="admin-report-preset" @click="applyPreset('last_month')">Last month</button>
      </div>

      <div class="admin-report-dates">
        <label class="admin-date-field">
          <span>From</span>
          <input v-model="from" type="date">
        </label>
        <label class="admin-date-field">
          <span>To</span>
          <input v-model="to" type="date">
        </label>
        <label v-if="active === 'profit'" class="admin-date-field">
          <span>Group by</span>
          <select v-model="groupBy">
            <option value="day">Day</option>
            <option value="week">Week</option>
            <option value="month">Month</option>
          </select>
        </label>
      </div>
    </section>

    <div v-if="loading && !report" class="admin-card admin-list-state">Loading report…</div>
    <div v-else-if="error" class="admin-card admin-empty">
      <p>{{ error }}</p>
    </div>

    <template v-else-if="report && summary">
      <div class="admin-stats">
        <AdminStatCard label="Orders" :value="formatNumber(summary.orders)" :hint="`${formatNumber(summary.deliveredOrders)} delivered`" icon="orders" />
        <AdminStatCard label="Revenue" :value="formatPrice(summary.revenue)" hint="Booked, excl. cancelled" icon="payment" />
        <AdminStatCard label="Delivered revenue" :value="formatPrice(summary.deliveredRevenue)" :hint="`${formatNumber(summary.deliveredOrders)} delivered`" icon="package" />
        <AdminStatCard label="Delivered profit" :value="formatPrice(summary.profit)" :hint="`${formatMargin(summary.marginPct)} margin`" icon="chart" />
      </div>

      <p class="admin-report-note">
        Grouped by order date. Profit uses delivered orders only. Orders without a product-cost snapshot are counted in revenue but excluded from profit.
        <span v-if="summary.uncostedOrders"> {{ summary.uncostedOrders }} uncosted order{{ summary.uncostedOrders === 1 ? '' : 's' }} in this range.</span>
      </p>

      <!-- Profit -->
      <section v-if="active === 'profit' && profit" class="admin-card">
        <div class="admin-card-head">
          <div>
            <h2>Profit by {{ groupBy }}</h2>
            <p class="admin-card-sub">{{ rangeLabel }}</p>
          </div>
          <span class="admin-count">{{ formatNumber(profit.series.length) }} rows</span>
        </div>
        <div class="admin-report-table-wrap">
          <table class="admin-report-table">
            <thead>
              <tr>
                <th>Period</th>
                <th class="num">Orders</th>
                <th class="num">Delivered</th>
                <th class="num">Cancelled</th>
                <th class="num">Revenue</th>
                <th class="num">Delivered revenue</th>
                <th class="num">Profit</th>
                <th class="num">Margin</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in profit.series" :key="row.period">
                <td>{{ row.period }}</td>
                <td class="num">{{ formatNumber(row.orders) }}</td>
                <td class="num">{{ formatNumber(row.delivered) }}</td>
                <td class="num">{{ formatNumber(row.cancelled) }}</td>
                <td class="num">{{ formatPrice(row.revenue) }}</td>
                <td class="num">{{ formatPrice(row.deliveredRevenue) }}</td>
                <td class="num" :class="valueClass(row.profit)">{{ formatPrice(row.profit) }}</td>
                <td class="num">{{ formatMargin(row.marginPct) }}</td>
              </tr>
              <tr v-if="!profit.series.length">
                <td colspan="8" class="admin-report-empty">No orders in this range.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- Locations -->
      <template v-if="active === 'locations' && locations">
        <section class="admin-card">
          <div class="admin-card-head">
            <div>
              <h2>Profit by location</h2>
              <p class="admin-card-sub">{{ rangeLabel }} · {{ formatNumber(locations.rows.length) }} cities</p>
            </div>
          </div>
          <div class="admin-report-table-wrap">
            <table class="admin-report-table">
              <thead>
                <tr>
                  <th>City</th>
                  <th>Province</th>
                  <th class="num">Orders</th>
                  <th class="num">Delivered</th>
                  <th class="num">Cancelled</th>
                  <th class="num">Revenue</th>
                  <th class="num">Delivered revenue</th>
                  <th class="num">Courier</th>
                  <th class="num">Extra COD</th>
                  <th class="num">Profit</th>
                  <th class="num">Margin</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in locations.rows" :key="`${row.countryCode}:${row.city}`">
                  <td>
                    <strong>{{ row.city }}</strong>
                    <small v-if="row.countryCode && row.countryCode !== 'PK'">{{ row.country }}</small>
                  </td>
                  <td>{{ row.province || '—' }}</td>
                  <td class="num">{{ formatNumber(row.orders) }}</td>
                  <td class="num">{{ formatNumber(row.delivered) }}</td>
                  <td class="num">{{ formatNumber(row.cancelled) }}</td>
                  <td class="num">{{ formatPrice(row.revenue) }}</td>
                  <td class="num">{{ formatPrice(row.deliveredRevenue) }}</td>
                  <td class="num">{{ formatPrice(row.courierCost) }}</td>
                  <td class="num" :class="valueClass(-row.deliveryExtra)">{{ formatPrice(row.deliveryExtra) }}</td>
                  <td class="num" :class="valueClass(row.profit)">{{ formatPrice(row.profit) }}</td>
                  <td class="num">{{ formatMargin(row.marginPct) }}</td>
                </tr>
                <tr v-if="!locations.rows.length">
                  <td colspan="11" class="admin-report-empty">No orders in this range.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section v-if="locations.unmapped.length" class="admin-card">
          <div class="admin-card-head">
            <div>
              <h2>Unmapped cities</h2>
              <p class="admin-card-sub">These Pakistani cities have no province mapping yet. They still count in reports.</p>
            </div>
            <span class="admin-count">{{ formatNumber(locations.unmapped.length) }}</span>
          </div>
          <div class="admin-report-table-wrap">
            <table class="admin-report-table">
              <thead>
                <tr>
                  <th>City</th>
                  <th class="num">Orders</th>
                  <th class="num">Revenue</th>
                  <th class="num">Profit</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in locations.unmapped" :key="`unmapped:${row.city}`">
                  <td>{{ row.city }}</td>
                  <td class="num">{{ formatNumber(row.orders) }}</td>
                  <td class="num">{{ formatPrice(row.revenue) }}</td>
                  <td class="num" :class="valueClass(row.profit)">{{ formatPrice(row.profit) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </template>

      <!-- Products -->
      <section v-if="active === 'products' && products" class="admin-card">
        <div class="admin-card-head">
          <div>
            <h2>Product performance</h2>
            <p class="admin-card-sub">{{ rangeLabel }} · costed orders only · product margin excludes delivery</p>
          </div>
        </div>
        <div class="admin-report-table-wrap">
          <table class="admin-report-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Variant</th>
                <th class="num">Units</th>
                <th class="num">Orders</th>
                <th class="num">Revenue</th>
                <th class="num">Product cost</th>
                <th class="num">Margin</th>
                <th class="num">Gifts</th>
                <th class="num">Gift cost</th>
                <th class="num">Uncosted units</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in products.rows" :key="`${row.product}:${row.size}`">
                <td>{{ row.name }}</td>
                <td>{{ row.variant }}</td>
                <td class="num">{{ formatNumber(row.units) }}</td>
                <td class="num">{{ formatNumber(row.orders) }}</td>
                <td class="num">{{ formatPrice(row.revenue) }}</td>
                <td class="num">{{ formatPrice(row.cogs) }}</td>
                <td class="num" :class="valueClass(row.margin)">{{ formatPrice(row.margin) }}</td>
                <td class="num">{{ formatNumber(row.giftUnits) }}</td>
                <td class="num">{{ formatPrice(row.giftCost) }}</td>
                <td class="num">{{ formatNumber(row.uncostedUnits) }}</td>
              </tr>
              <tr v-if="!products.rows.length">
                <td colspan="10" class="admin-report-empty">No orders in this range.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- Customers -->
      <template v-if="active === 'customers' && customers">
        <div v-if="customerSummary" class="admin-stats">
          <AdminStatCard label="Customers" :value="formatNumber(customerSummary.customers)" hint="Unique phones in range" icon="phone" />
          <AdminStatCard label="Repeat rate" :value="formatMargin(customerSummary.repeatRate)" :hint="`${formatNumber(customerSummary.repeatCustomers)} repeat`" icon="check" />
          <AdminStatCard label="New orders" :value="formatNumber(customerSummary.newOrders)" hint="First-time at order time" icon="orders" />
          <AdminStatCard label="Repeat orders" :value="formatNumber(customerSummary.repeatOrders)" hint="Returning customer" icon="orders" />
        </div>

        <section class="admin-card">
          <div class="admin-card-head">
            <div>
              <h2>Customers</h2>
              <p class="admin-card-sub">{{ rangeLabel }} · grouped by normalised phone</p>
            </div>
            <span class="admin-count">{{ formatNumber(customers.rows.length) }}</span>
          </div>
          <div class="admin-report-table-wrap">
            <table class="admin-report-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>City</th>
                  <th class="num">Orders</th>
                  <th class="num">Delivered</th>
                  <th class="num">Cancelled</th>
                  <th class="num">Revenue</th>
                  <th class="num">Profit</th>
                  <th>First order</th>
                  <th>Last order</th>
                  <th>Repeat</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in customers.rows" :key="row.phoneNormalized">
                  <td>{{ row.name }}</td>
                  <td>{{ row.phone }}</td>
                  <td>{{ row.city }}</td>
                  <td class="num">{{ formatNumber(row.orders) }}</td>
                  <td class="num">{{ formatNumber(row.delivered) }}</td>
                  <td class="num">{{ formatNumber(row.cancelled) }}</td>
                  <td class="num">{{ formatPrice(row.revenue) }}</td>
                  <td class="num" :class="valueClass(row.profit)">{{ formatPrice(row.profit) }}</td>
                  <td>{{ formatDate(row.firstOrderAt) }}</td>
                  <td>{{ formatDate(row.lastOrderAt) }}</td>
                  <td>{{ row.repeat ? 'Yes' : 'No' }}</td>
                </tr>
                <tr v-if="!customers.rows.length">
                  <td colspan="11" class="admin-report-empty">No orders in this range.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </template>

      <!-- Campaigns -->
      <template v-if="active === 'campaigns' && campaigns">
        <section class="admin-card">
          <div class="admin-card-head">
            <div>
              <h2>Campaigns</h2>
              <p class="admin-card-sub">{{ rangeLabel }} · UTM source + campaign</p>
            </div>
          </div>
          <div class="admin-report-table-wrap">
            <table class="admin-report-table">
              <thead>
                <tr>
                  <th>Source</th>
                  <th>Campaign</th>
                  <th class="num">Orders</th>
                  <th class="num">Delivered</th>
                  <th class="num">Cancelled</th>
                  <th class="num">Revenue</th>
                  <th class="num">Profit</th>
                  <th class="num">New</th>
                  <th class="num">Repeat</th>
                  <th class="num">RTO</th>
                  <th class="num">Margin</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in campaigns.campaigns" :key="`${row.source}:${row.campaign}`">
                  <td>{{ row.source }}</td>
                  <td>{{ row.campaign }}</td>
                  <td class="num">{{ formatNumber(row.orders) }}</td>
                  <td class="num">{{ formatNumber(row.delivered) }}</td>
                  <td class="num">{{ formatNumber(row.cancelled) }}</td>
                  <td class="num">{{ formatPrice(row.revenue) }}</td>
                  <td class="num" :class="valueClass(row.profit)">{{ formatPrice(row.profit) }}</td>
                  <td class="num">{{ formatNumber(row.newOrders) }}</td>
                  <td class="num">{{ formatNumber(row.repeatOrders) }}</td>
                  <td class="num">{{ formatMargin(row.rtoRate) }}</td>
                  <td class="num">{{ formatMargin(row.marginPct) }}</td>
                </tr>
                <tr v-if="!campaigns.campaigns.length">
                  <td colspan="11" class="admin-report-empty">No orders in this range.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section class="admin-card">
          <div class="admin-card-head">
            <div>
              <h2>How did you hear about us?</h2>
              <p class="admin-card-sub">Customer-declared source at checkout</p>
            </div>
          </div>
          <div class="admin-report-table-wrap">
            <table class="admin-report-table">
              <thead>
                <tr>
                  <th>Source</th>
                  <th class="num">Orders</th>
                  <th class="num">Delivered</th>
                  <th class="num">Revenue</th>
                  <th class="num">Profit</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in campaigns.hearAboutUs" :key="row.source">
                  <td>{{ row.label }}</td>
                  <td class="num">{{ formatNumber(row.orders) }}</td>
                  <td class="num">{{ formatNumber(row.delivered) }}</td>
                  <td class="num">{{ formatPrice(row.revenue) }}</td>
                  <td class="num" :class="valueClass(row.profit)">{{ formatPrice(row.profit) }}</td>
                </tr>
                <tr v-if="!campaigns.hearAboutUs.length">
                  <td colspan="5" class="admin-report-empty">No orders in this range.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </template>
    </template>
  </div>
</template>

<script setup lang="ts">
import type {
  ReportResponse,
  ReportType,
  ReportSummary,
} from '#shared/utils/reports'
import { formatMargin } from '#shared/utils/profit'
import { formatPrice } from '~/data/products'
import { downloadCsv } from '~/utils/csv'

definePageMeta({ layout: 'admin' })

type GroupBy = 'day' | 'week' | 'month'

const tabs: Array<{ value: ReportType; label: string }> = [
  { value: 'profit', label: 'Profit' },
  { value: 'locations', label: 'Locations' },
  { value: 'products', label: 'Products' },
  { value: 'customers', label: 'Customers' },
  { value: 'campaigns', label: 'Campaigns' },
]

function todayKey(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Karachi',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

function shiftKey(key: string, days: number): string {
  const [year, month, day] = key.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

function monthStartKey(offset: number): string {
  const [year, month] = todayKey().split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1 + offset, 1))
  return `${date.toISOString().slice(0, 7)}-01`
}

function monthEndKey(offset: number): string {
  const [year, month] = todayKey().split('-').map(Number)
  const date = new Date(Date.UTC(year, month + offset, 0))
  return date.toISOString().slice(0, 10)
}

const today = todayKey()
const from = ref(shiftKey(today, -29))
const to = ref(today)
const active = ref<ReportType>('profit')
const groupBy = ref<GroupBy>('day')
const report = ref<ReportResponse | null>(null)
const loading = ref(false)
const error = ref('')

function applyPreset(preset: 'today' | '7d' | '30d' | 'month' | 'last_month') {
  if (preset === 'today') {
    from.value = todayKey()
    to.value = todayKey()
  } else if (preset === '7d') {
    from.value = shiftKey(todayKey(), -6)
    to.value = todayKey()
  } else if (preset === '30d') {
    from.value = shiftKey(todayKey(), -29)
    to.value = todayKey()
  } else if (preset === 'month') {
    from.value = monthStartKey(0)
    to.value = todayKey()
  } else {
    from.value = monthStartKey(-1)
    to.value = monthEndKey(-1)
  }
}

async function load() {
  if (!from.value || !to.value) return
  loading.value = true
  error.value = ''
  report.value = null
  try {
    report.value = await $fetch<ReportResponse>('/api/admin/reports', {
      query: {
        type: active.value,
        from: from.value,
        to: to.value,
        groupBy: groupBy.value,
      },
    })
  } catch (e: any) {
    report.value = null
    error.value = e?.data?.statusMessage || 'Could not load this report.'
  } finally {
    loading.value = false
  }
}

watch([active, from, to, groupBy], load, { immediate: true })

const profit = computed(() => report.value?.profit ?? null)
const locations = computed(() => report.value?.locations ?? null)
const products = computed(() => report.value?.products ?? null)
const customers = computed(() => report.value?.customers ?? null)
const campaigns = computed(() => report.value?.campaigns ?? null)
const customerSummary = computed(() => customers.value?.customerSummary ?? null)

const summary = computed<ReportSummary | null>(() =>
  profit.value?.summary
  ?? locations.value?.summary
  ?? products.value?.summary
  ?? customers.value?.summary
  ?? campaigns.value?.summary
  ?? null,
)

const rangeLabel = computed(() => {
  if (!report.value) return ''
  return `${report.value.range.from} to ${report.value.range.to}`
})

function formatNumber(value: number): string {
  return value.toLocaleString('en-PK')
}

function formatDate(value: string | null): string {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-PK', {
    timeZone: 'Asia/Karachi',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function valueClass(value: number): string {
  return value < 0 ? 'admin-report-loss' : ''
}

function exportCsv() {
  const suffix = `${from.value}-to-${to.value}`
  if (active.value === 'profit' && profit.value) {
    downloadCsv(
      `organic-aprico-profit-${suffix}.csv`,
      ['Period', 'Orders', 'Delivered', 'Cancelled', 'Revenue', 'Delivered revenue', 'Profit', 'Margin %'],
      profit.value.series.map((row) => [
        row.period, row.orders, row.delivered, row.cancelled,
        row.revenue, row.deliveredRevenue, row.profit, row.marginPct,
      ]),
    )
    return
  }
  if (active.value === 'locations' && locations.value) {
    downloadCsv(
      `organic-aprico-locations-${suffix}.csv`,
      ['Country', 'City', 'Province', 'Orders', 'Delivered', 'Cancelled', 'Uncosted', 'Revenue', 'Delivered revenue', 'Product cost', 'Courier', 'Extra COD', 'Profit', 'Margin %'],
      locations.value.rows.map((row) => [
        row.country, row.city, row.province, row.orders, row.delivered, row.cancelled,
        row.uncosted, row.revenue, row.deliveredRevenue, row.cogs, row.courierCost,
        row.deliveryExtra, row.profit, row.marginPct,
      ]),
    )
    return
  }
  if (active.value === 'products' && products.value) {
    downloadCsv(
      `organic-aprico-products-${suffix}.csv`,
      ['Product', 'Variant', 'Units', 'Orders', 'Revenue', 'Product cost', 'Margin', 'Gift units', 'Gift cost', 'Uncosted units'],
      products.value.rows.map((row) => [
        row.name, row.variant, row.units, row.orders, row.revenue, row.cogs,
        row.margin, row.giftUnits, row.giftCost, row.uncostedUnits,
      ]),
    )
    return
  }
  if (active.value === 'customers' && customers.value) {
    downloadCsv(
      `organic-aprico-customers-${suffix}.csv`,
      ['Customer', 'Phone', 'City', 'Country', 'Orders', 'Delivered', 'Cancelled', 'Revenue', 'Profit', 'First order', 'Last order', 'Repeat'],
      customers.value.rows.map((row) => [
        row.name, row.phone, row.city, row.country, row.orders, row.delivered,
        row.cancelled, row.revenue, row.profit, formatDate(row.firstOrderAt),
        formatDate(row.lastOrderAt), row.repeat ? 'Yes' : 'No',
      ]),
    )
    return
  }
  if (active.value === 'campaigns' && campaigns.value) {
    downloadCsv(
      `organic-aprico-campaigns-${suffix}.csv`,
      ['Source', 'Campaign', 'Orders', 'Delivered', 'Cancelled', 'Revenue', 'Profit', 'New orders', 'Repeat orders', 'RTO %', 'Margin %'],
      campaigns.value.campaigns.map((row) => [
        row.source, row.campaign, row.orders, row.delivered, row.cancelled,
        row.revenue, row.profit, row.newOrders, row.repeatOrders, row.rtoRate, row.marginPct,
      ]),
    )
  }
}

useSeoMeta({
  title: 'Reports | Organic Aprico Admin',
  robots: 'noindex, nofollow',
})
</script>

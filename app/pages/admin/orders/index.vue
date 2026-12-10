<template>
  <div>
    <div class="admin-page-head">
      <div>
        <h1>Orders</h1>
        <p class="admin-page-sub">{{ total }} order{{ total === 1 ? '' : 's' }} total</p>
      </div>
    </div>

    <div class="admin-toolbar">
      <div class="admin-filters-scroll">
        <div class="admin-filters" role="tablist" aria-label="Filter by status">
          <button
            v-for="opt in statusOptions"
            :key="opt.value"
            type="button"
            class="admin-filter"
            :class="{ active: status === opt.value }"
            role="tab"
            :aria-selected="status === opt.value"
            @click="setStatus(opt.value)"
          >
            {{ opt.label }}
            <span v-if="opt.value && counts[opt.value]" class="admin-filter-count">{{ counts[opt.value] }}</span>
          </button>
        </div>
      </div>
      <div class="admin-search-wrap">
        <AdminIcon name="search" :size="18" />
        <input
          v-model="searchInput"
          type="search"
          class="admin-search"
          placeholder="Search name, phone, order ID or tracking"
          aria-label="Search orders"
        >
      </div>
    </div>

    <div v-if="filter === 'missing_delivery'" class="admin-inline-note">
      Showing shipped or delivered orders with no delivery charge. Enter the extra COD amount on each order so profit is complete.
      <NuxtLink to="/admin/orders" class="text-link">Clear filter</NuxtLink>
    </div>

    <div v-if="shippedOnPage.length" class="admin-bulk-bar">
      <label class="admin-bulk-selectall">
        <input type="checkbox" :checked="allShippedSelected" @change="toggleAllShipped">
        Select all shipped on this page
      </label>
      <span v-if="selected.length" class="admin-bulk-count">{{ selected.length }} selected</span>
      <div class="admin-bulk-actions">
        <button
          v-if="selected.length"
          type="button"
          class="btn btn-ghost"
          :disabled="bulkDelivering"
          @click="selected = []"
        >
          Clear
        </button>
        <button
          type="button"
          class="btn btn-primary"
          :disabled="!selected.length || bulkDelivering"
          @click="bulkDeliver"
        >
          {{ bulkDelivering ? 'Marking…' : `Mark delivered${selected.length ? ` (${selected.length})` : ''}` }}
        </button>
      </div>
    </div>

    <section class="admin-card admin-list-card">
      <AdminOrdersTable
        :orders="orders"
        :loading="pending"
        selectable
        :selected="selected"
        @update:selected="selected = $event"
      />
      <AdminPagination
        v-if="pageCount > 1"
        :page="page"
        :page-count="pageCount"
        @change="setPage"
      />
    </section>
  </div>
</template>

<script setup lang="ts">
import type { AdminOrder } from '#shared/utils/order'
import { ORDER_STATUS_LABELS, ORDER_STATUSES } from '#shared/utils/order'

definePageMeta({ layout: 'admin' })

const route = useRoute()
const router = useRouter()
const toast = useToast()

const statusOptions = [
  { value: '', label: 'All' },
  ...ORDER_STATUSES.map((s) => ({ value: s as string, label: ORDER_STATUS_LABELS[s] })),
]

const search = computed(() => (typeof route.query.search === 'string' ? route.query.search : ''))
const status = computed(() => (typeof route.query.status === 'string' ? route.query.status : ''))
const filter = computed(() => (typeof route.query.filter === 'string' ? route.query.filter : ''))
const page = computed(() => Math.max(1, Number(route.query.page) || 1))

const searchInput = ref(search.value)
let searchTimer: ReturnType<typeof setTimeout> | null = null

watch(searchInput, (value) => {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => updateQuery({ search: value || undefined, page: undefined }), 350)
})

interface OrdersResponse {
  orders: AdminOrder[]
  total: number
  page: number
  pageCount: number
  counts: Record<string, number>
}

const { data, pending, refresh } = await useFetch<OrdersResponse>('/api/admin/orders', {
  server: false,
  query: computed(() => ({
    page: page.value,
    status: status.value || undefined,
    search: search.value || undefined,
    filter: filter.value || undefined,
  })),
})

const orders = computed(() => data.value?.orders ?? [])
const total = computed(() => data.value?.total ?? 0)
const pageCount = computed(() => data.value?.pageCount ?? 1)
const counts = computed(() => data.value?.counts ?? {})

const selected = ref<number[]>([])
const bulkDelivering = ref(false)

const shippedOnPage = computed(() => orders.value.filter((order) => order.status === 'shipped'))
const allShippedSelected = computed(() =>
  shippedOnPage.value.length > 0
  && shippedOnPage.value.every((order) => selected.value.includes(order.id)),
)

watch([page, status, filter, search], () => {
  selected.value = []
})

function toggleAllShipped(event: Event) {
  const checked = (event.target as HTMLInputElement).checked
  const shippedIds = shippedOnPage.value.map((order) => order.id)
  if (checked) {
    selected.value = [...new Set([...selected.value, ...shippedIds])]
  } else {
    selected.value = selected.value.filter((id) => !shippedIds.includes(id))
  }
}

async function bulkDeliver() {
  if (!selected.value.length) return
  const count = selected.value.length
  if (typeof window !== 'undefined' && !window.confirm(`Mark ${count} order${count === 1 ? '' : 's'} as delivered?`)) {
    return
  }

  bulkDelivering.value = true
  try {
    const result = await $fetch<{
      delivered: number[]
      skipped: Array<{ id: number; reason: string }>
    }>('/api/admin/orders/bulk-deliver', {
      method: 'POST',
      body: { ids: selected.value },
    })

    selected.value = []
    await refresh()

    if (result.skipped.length) {
      const firstReason = result.skipped[0]?.reason
      toast.show(
        `${result.delivered.length} delivered, ${result.skipped.length} skipped${firstReason ? ` — ${firstReason}` : ''}`,
        5000,
      )
    } else {
      toast.show(`${result.delivered.length} order${result.delivered.length === 1 ? '' : 's'} marked delivered`)
    }
  } catch (e: any) {
    toast.show(e?.data?.statusMessage || 'Failed to mark orders delivered', 4500)
  } finally {
    bulkDelivering.value = false
  }
}

function updateQuery(patch: Record<string, string | number | undefined>) {
  router.replace({ query: { ...route.query, ...patch } })
}

function setStatus(value: string) {
  updateQuery({ status: value || undefined, filter: undefined, page: undefined })
}

function setPage(value: number) {
  updateQuery({ page: value > 1 ? value : undefined })
}

useSeoMeta({
  title: 'Orders | Organic Aprico Admin',
  robots: 'noindex, nofollow',
})
</script>

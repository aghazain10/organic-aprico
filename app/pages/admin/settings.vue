<template>
  <div>
    <div class="admin-page-head">
      <div>
        <h1>Settings</h1>
        <p class="admin-page-sub">Product costs used for order profit.</p>
      </div>
    </div>

    <section class="admin-card">
      <div class="admin-card-head">
        <div>
          <h2>Product costs</h2>
          <p class="admin-card-sub">
            All-in cost per unit: product + packaging + other. These are snapshotted into each new order,
            so changing them never rewrites historical profit.
          </p>
        </div>
        <span v-if="estimatedCount" class="admin-badge admin-badge-estimated">
          {{ estimatedCount }} estimated
        </span>
      </div>

      <p class="admin-hint">
        Placeholder costs assume a 20% product margin (cost = 80% of the selling price).
        Replace them with your exact costs when you have them. The free 30 ml gift is costed too,
        so promo orders may look negative until its real cost is entered.
      </p>

      <div class="admin-settings-table-wrap">
        <table class="admin-settings-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Variant</th>
              <th>Selling price</th>
              <th>Unit cost</th>
              <th>Margin</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="`${row.product}:${row.size}`">
              <td>{{ row.productName }}</td>
              <td>{{ row.sizeLabel }}</td>
              <td>{{ formatPrice(row.price) }}</td>
              <td>
                <input
                  v-model.number="row.unitCost"
                  type="number"
                  min="0"
                  step="1"
                  class="admin-cost-input"
                  :aria-label="`Cost for ${row.productName} ${row.sizeLabel}`"
                >
              </td>
              <td>
                <span :class="marginClass(row)">{{ formatMargin(rowMargin(row)) }}</span>
              </td>
              <td>
                <span class="admin-badge" :class="row.isEstimated ? 'admin-badge-estimated' : 'admin-badge-exact'">
                  {{ row.isEstimated ? 'Estimated' : 'Exact' }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="admin-settings-actions">
        <button type="button" class="btn btn-primary" :disabled="saving" @click="save">
          {{ saving ? 'Saving…' : 'Save costs' }}
        </button>
        <button
          v-if="estimatedCount"
          type="button"
          class="btn btn-ghost"
          :disabled="saving"
          @click="markAllExact"
        >
          Mark all as exact
        </button>
        <span class="admin-hint">Changing a row marks it as an exact cost. Untouched estimated rows stay estimated.</span>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { formatMargin } from '#shared/utils/profit'
import { formatPrice } from '~/data/products'

definePageMeta({ layout: 'admin' })

interface CostApiRow {
  product: string
  size: string
  productName: string
  sizeLabel: string
  price: number
  unitCost: number
  isEstimated: boolean
  marginPct: number | null
}

interface CostRow extends CostApiRow {
  /** Value received from the server; used to detect an actual edit. */
  originalUnitCost: number
}

const toast = useToast()
const saving = ref(false)
const rows = ref<CostRow[]>([])

const { data } = await useFetch<{ costs: CostApiRow[] }>('/api/admin/settings/costs', {
  server: false,
})

function applyCosts(costs: CostApiRow[]) {
  rows.value = costs.map((row) => ({ ...row, originalUnitCost: row.unitCost }))
}

watch(data, (value) => {
  if (value) applyCosts(value.costs)
}, { immediate: true })

const estimatedCount = computed(() => rows.value.filter((row) => row.isEstimated).length)

function markAllExact() {
  rows.value = rows.value.map((row) => ({ ...row, isEstimated: false }))
}

function rowMargin(row: CostRow): number | null {
  if (!row.price) return null
  return Math.round(((row.price - row.unitCost) / row.price) * 1000) / 10
}

function marginClass(row: CostRow): string {
  const margin = rowMargin(row)
  if (margin === null) return ''
  return margin < 0 ? 'profit-negative' : 'profit-positive'
}

async function save() {
  saving.value = true
  try {
    const result = await $fetch<{ costs: CostApiRow[] }>('/api/admin/settings/costs', {
      method: 'PUT',
      body: {
        costs: rows.value.map((row) => ({
          product: row.product,
          size: row.size,
          unitCost: Number(row.unitCost),
          // Keep the placeholder flag unless this row was actually edited.
          isEstimated: row.isEstimated && row.unitCost === row.originalUnitCost,
        })),
      },
    })
    applyCosts(result.costs)
    toast.show('Product costs saved')
  } catch (e: any) {
    toast.show(e?.data?.statusMessage || 'Failed to save costs', 4000)
  } finally {
    saving.value = false
  }
}

useSeoMeta({
  title: 'Settings | Organic Aprico Admin',
  robots: 'noindex, nofollow',
})
</script>

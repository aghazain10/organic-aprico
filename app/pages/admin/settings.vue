<template>
  <div>
    <div class="admin-page-head">
      <div>
        <h1>Settings</h1>
        <p class="admin-page-sub">Product costs and consistent marketing links.</p>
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

      <p v-if="estimatedCount" class="admin-hint">
        {{ estimatedCount }} row{{ estimatedCount === 1 ? '' : 's' }} still use the 20% placeholder.
        Replace them with exact costs and save. The free 30 ml gift needs its real cost too.
      </p>
      <p v-else class="admin-hint">
        All product costs are marked exact. New orders snapshot these values, so historical profit stays fixed.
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

    <section class="admin-card">
      <div class="admin-card-head">
        <div>
          <h2>UTM link builder</h2>
          <p class="admin-card-sub">
            Paste the generated URL as the final URL in Meta, Google or TikTok Ads. The dashboard stores these
            parameters on every order and shows the source on the order page.
          </p>
        </div>
      </div>

      <div class="admin-utm-grid">
        <div class="admin-field admin-utm-wide">
          <label for="utm-destination">Destination URL</label>
          <input id="utm-destination" v-model="utm.destination" type="url" placeholder="https://organicaprico.com/products/shilajit">
        </div>

        <div class="admin-field">
          <label for="utm-source">Source</label>
          <select id="utm-source" v-model="utm.source">
            <option value="facebook">facebook</option>
            <option value="instagram">instagram</option>
            <option value="google">google</option>
            <option value="tiktok">tiktok</option>
            <option value="youtube">youtube</option>
            <option value="whatsapp">whatsapp</option>
            <option value="email">email</option>
            <option value="other">other</option>
          </select>
        </div>

        <div class="admin-field">
          <label for="utm-medium">Medium</label>
          <select id="utm-medium" v-model="utm.medium">
            <option value="paid_social">paid_social</option>
            <option value="cpc">cpc</option>
            <option value="paid_search">paid_search</option>
            <option value="email">email</option>
            <option value="organic_social">organic_social</option>
            <option value="referral">referral</option>
            <option value="other">other</option>
          </select>
        </div>

        <div class="admin-field">
          <label for="utm-campaign">Campaign</label>
          <input id="utm-campaign" v-model="utm.campaign" type="text" placeholder="ramadan_resin">
        </div>

        <div class="admin-field">
          <label for="utm-content">Content <span class="admin-optional">(optional)</span></label>
          <input id="utm-content" v-model="utm.content" type="text" placeholder="video_1">
        </div>
      </div>

      <div class="admin-utm-preview">
        <code>{{ utmUrl || 'Enter a valid destination URL' }}</code>
        <button type="button" class="btn btn-primary" :disabled="!utmUrl" @click="copyUtm">
          Copy link
        </button>
      </div>

      <p class="admin-hint">
        Convention: lowercase, underscores, no spaces. Use the same campaign name as in Ads Manager.
        Example: <code>utm_source=facebook&amp;utm_medium=paid_social&amp;utm_campaign=ramadan_resin&amp;utm_content=video_1</code>
      </p>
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

const utm = reactive({
  destination: 'https://organicaprico.com/products/shilajit',
  source: 'facebook',
  medium: 'paid_social',
  campaign: '',
  content: '',
})

const utmUrl = computed(() => {
  try {
    const url = new URL(utm.destination)
    url.searchParams.set('utm_source', utm.source)
    url.searchParams.set('utm_medium', utm.medium)
    if (utm.campaign.trim()) url.searchParams.set('utm_campaign', utm.campaign.trim())
    if (utm.content.trim()) url.searchParams.set('utm_content', utm.content.trim())
    return url.toString()
  } catch {
    return ''
  }
})

async function copyUtm() {
  if (!utmUrl.value) {
    toast.show('Enter a valid destination URL')
    return
  }
  try {
    await navigator.clipboard.writeText(utmUrl.value)
    toast.show('UTM link copied')
  } catch {
    toast.show('Could not copy the link')
  }
}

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

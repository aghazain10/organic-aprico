<template>
  <div v-if="order">
    <div class="admin-page-head">
      <div>
        <NuxtLink to="/admin/orders" class="admin-back">
          <AdminIcon name="arrow-left" :size="16" />
          Orders
        </NuxtLink>
        <h1>Order #{{ order.id }}</h1>
        <p class="admin-page-sub">
          {{ formatDate(order.createdAt) }} · {{ paymentLabel }} · {{ itemCount }} {{ itemCount === 1 ? 'item' : 'items' }}
        </p>
      </div>
      <AdminStatusBadge :status="order.status" />
    </div>

    <div class="admin-actions">
      <template v-if="editing">
        <button type="button" class="btn btn-primary" :disabled="savingEdit" @click="saveEdit">
          {{ savingEdit ? 'Saving…' : 'Save changes' }}
        </button>
        <button type="button" class="btn btn-ghost" :disabled="savingEdit" @click="cancelEdit">
          Cancel
        </button>
      </template>
      <template v-else>
        <button
          v-if="canConfirm"
          type="button"
          class="btn btn-primary"
          :disabled="busy"
          @click="confirmOrder"
        >
          <AdminIcon name="check" :size="17" />
          Confirmed on WhatsApp
        </button>
        <a v-if="canConfirm" :href="waConfirmLink" target="_blank" rel="noopener" class="btn btn-ghost">
          WhatsApp customer
        </a>
        <a v-if="canConfirm" :href="`tel:${order.phone}`" class="btn btn-ghost">
          <AdminIcon name="phone" :size="17" />
          Call
        </a>
        <button
          v-if="canUndoConfirm"
          type="button"
          class="btn btn-ghost"
          :disabled="busy"
          @click="undoConfirm"
        >
          <AdminIcon name="undo" :size="17" />
          Undo confirmation
        </button>
        <button
          v-if="canEdit"
          type="button"
          class="btn btn-ghost"
          :disabled="busy"
          @click="startEdit"
        >
          <AdminIcon name="edit" :size="17" />
          Edit order
        </button>
        <button
          v-if="canDeliver"
          type="button"
          class="btn btn-primary"
          :disabled="busy"
          @click="markDelivered"
        >
          <AdminIcon name="package" :size="17" />
          Mark delivered
        </button>
        <button
          v-if="canCancel"
          type="button"
          class="btn btn-ghost btn-danger-ghost"
          :disabled="busy"
          @click="showCancel = !showCancel"
        >
          <AdminIcon name="x" :size="17" />
          Cancel order
        </button>
      </template>
    </div>

    <div v-if="showCancel && !editing" class="admin-cancel-panel">
      <label for="cancel-reason">Cancellation reason</label>
      <select id="cancel-reason" v-model="cancelReason" class="admin-status-select">
        <option v-for="reason in ORDER_CANCEL_REASONS" :key="reason.value" :value="reason.value">
          {{ reason.label }}
        </option>
      </select>
      <button type="button" class="btn btn-primary" :disabled="busy" @click="cancelOrder">
        Confirm cancellation
      </button>
      <button type="button" class="btn btn-ghost" @click="showCancel = false">
        Keep order
      </button>
    </div>

    <section v-if="editing" class="admin-card admin-edit-card">
      <div class="admin-card-head">
        <div>
          <h2>Edit order</h2>
          <p class="admin-card-sub">
            Customer, address, payment, notes and items. Prices and totals are recalculated on save.
          </p>
        </div>
        <span class="admin-badge admin-badge-estimated">Before shipping</span>
      </div>

      <div class="admin-form">
        <div class="admin-edit-section">
          <h3>Customer</h3>
          <div class="admin-edit-grid">
            <div class="admin-field">
              <label for="edit-name">Name</label>
              <input id="edit-name" v-model="draft.name" type="text" required>
            </div>
            <div class="admin-field">
              <label for="edit-email">Email <span class="admin-optional">(optional)</span></label>
              <input id="edit-email" v-model="draft.email" type="email">
            </div>
            <div class="admin-field">
              <label for="edit-phone">Phone</label>
              <input id="edit-phone" v-model="draft.phone" type="tel" required>
            </div>
            <div class="admin-field">
              <label for="edit-payment">Payment method</label>
              <select id="edit-payment" v-model="draft.paymentMethod">
                <option value="cod" :disabled="!isDraftPakistan">Cash on delivery</option>
                <option value="bank_transfer">Bank transfer</option>
              </select>
            </div>
            <div class="admin-field admin-edit-wide">
              <label for="edit-address">Address</label>
              <textarea id="edit-address" v-model="draft.address" rows="2" required />
            </div>
            <div class="admin-field">
              <label for="edit-city">City</label>
              <input
                id="edit-city"
                v-model="draft.city"
                type="text"
                required
                list="edit-pk-city-list"
              >
              <datalist v-if="isDraftPakistan" id="edit-pk-city-list">
                <option v-for="city in PK_CITY_NAMES" :key="city" :value="city" />
              </datalist>
            </div>
            <div class="admin-field">
              <label for="edit-postal">Postal code</label>
              <input id="edit-postal" v-model="draft.postalCode" type="text">
            </div>
            <div class="admin-field">
              <label for="edit-country">Country</label>
              <input
                id="edit-country"
                v-model="draft.country"
                type="text"
                required
                @change="onDraftCountryChange"
              >
            </div>
            <div class="admin-field admin-edit-wide">
              <label for="edit-notes">Customer notes</label>
              <textarea id="edit-notes" v-model="draft.notes" rows="2" />
            </div>
          </div>
          <p v-if="!isDraftPakistan" class="admin-hint">
            Cash on delivery is Pakistan-only, so this order is set to bank transfer.
          </p>
        </div>

        <div class="admin-edit-section">
          <div class="admin-edit-section-head">
            <h3>Items</h3>
            <button type="button" class="text-link" @click="addDraftItem">+ Add item</button>
          </div>

          <div v-if="draftItems.length" class="admin-item-editor">
            <div v-for="(item, i) in draftItems" :key="i" class="admin-item-edit-row">
              <select
                v-model="item.product"
                :aria-label="`Product for item ${i + 1}`"
                @change="onDraftProductChange(item)"
              >
                <option v-for="product in PRODUCTS" :key="product.key" :value="product.key">
                  {{ product.name }}
                </option>
              </select>
              <select v-model="item.size" :aria-label="`Variant for item ${i + 1}`">
                <option v-for="size in sizesFor(item.product)" :key="size.id" :value="size.id">
                  {{ size.label }} · {{ formatPrice(size.price) }}
                </option>
              </select>
              <input
                v-model.number="item.qty"
                type="number"
                min="1"
                max="99"
                :aria-label="`Quantity for item ${i + 1}`"
              >
              <span class="admin-item-edit-price">
                {{ formatPrice(variantPrice(item.product, item.size) * (Number(item.qty) || 0)) }}
              </span>
              <button type="button" class="text-link admin-item-remove" @click="removeDraftItem(i)">
                Remove
              </button>
            </div>
          </div>
          <p v-else class="admin-hint">Add at least one item.</p>
          <p class="admin-hint">
            The free 30 ml gift is re-applied automatically based on the items and current promotion.
          </p>
        </div>

        <dl class="admin-totals admin-edit-totals">
          <div>
            <dt>Subtotal</dt>
            <dd>{{ formatPrice(draftSubtotal) }}</dd>
          </div>
          <div>
            <dt>Shipping charged</dt>
            <dd>{{ formatPrice(draftShipping) }}</dd>
          </div>
          <div class="admin-totals-total">
            <dt>Total</dt>
            <dd>{{ formatPrice(draftTotal) }}</dd>
          </div>
        </dl>

        <div class="admin-edit-actions">
          <button type="button" class="btn btn-primary" :disabled="savingEdit" @click="saveEdit">
            {{ savingEdit ? 'Saving…' : 'Save changes' }}
          </button>
          <button type="button" class="btn btn-ghost" :disabled="savingEdit" @click="cancelEdit">
            Cancel
          </button>
        </div>
      </div>
    </section>

    <div v-else class="admin-order-grid">
      <div class="admin-order-main">
        <section class="admin-card admin-items-card">
          <div class="admin-card-head">
            <h2>Items</h2>
            <span class="admin-count">{{ itemCount }} {{ itemCount === 1 ? 'item' : 'items' }}</span>
          </div>
          <ul class="order-items">
            <li v-for="(item, i) in orderItems" :key="i" class="order-item">
              <span class="order-item-thumb" aria-hidden="true">
                <AdminIcon name="package" :size="20" />
              </span>
              <div class="order-item-info">
                <span class="order-item-name">
                  {{ productName(item.product) }}
                  <em v-if="item.gift" class="order-item-gift">Free gift</em>
                </span>
                <span class="order-item-meta">
                  <template v-if="item.gift">Free gift · Qty {{ item.qty }}</template>
                  <template v-else>{{ item.size }} · Qty {{ item.qty }} · {{ formatPrice(item.price) }} each</template>
                </span>
              </div>
              <span class="order-item-total" :class="{ 'is-gift': item.gift }">
                {{ item.gift ? 'FREE' : formatPrice(item.price * item.qty) }}
              </span>
            </li>
          </ul>
          <dl class="admin-totals">
            <div>
              <dt>Subtotal</dt>
              <dd>{{ formatPrice(order.subtotal) }}</dd>
            </div>
            <div>
              <dt>Shipping charged</dt>
              <dd>{{ formatPrice(order.shippingCharged) }}</dd>
            </div>
            <div class="admin-totals-total">
              <dt>Total</dt>
              <dd>{{ formatPrice(order.total) }}</dd>
            </div>
          </dl>
        </section>

        <section class="admin-card admin-fulfilment-card">
          <div class="admin-card-head">
            <div>
              <h2>Fulfilment</h2>
              <p class="admin-card-sub">Saving tracking moves this order to shipped.</p>
            </div>
          </div>

          <div v-if="order.status === 'cancelled'" class="admin-hint">
            This order is cancelled. Tracking cannot be added.
          </div>

          <form v-else class="admin-form" @submit.prevent="saveTracking">
            <div class="admin-field">
              <label for="tracking-number">Tracking number</label>
              <input
                id="tracking-number"
                v-model="trackingNumber"
                type="text"
                autocomplete="off"
                placeholder="e.g. 123456789"
                required
              >
            </div>

            <div class="admin-field">
              <label for="courier">Courier</label>
              <select id="courier" v-model="courier">
                <option value="postex">Postex</option>
                <option value="lahore_rider">Lahore same-day rider</option>
                <option value="dhl">DHL</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div class="admin-field">
              <label for="delivery-extra">Extra COD / delivery deficit</label>
              <input
                id="delivery-extra"
                v-model="deliveryExtra"
                type="number"
                step="1"
                placeholder="e.g. 100"
              >
              <span class="admin-hint">
                Postex charged Rs 350 and the customer paid Rs 250 → enter <strong>100</strong>.
                Enter a negative number if Postex charged less than Rs 250.
              </span>
              <span v-if="postexCharge != null" class="admin-hint">
                Full Postex charge: <strong>{{ formatPrice(postexCharge) }}</strong>
              </span>
            </div>

            <div class="admin-field">
              <label for="tracking-url">Tracking link <span class="admin-optional">(optional)</span></label>
              <input
                id="tracking-url"
                v-model="trackingUrl"
                type="url"
                autocomplete="off"
                placeholder="https://…"
              >
            </div>

            <button type="submit" class="btn btn-primary" :disabled="savingTracking">
              <AdminIcon name="truck" :size="17" />
              {{ savingTracking ? 'Saving…' : (order.trackingNumber ? 'Update tracking' : 'Save tracking & email customer') }}
            </button>
          </form>

          <div class="admin-email-status">
            <div>
              <span class="admin-label">Tracking email</span>
              <strong>{{ emailStatus }}</strong>
            </div>
            <div class="admin-email-actions">
              <button
                v-if="order.status !== 'cancelled' && order.trackingNumber && order.email"
                type="button"
                class="text-link"
                :disabled="busy"
                @click="resendTracking"
              >
                {{ order.trackingEmailSentAt ? 'Resend email' : 'Send tracking email' }}
              </button>
              <a
                v-if="order.trackingNumber"
                :href="waTrackingLink"
                target="_blank"
                rel="noopener"
                class="text-link"
              >
                Send on WhatsApp
              </a>
            </div>
          </div>
        </section>
      </div>

      <div class="admin-order-side">
        <section class="admin-card admin-customer-card">
          <div class="admin-card-head">
            <h2>Customer</h2>
          </div>
          <div class="admin-customer">
            <span class="admin-avatar" aria-hidden="true">{{ initials }}</span>
            <div class="admin-customer-copy">
              <strong>{{ order.name }}</strong>
              <span>{{ order.city }}, {{ order.country }}</span>
            </div>
          </div>
          <ul class="admin-contact">
            <li v-if="order.email">
              <a :href="`mailto:${order.email}`">
                <AdminIcon name="mail" :size="17" />
                <span>{{ order.email }}</span>
              </a>
            </li>
            <li>
              <a :href="`tel:${order.phone}`">
                <AdminIcon name="phone" :size="17" />
                <span>{{ order.phone }}</span>
              </a>
            </li>
            <li>
              <a :href="waLink(order.phone)" target="_blank" rel="noopener">
                <AdminIcon name="phone" :size="17" />
                <span>WhatsApp</span>
              </a>
            </li>
          </ul>
          <div class="admin-address">
            <span class="admin-label">Shipping address</span>
            <address>
              <template v-if="order.address">{{ order.address }}<br></template>
              {{ order.city }}<template v-if="order.postalCode">, {{ order.postalCode }}</template><br>
              {{ order.country }}
            </address>
          </div>
          <div v-if="order.notes" class="admin-address">
            <span class="admin-label">Customer notes</span>
            <p class="admin-note">{{ order.notes }}</p>
          </div>
        </section>

        <section class="admin-card admin-source-card">
          <div class="admin-card-head">
            <div>
              <h2>Source</h2>
              <p class="admin-card-sub">Where this order came from.</p>
            </div>
            <span v-if="source?.isPaid" class="admin-badge admin-badge-source">Paid</span>
          </div>

          <div class="admin-source-main">
            <strong>{{ source?.label || 'Direct' }}</strong>
            <span v-if="source?.medium">{{ source.medium }}</span>
          </div>

          <dl class="admin-dl">
            <div v-if="source?.campaign">
              <dt>Campaign</dt>
              <dd>{{ source.campaign }}</dd>
            </div>
            <div v-if="source?.content">
              <dt>Content</dt>
              <dd>{{ source.content }}</dd>
            </div>
            <div v-if="source?.term">
              <dt>Term</dt>
              <dd>{{ source.term }}</dd>
            </div>
            <div v-if="source?.referrerHost">
              <dt>Referrer</dt>
              <dd>{{ source.referrerHost }}</dd>
            </div>
            <div v-if="source?.landingPage">
              <dt>Landing page</dt>
              <dd>{{ source.landingPage }}</dd>
            </div>
            <div v-if="source?.clickId">
              <dt>Click ID</dt>
              <dd>{{ source.clickId }}</dd>
            </div>
            <div v-if="source?.hearAboutUs">
              <dt>Customer said</dt>
              <dd>{{ source.hearAboutUs }}</dd>
            </div>
            <div>
              <dt>Order source</dt>
              <dd>{{ orderSourceLabel }}</dd>
            </div>
          </dl>

          <p v-if="!source?.hasAttribution" class="admin-hint">
            No UTM parameters captured. The customer arrived directly or from an untagged link.
          </p>
        </section>

        <section class="admin-card admin-timeline-card">
          <div class="admin-card-head">
            <h2>Timeline</h2>
          </div>
          <ul v-if="order.events?.length" class="admin-timeline">
            <li v-for="event in order.events" :key="event.id" class="admin-timeline-item">
              <span class="admin-timeline-dot" :class="`event-${event.type}`" aria-hidden="true" />
              <div>
                <p>{{ event.message }}</p>
                <small>{{ formatDate(event.createdAt) }}</small>
              </div>
            </li>
          </ul>
          <p v-else class="admin-hint">No activity yet.</p>
        </section>

        <section class="admin-card admin-notes-card">
          <div class="admin-card-head">
            <h2>Internal notes</h2>
          </div>
          <form class="admin-form" @submit.prevent="saveNotes">
            <div class="admin-field">
              <textarea v-model="internalNotes" rows="3" placeholder="Only visible to staff" />
            </div>
            <button type="submit" class="btn btn-ghost" :disabled="savingNotes">
              {{ savingNotes ? 'Saving…' : 'Save notes' }}
            </button>
          </form>
        </section>
      </div>
    </div>
  </div>

  <div v-else-if="error" class="admin-card admin-empty">
    <p>{{ error.data?.statusMessage || 'Order not found.' }}</p>
    <NuxtLink to="/admin/orders" class="btn btn-ghost">Back to orders</NuxtLink>
  </div>

  <div v-else class="admin-card admin-empty">
    <p>Loading order…</p>
  </div>
</template>

<script setup lang="ts">
import type { AdminOrder, OrderItem } from '#shared/utils/order'
import { ORDER_CANCEL_REASONS } from '#shared/utils/order'
import { orderSourceSummary } from '#shared/utils/source'
import { PK_CITY_NAMES } from '#shared/utils/locations'
import { isPakistan, shippingFor } from '#shared/utils/shipping'
import { PRODUCTS, formatPrice } from '~/data/products'

definePageMeta({ layout: 'admin' })

const route = useRoute()
const id = String(route.params.id)
const toast = useToast()

const { data: order, error, refresh } = await useFetch<AdminOrder>(`/api/admin/orders/${id}`, {
  server: false,
})

const busy = ref(false)
const savingTracking = ref(false)
const savingNotes = ref(false)
const showCancel = ref(false)
const cancelReason = ref<string>('customer_cancelled')

const trackingNumber = ref('')
const trackingUrl = ref('')
const courier = ref('postex')
const deliveryExtra = ref<string | number>('')
const internalNotes = ref('')

const editing = ref(false)
const savingEdit = ref(false)
const draft = reactive({
  name: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  country: 'Pakistan',
  postalCode: '',
  paymentMethod: 'cod' as 'cod' | 'bank_transfer',
  notes: '',
})
const draftItems = ref<Array<{ product: string; size: string; qty: number }>>([])

watch(order, (value) => {
  if (!value) return
  trackingNumber.value = value.trackingNumber || ''
  trackingUrl.value = value.trackingUrl || ''
  courier.value = value.courier || 'postex'
  deliveryExtra.value = value.deliveryExtra == null ? '' : String(value.deliveryExtra)
  internalNotes.value = value.internalNotes || ''
}, { immediate: true })

const orderItems = computed<OrderItem[]>(() => {
  const items = order.value?.items
  return Array.isArray(items) ? (items as OrderItem[]) : []
})

const itemCount = computed(() => orderItems.value.reduce((sum, item) => sum + item.qty, 0))
const canEdit = computed(() => ['pending', 'confirmed'].includes(order.value?.status ?? ''))
const isDraftPakistan = computed(() => isPakistan(draft.country))
const draftSubtotal = computed(() =>
  draftItems.value.reduce(
    (sum, item) => sum + variantPrice(item.product, item.size) * (Number(item.qty) || 0),
    0,
  ),
)
const draftShipping = computed(() => shippingFor(draft.country, draft.city))
const draftTotal = computed(() => draftSubtotal.value + draftShipping.value)
const source = computed(() => (order.value ? orderSourceSummary(order.value) : null))
const orderSourceLabel = computed(() => {
  const value = order.value?.orderSource || 'website'
  return value.charAt(0).toUpperCase() + value.slice(1)
})

const postexCharge = computed(() => {
  const raw = deliveryExtra.value
  if (!order.value || raw === '' || raw === null || raw === undefined) return null
  const extra = Number(raw)
  if (!Number.isFinite(extra)) return null
  return order.value.shippingCharged + Math.round(extra)
})

const canConfirm = computed(() => order.value?.status === 'pending')
const canUndoConfirm = computed(() => order.value?.status === 'confirmed')
const canDeliver = computed(() => order.value?.status === 'shipped')
const canCancel = computed(() =>
  ['pending', 'confirmed', 'shipped'].includes(order.value?.status ?? ''),
)

const emailStatus = computed(() => {
  if (!order.value) return '—'
  if (!order.value.email) return 'No email on file — use WhatsApp'
  if (order.value.trackingEmailSentAt) return `Sent ${formatDate(order.value.trackingEmailSentAt)}`
  if (order.value.trackingNumber) return 'Not sent'
  return 'Will send when tracking is saved'
})

const paymentLabel = computed(() =>
  order.value?.paymentMethod === 'bank_transfer' ? 'Bank transfer' : 'Cash on delivery',
)

const initials = computed(() => {
  const parts = order.value?.name.trim().split(/\s+/).filter(Boolean) ?? []
  if (!parts.length) return '?'
  return (parts[0][0] + (parts[1]?.[0] ?? '')).toUpperCase()
})

const waConfirmLink = computed(() => {
  if (!order.value) return '#'
  const message = `Hi ${order.value.name}, this is Organic Aprico. We're confirming your order #${order.value.id} (${formatPrice(order.value.total)} ${paymentLabel.value}). Please confirm your delivery address so we can dispatch it.`
  return waLink(order.value.phone, message)
})

const waTrackingLink = computed(() => {
  if (!order.value?.trackingNumber) return '#'
  const message = `Hi ${order.value.name}, your Organic Aprico order #${order.value.id} has been shipped. Tracking number: ${order.value.trackingNumber}.${order.value.trackingUrl ? ` Track here: ${order.value.trackingUrl}` : ''}`
  return waLink(order.value.phone, message)
})

function productName(key: string): string {
  return PRODUCTS.find((product) => product.key === key)?.name || key
}

function formatDate(value: string | Date): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleString('en-PK', {
    timeZone: 'Asia/Karachi',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function waLink(phone: string, message?: string): string {
  let digits = phone.replace(/\D/g, '')
  if (digits.startsWith('0')) digits = `92${digits.slice(1)}`
  const text = message ? `?text=${encodeURIComponent(message)}` : ''
  return `https://wa.me/${digits}${text}`
}

function sizesFor(productKey: string) {
  return PRODUCTS.find((product) => product.key === productKey)?.sizes ?? []
}

function variantPrice(productKey: string, sizeId: string): number {
  return PRODUCTS
    .find((product) => product.key === productKey)
    ?.sizes.find((size) => size.id === sizeId)
    ?.price ?? 0
}

function addDraftItem() {
  const product = PRODUCTS[0]
  if (!product) return
  draftItems.value.push({
    product: product.key,
    size: product.defaultSize,
    qty: 1,
  })
}

function removeDraftItem(index: number) {
  draftItems.value.splice(index, 1)
}

function onDraftProductChange(item: { product: string; size: string; qty: number }) {
  const product = PRODUCTS.find((candidate) => candidate.key === item.product)
  item.size = product?.defaultSize || product?.sizes[0]?.id || ''
}

function onDraftCountryChange() {
  if (!isDraftPakistan.value) {
    draft.paymentMethod = 'bank_transfer'
  }
}

function startEdit() {
  if (!order.value) return

  Object.assign(draft, {
    name: order.value.name,
    email: order.value.email || '',
    phone: order.value.phone,
    address: order.value.address || '',
    city: order.value.city,
    country: order.value.country,
    postalCode: order.value.postalCode || '',
    paymentMethod: order.value.paymentMethod === 'bank_transfer' ? 'bank_transfer' : 'cod',
    notes: order.value.notes || '',
  })
  draftItems.value = orderItems.value
    .filter((item) => !item.gift)
    .map((item) => ({ product: item.product, size: item.size, qty: item.qty }))
  showCancel.value = false
  editing.value = true
}

function cancelEdit() {
  editing.value = false
}

async function saveEdit() {
  if (!draftItems.value.length) {
    toast.show('Add at least one item')
    return
  }

  savingEdit.value = true
  try {
    const updated = await $fetch<AdminOrder>(`/api/admin/orders/${id}/edit`, {
      method: 'PATCH',
      body: {
        ...draft,
        items: draftItems.value,
      },
    })
    order.value = updated
    editing.value = false
    await refresh()
    toast.show('Order updated')
  } catch (e: any) {
    toast.show(e?.data?.statusMessage || 'Failed to update order', 5000)
  } finally {
    savingEdit.value = false
  }
}

async function confirmOrder() {
  busy.value = true
  try {
    const updated = await $fetch<AdminOrder>(`/api/admin/orders/${id}/confirm`, {
      method: 'POST',
      body: { via: 'whatsapp' },
    })
    order.value = updated
    await refresh()
    toast.show('Order confirmed')
  } catch (e: any) {
    toast.show(e?.data?.statusMessage || 'Failed to confirm order')
  } finally {
    busy.value = false
  }
}

async function undoConfirm() {
  if (typeof window !== 'undefined' && !window.confirm('Move this order back to pending?')) {
    return
  }

  busy.value = true
  try {
    const updated = await $fetch<AdminOrder>(`/api/admin/orders/${id}/unconfirm`, {
      method: 'POST',
    })
    order.value = updated
    await refresh()
    toast.show('Order moved back to pending')
  } catch (e: any) {
    toast.show(e?.data?.statusMessage || 'Failed to undo confirmation')
  } finally {
    busy.value = false
  }
}

async function saveTracking() {
  if (!trackingNumber.value.trim()) {
    toast.show('Enter a tracking number first')
    return
  }

  // Vue casts <input type="number"> values to a number, so handle both a
  // number and an empty string here.
  const rawExtra = deliveryExtra.value
  const extraRaw = rawExtra === '' || rawExtra === null || rawExtra === undefined
    ? ''
    : String(rawExtra).trim()
  const extraValue = extraRaw === '' ? null : Math.round(Number(extraRaw))
  if (extraValue !== null && !Number.isFinite(extraValue)) {
    toast.show('Extra delivery charge must be a number')
    return
  }

  savingTracking.value = true
  try {
    const result = await $fetch<{
      order: AdminOrder
      email: { ok: boolean; reason?: string; error?: string }
    }>(`/api/admin/orders/${id}/tracking`, {
      method: 'POST',
      body: {
        trackingNumber: trackingNumber.value.trim(),
        trackingUrl: trackingUrl.value.trim() || null,
        courier: courier.value,
        deliveryExtra: extraValue,
      },
    })

    order.value = result.order
    await refresh()

    if (result.email.ok) {
      toast.show(result.email.reason === 'already_sent'
        ? 'Tracking updated. Email was already sent earlier.'
        : 'Tracking saved and email sent')
    } else if (result.email.reason === 'no_email') {
      toast.show('Tracking saved. No email on file — use WhatsApp.', 4000)
    } else {
      toast.show(`Tracking saved, but email failed: ${result.email.error || 'unknown error'}`, 5000)
    }
  } catch (e: any) {
    toast.show(e?.data?.statusMessage || 'Failed to save tracking')
  } finally {
    savingTracking.value = false
  }
}

async function resendTracking() {
  busy.value = true
  try {
    const result = await $fetch<{ ok: boolean; error?: string; order?: AdminOrder }>(
      `/api/admin/orders/${id}/tracking/resend`,
      { method: 'POST' },
    )
    if (!result.ok) {
      toast.show(result.error || 'Failed to send email', 4000)
      return
    }
    await refresh()
    toast.show('Tracking email re-sent')
  } catch (e: any) {
    toast.show(e?.data?.statusMessage || 'Failed to send email')
  } finally {
    busy.value = false
  }
}

async function markDelivered() {
  if (typeof window !== 'undefined' && !window.confirm('Mark this order as delivered? This realises its profit.')) {
    return
  }
  busy.value = true
  try {
    const updated = await $fetch<AdminOrder>(`/api/admin/orders/${id}/deliver`, { method: 'POST' })
    order.value = updated
    await refresh()
    toast.show('Order marked delivered')
  } catch (e: any) {
    toast.show(e?.data?.statusMessage || 'Failed to mark delivered')
  } finally {
    busy.value = false
  }
}

async function cancelOrder() {
  busy.value = true
  try {
    const updated = await $fetch<AdminOrder>(`/api/admin/orders/${id}/cancel`, {
      method: 'POST',
      body: { reason: cancelReason.value },
    })
    order.value = updated
    showCancel.value = false
    await refresh()
    toast.show('Order cancelled')
  } catch (e: any) {
    toast.show(e?.data?.statusMessage || 'Failed to cancel order')
  } finally {
    busy.value = false
  }
}

async function saveNotes() {
  savingNotes.value = true
  try {
    const updated = await $fetch<AdminOrder>(`/api/admin/orders/${id}`, {
      method: 'PATCH',
      body: { internalNotes: internalNotes.value || null },
    })
    order.value = updated
    await refresh()
    toast.show('Internal notes saved')
  } catch (e: any) {
    toast.show(e?.data?.statusMessage || 'Failed to save notes')
  } finally {
    savingNotes.value = false
  }
}

useSeoMeta({
  title: computed(() => `Order ${id} | Organic Aprico Admin`),
  robots: 'noindex, nofollow',
})
</script>

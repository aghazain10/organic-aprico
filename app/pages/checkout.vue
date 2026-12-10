<template>
  <div>
    <SvgGradients />
    <div class="checkout-wrap wrap">
      <NuxtLink to="/" class="checkout-back">&larr; Back to shop</NuxtLink>

      <div v-if="orderPlaced" class="checkout-success">
        <h1>Order placed</h1>
        <p class="success-id">Order ID: <strong>{{ orderId }}</strong></p>

        <div v-if="form.paymentMethod === 'bank_transfer'" class="bank-details">
          <h2>Bank transfer</h2>
          <p>Thank you for your purchase. You will receive our bank details on WhatsApp.</p>
          <a
            class="btn btn-gold btn-block"
            :href="whatsappLink"
            target="_blank"
            rel="noopener"
          >
            Chat with us on WhatsApp
          </a>
        </div>

        <div v-else class="cod-note">
          <h2>Cash on delivery</h2>
          <p v-if="isLahoreDelivery">Your same-day Lahore order is confirmed. Open the parcel, check the jar and lab report, then pay the rider.</p>
          <p v-else>Pay when your order arrives. Please keep the exact amount ready.</p>
          <p v-if="isLahoreDelivery" class="muted small">We will call you on WhatsApp to confirm the delivery window.</p>
          <p v-else class="muted small">Delivery in {{ deliveryEstimate }}. You will receive tracking info via email and WhatsApp.</p>
        </div>

        <NuxtLink to="/" class="btn btn-ghost btn-block" style="margin-top: 1rem">
          Continue shopping
        </NuxtLink>
      </div>

      <form v-else class="checkout-form" @submit.prevent="placeOrder">
        <h1>Checkout</h1>

        <div v-if="!items.length" class="checkout-empty">
          <p>Your cart is empty.</p>
          <NuxtLink to="/" class="btn btn-gold">Go back to shop</NuxtLink>
        </div>

        <template v-else>
          <div class="checkout-grid">
            <div class="checkout-fields">
              <h2>Contact information</h2>

              <div class="field">
                <label for="name">Full name</label>
                <input id="name" v-model="form.name" type="text" required placeholder="John Doe">
              </div>
              <div class="field">
                <label for="email">Email <span class="optional">(optional)</span></label>
                <input id="email" v-model="form.email" type="email" placeholder="john@example.com">
              </div>
              <div class="field">
                <label for="phone">Phone number</label>
                <input id="phone" v-model="form.phone" type="tel" required placeholder="+92 300 1234567">
              </div>

              <h2>Shipping address</h2>

              <div class="field">
                <label for="address">Street address</label>
                <input id="address" v-model="form.address" type="text" required placeholder="House #123, Street 4">
              </div>
              <div class="field-row">
                <div class="field">
                  <label for="city">City</label>
                  <input
                    id="city"
                    v-model="form.city"
                    type="text"
                    required
                    placeholder="Lahore"
                    list="pk-city-list"
                    autocomplete="address-level2"
                  >
                  <datalist v-if="isPakistanCountry" id="pk-city-list">
                    <option v-for="city in PK_CITY_NAMES" :key="city" :value="city" />
                  </datalist>
                </div>
                <div class="field">
                  <label for="postal">Postal code</label>
                  <input id="postal" v-model="form.postalCode" type="text" placeholder="54000">
                </div>
              </div>
              <div class="field">
                <label for="country">Country</label>
                <input id="country" v-model="form.country" type="text" required placeholder="Pakistan">
              </div>

              <h2>Payment method</h2>

              <div class="payment-options">
                <label v-if="isPakistanCountry" class="payment-option" :class="{ active: form.paymentMethod === 'cod' }">
                  <input v-model="form.paymentMethod" type="radio" name="payment" value="cod">
                  <span class="payment-label">
                    <strong>Cash on delivery</strong>
                    <span v-if="isLahoreDelivery">Same-day in Lahore &mdash; open the parcel, inspect it, then pay</span>
                    <span v-else>Pay when your order arrives (Pakistan only)</span>
                  </span>
                </label>
                <label class="payment-option" :class="{ active: form.paymentMethod === 'bank_transfer' }">
                  <input v-model="form.paymentMethod" type="radio" name="payment" value="bank_transfer">
                  <span class="payment-label">
                    <strong>Bank transfer</strong>
                    <span>Transfer to our bank account (required outside Pakistan)</span>
                  </span>
                </label>
              </div>
              <p v-if="!isPakistanCountry" class="muted small">Cash on delivery is available in Pakistan only. International orders are pre-paid by bank transfer.</p>
              <p v-if="isLahoreDelivery" class="lahore-checkout-note">
                <strong>Same-day delivery in Lahore.</strong> We confirm your delivery window on WhatsApp. Open the parcel, check the jar, batch code and lab report, then pay the rider.
              </p>

              <div class="field">
                <label for="notes">Order notes (optional)</label>
                <textarea id="notes" v-model="form.notes" rows="3" placeholder="Any special instructions?" />
              </div>

              <div class="field">
                <label for="hear-about">How did you hear about us? <span class="optional">(optional)</span></label>
                <select id="hear-about" v-model="form.hearAboutUs">
                  <option value="">Select one</option>
                  <option v-for="option in HEAR_ABOUT_US_OPTIONS" :key="option.value" :value="option.value">
                    {{ option.label }}
                  </option>
                </select>
              </div>
            </div>

            <div class="checkout-summary">
              <h2>Order summary</h2>
              <div class="summary-items">
                <div v-for="item in items" :key="item.product + item.size" class="summary-item">
                  <div>
                    <span class="summary-name">{{ getItemName(item.product) }}</span>
                    <span class="summary-variant">{{ getVariantLabel(item.product, item.size) }} &times; {{ item.qty }}</span>
                  </div>
                  <span class="summary-price">{{ formatPrice(getVariantPrice(item.product, item.size) * item.qty) }}</span>
                </div>
                <div v-if="hasGift" class="summary-item summary-gift">
                  <div>
                    <span class="summary-name">Shilajit Drops 30 ml</span>
                    <span class="summary-variant">Free gift · {{ formatPrice(giftValue) }} value · Qty 1</span>
                  </div>
                  <span class="summary-gift-price">FREE</span>
                </div>
              </div>
              <p v-if="hasGift" class="summary-gift-note">Free gift included automatically. No code needed.</p>
              <div class="summary-row summary-subtotal">
                <span>Subtotal</span>
                <strong>{{ formatPrice(total) }}</strong>
              </div>
              <div class="summary-row summary-shipping">
                <span>{{ isLahoreDelivery ? 'Same-day delivery (Lahore)' : shipping ? 'Shipping (Pakistan)' : 'Shipping' }}</span>
                <strong>{{ formatPrice(shipping) }}</strong>
              </div>
              <div class="summary-row summary-delivery">
                <span>Delivery</span>
                <strong>{{ deliveryEstimate }}</strong>
              </div>
              <div class="summary-row summary-total">
                <span>Total</span>
                <strong>{{ formatPrice(grandTotal) }}</strong>
              </div>
              <p v-if="isLahoreDelivery" class="muted small"><strong>Lahore same-day:</strong> we confirm your slot on WhatsApp. Open the parcel, inspect the jar and lab report, then pay the rider. 3-day return window applies.</p>
              <p v-else-if="shipping" class="muted small">{{ deliveryEstimate }} via Postex. 3-day return window applies.</p>
              <p v-else class="muted small">Shipping for orders outside Pakistan is confirmed after order. 3-day return window applies.</p>
              <button
                type="submit"
                class="btn btn-gold btn-block"
                :disabled="loading"
              >
                {{ loading ? 'Placing order...' : 'Place order' }}
              </button>
              <p v-if="error" class="checkout-error">{{ error }}</p>
            </div>
          </div>
        </template>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { deliveryEstimateFor, shippingFor, isPakistan, isLahoreCity } from '#shared/utils/shipping'
import { HEAR_ABOUT_US_OPTIONS, PK_CITY_NAMES } from '#shared/utils/locations'
import { trackBeginCheckout, trackPurchase } from '~/utils/analytics'
import { getStoredAttribution } from '~/utils/attribution'

const { items, total, clear, hasGift, giftValue, getItemName, getVariantLabel, getVariantPrice, formatPrice } = useCart()

const form = reactive({
  name: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  country: 'Pakistan',
  postalCode: '',
  paymentMethod: 'cod' as 'cod' | 'bank_transfer',
  notes: '',
  hearAboutUs: '',
})

onMounted(() => {
  if (!items.value.length) return
  trackBeginCheckout(items.value, shipping.value, form.paymentMethod)
})

const loading = ref(false)
const error = ref('')
const orderPlaced = ref(false)
const orderId = ref<number | null>(null)

const isPakistanCountry = computed(() => isPakistan(form.country))
const isLahoreDelivery = computed(() => isPakistanCountry.value && isLahoreCity(form.city))
const shipping = computed(() => shippingFor(form.country, form.city))
const deliveryEstimate = computed(() => deliveryEstimateFor(form.country, form.city))
const grandTotal = computed(() => total.value + shipping.value)
watch(isPakistanCountry, (pk) => { if (!pk) form.paymentMethod = 'bank_transfer' })

const whatsappMessage = ref('')

const whatsappLink = computed(() => {
  return `https://wa.me/923311116915?text=${encodeURIComponent(whatsappMessage.value)}`
})

async function placeOrder() {
  loading.value = true
  error.value = ''

  try {
    const result = await $fetch<{ success: boolean; orderId: number }>('/api/orders', {
      method: 'POST',
      body: {
        name: form.name,
        email: form.email,
        phone: form.phone,
        address: form.address,
        city: form.city,
        country: form.country,
        postalCode: form.postalCode || undefined,
        paymentMethod: form.paymentMethod,
        notes: form.notes || undefined,
        hearAboutUs: form.hearAboutUs || undefined,
        attribution: getStoredAttribution(),
        items: items.value.map((i) => ({
          product: i.product,
          size: i.size,
          qty: i.qty,
          price: getVariantPrice(i.product, i.size),
        })),
        total: grandTotal.value,
      },
    })

    const lines = items.value.map((i) =>
      `- ${getItemName(i.product)} ${getVariantLabel(i.product, i.size)} x ${i.qty} = ${formatPrice(getVariantPrice(i.product, i.size) * i.qty)}`
    )
    if (hasGift.value) lines.push(`- Shilajit Drops 30 ml x 1 = FREE (gift)`)
    const shippingLine = shipping.value > 0 ? `\nShipping: ${formatPrice(shipping.value)}` : ''
    whatsappMessage.value = `Hi Organic Aprico, I placed order ${result.orderId}:\n${lines.join('\n')}${shippingLine}\nTotal: ${formatPrice(grandTotal.value)}\nPayment: ${form.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Bank Transfer'}`

    trackPurchase(result.orderId, items.value, grandTotal.value, shipping.value, form.paymentMethod)
    orderId.value = result.orderId
    orderPlaced.value = true
    clear()
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Something went wrong. Please try again.'
  } finally {
    loading.value = false
  }
}

useSeoMeta({
  title: 'Checkout | Organic Aprico',
  robots: 'noindex, nofollow',
})
</script>

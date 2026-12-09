<template>
  <div
    class="drawer-backdrop"
    :class="{ show: open }"
    :hidden="!open"
    @click="close"
  />
  <aside
    class="drawer"
    :class="{ open }"
    aria-label="Shopping cart"
    :aria-hidden="!open"
    :inert="!open"
  >
    <div class="drawer-head">
      <h2>Your cart</h2>
      <button type="button" class="icon-btn" aria-label="Close cart" @click="close">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M6 6l12 12M18 6L6 18"/>
        </svg>
      </button>
    </div>
    <div class="drawer-items">
      <p v-if="!items.length" class="cart-empty">
        Your cart is empty. Choose a size above to add shilajit.
      </p>
      <CartItem
        v-for="(item, index) in items"
        :key="item.product + item.size"
        :item="item"
        :index="index"
        @update-qty="(d: number) => updateQty(index, d)"
        @remove="remove(index)"
      />
      <div v-if="hasGift" class="cart-gift">
        <span class="cart-gift-tag">Free</span>
        <div class="cart-gift-body">
          <span class="cart-item-name">Shilajit Drops 30 ml</span>
          <span class="cart-item-size">Free gift · {{ formatPrice(giftValue) }} value</span>
        </div>
        <span class="cart-gift-price">FREE</span>
      </div>
      <NuxtLink
        v-else-if="promoActive && items.length"
        to="/products/shilajit"
        class="cart-gift-nudge"
        @click="close"
      >
        Add a 50 g resin to unlock a free 30 ml drops ({{ formatPrice(giftValue) }} value) →
      </NuxtLink>
    </div>
    <div class="drawer-foot">
      <div class="drawer-total">
        <span>Subtotal</span>
        <strong>{{ formatPrice(total) }}</strong>
      </div>
      <p class="muted small">Flat Rs 250 shipping across Pakistan. 3-day return window applies.</p>
      <NuxtLink
        v-if="items.length"
        class="btn btn-gold btn-block"
        to="/checkout"
        @click="close"
      >
        Proceed to checkout
      </NuxtLink>
      <a
        v-else
        class="btn btn-gold btn-block"
        href="/#products"
      >
        Browse products
      </a>
    </div>
  </aside>
</template>

<script setup lang="ts">
const { items, open, total, promoActive, hasGift, giftValue, closeDrawer, formatPrice, updateQty, remove } = useCart()

function close() {
  closeDrawer()
}
</script>

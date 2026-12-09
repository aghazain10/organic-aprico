<template>
  <section class="hero">
    <div class="wrap hero-grid">
      <div class="hero-copy">
        <p class="hero-origin">Skardu, Gilgit Baltistan. Local family business since 1972; SECP registered in 2020.</p>
        <h1>Pure Himalayan shilajit from 17,000 ft.</h1>
        <p class="lede">Licensed extractor. Purified in eight stages, lab tested, shipped worldwide.</p>
        <p v-if="promoActive" class="hero-promo">
          <NuxtLink to="/offers/free-shilajit-drops" @click="trackPromoClick">
            <span class="hero-promo-tag">Free gift</span>
            Free 30 ml drops with every 50 g resin →
          </NuxtLink>
        </p>
        <div class="hero-actions">
          <a href="/#products" class="btn btn-gold">Shop shilajit</a>
          <a href="/#purification" class="btn btn-ghost">See how it is purified</a>
        </div>
      </div>
      <div class="hero-visual" aria-hidden="true">
        <div class="sun" />
        <img
          class="jar-hero"
          src="/images/products/shilajit-resin-gift-set-jar-scoop-400.webp"
          srcset="/images/products/shilajit-resin-gift-set-jar-scoop-250.webp 250w, /images/products/shilajit-resin-gift-set-jar-scoop-400.webp 400w, /images/products/shilajit-resin-gift-set-jar-scoop-500.webp 500w"
          sizes="(max-width: 480px) 54vw, (max-width: 900px) 60vw, 360px"
          width="500"
          height="500"
          alt="Organic Aprico Shilajit Resin gift set with jar and scoop in presentation box"
          loading="eager"
          fetchpriority="high"
          decoding="async"
        />
        <!--
        <svg class="jar-hero" viewBox="0 0 300 400">
          <ellipse cx="150" cy="384" rx="120" ry="10" fill="#000" opacity=".6"/>
          <rect x="88" y="34" width="124" height="46" rx="9" fill="url(#g-gold-h)"/>
          <rect x="88" y="34" width="124" height="8" rx="4" fill="#F3DD9A" opacity=".6"/>
          <rect x="100" y="80" width="100" height="26" fill="url(#g-glass)"/>
          <path d="M72 108h156a22 22 0 0 1 22 22v206a22 22 0 0 1-22 22H72a22 22 0 0 1-22-22V130a22 22 0 0 1 22-22z" fill="url(#g-resin)"/>
          <path d="M72 108h156a22 22 0 0 1 22 22v206a22 22 0 0 1-22 22H72a22 22 0 0 1-22-22V130a22 22 0 0 1 22-22z" fill="url(#g-glass)"/>
          <path d="M66 140c0-14 6-22 18-22h12v220H84c-12 0-18-8-18-22z" fill="#fff" opacity=".07"/>
          <path d="M214 132c8 0 14 6 14 16v190c0 10-6 16-14 16" stroke="#E9CD84" stroke-width="2" fill="none" opacity=".35"/>
          <rect x="50" y="210" width="200" height="72" fill="#0a0805" opacity=".9"/>
          <rect x="50" y="210" width="200" height="1" fill="#C9A24A" opacity=".8"/>
          <rect x="50" y="281" width="200" height="1" fill="#C9A24A" opacity=".8"/>
          <text x="150" y="240" text-anchor="middle" font-family="Manrope, sans-serif" font-weight="600" font-size="17" fill="#E9CD84" letter-spacing=".5">Organic Aprico</text>
          <text x="150" y="262" text-anchor="middle" font-family="Manrope, sans-serif" font-size="9.5" fill="#C9A24A">Pure Himalayan Shilajit</text>
          <text x="150" y="275" text-anchor="middle" font-family="Manrope, sans-serif" font-size="8" fill="#9A9080">74.9% total humic extract (73.4% fulvic acid)</text>
        </svg>
        -->
      </div>
    </div>
    <div class="wrap">
      <dl class="spec-row">
        <div><dt>Extraction altitude</dt><dd>Above 17,000 ft</dd></div>
        <div><dt>Fulvic acid, lab verified</dt><dd>73.4%</dd></div>
        <div><dt>Natural minerals</dt><dd>85+</dd></div>
        <div><dt>Sun dehydration</dt><dd>40+ days</dd></div>
      </dl>
    </div>
  </section>
</template>

<script setup lang="ts">
import { FREE_DROPS_PROMO, isPromoActive } from '#shared/utils/promotions'
import { trackEvent } from '~/utils/analytics'

const promoActive = ref(isPromoActive())

onMounted(() => {
  // The homepage is prerendered; refresh the date check in the browser.
  promoActive.value = isPromoActive()
})

function trackPromoClick() {
  trackEvent('promo_click', {
    promo_id: FREE_DROPS_PROMO.id,
    placement: 'hero',
  })
}
</script>

<style scoped>
.hero-promo {
  /* Sit inside the lede's bottom margin so the primary buttons stay above the fold. */
  margin: -1.6rem 0 .9rem;
}
.hero-promo a {
  display: inline-flex;
  align-items: center;
  gap: .5rem;
  color: var(--gold-bright);
  font-size: .9rem;
  transition: color .2s var(--ease);
}
.hero-promo a:hover { color: var(--cream); }
.hero-promo-tag {
  padding: .18rem .45rem;
  border-radius: 999px;
  background: linear-gradient(180deg, var(--gold-bright), var(--gold));
  color: #120d04;
  font-size: .58rem;
  font-weight: 700;
  letter-spacing: .05em;
  text-transform: uppercase;
}
</style>

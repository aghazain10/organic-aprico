<template>
  <section v-if="promoActive" ref="band" class="promo-band-section" aria-labelledby="promo-band-title">
    <div class="wrap">
      <div class="promo-band">
        <div class="promo-band-copy">
          <p class="promo-band-eyebrow">Limited offer · Ends {{ FREE_DROPS_PROMO.endsLabel }}</p>
          <h2 id="promo-band-title">Free 30 ml Shilajit Drops with every 50 g resin</h2>
          <p class="promo-band-lede">
            Order the 50 g Shilajit Resin jar and we add a 30 ml bottle of liquid Shilajit Drops —
            a {{ formatPrice(promoGiftValue()) }} value — to the same parcel. No code needed.
          </p>
          <div class="promo-band-actions">
            <NuxtLink to="/offers/free-shilajit-drops" class="btn btn-gold" @click="trackClick('offer')">
              See the offer
            </NuxtLink>
            <NuxtLink to="/products/shilajit" class="btn btn-ghost" @click="trackClick('resin')">
              Shop 50 g resin
            </NuxtLink>
          </div>
          <p class="promo-band-terms">One free bottle per order. Retail jars only. While stocks last.</p>
        </div>
        <div class="promo-band-art">
          <img
            src="/images/products/shilajit-drops-30ml-bottle-and-box.webp"
            alt="Free 30 ml Organic Aprico Shilajit Drops bottle with its box"
            width="1086"
            height="1448"
            loading="lazy"
            decoding="async"
          >
          <span class="promo-band-value">Free · {{ formatPrice(promoGiftValue()) }} value</span>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { formatPrice } from '~/data/products'
import { FREE_DROPS_PROMO, isPromoActive, promoGiftValue } from '#shared/utils/promotions'
import { trackEvent } from '~/utils/analytics'

const promoActive = ref(isPromoActive())
const band = ref<HTMLElement | null>(null)
const seen = ref(false)

onMounted(() => {
  // The homepage is prerendered; refresh the date check in the browser.
  promoActive.value = isPromoActive()
})

function trackClick(destination: string) {
  trackEvent('promo_click', {
    promo_id: FREE_DROPS_PROMO.id,
    placement: 'homepage_band',
    destination,
  })
}

useIntersectionObserver(
  band,
  ([{ isIntersecting }]) => {
    if (!isIntersecting || seen.value || !promoActive.value) return
    seen.value = true
    trackEvent('promo_impression', {
      promo_id: FREE_DROPS_PROMO.id,
      placement: 'homepage_band',
    })
  },
  { threshold: 0.35 },
)
</script>

<style scoped>
.promo-band-section {
  padding: clamp(2rem, 5vw, 3.5rem) 0 0;
}

.promo-band {
  position: relative;
  display: grid;
  grid-template-columns: 1.35fr .65fr;
  align-items: center;
  gap: clamp(1.5rem, 4vw, 3.5rem);
  overflow: hidden;
  padding: clamp(1.6rem, 4vw, 3rem);
  border: 1px solid rgba(201, 162, 74, .38);
  background:
    radial-gradient(circle at 88% 18%, rgba(201, 162, 74, .22), transparent 38%),
    linear-gradient(135deg, rgba(201, 162, 74, .13), rgba(23, 20, 14, .96) 55%);
}

.promo-band::before {
  content: "";
  position: absolute;
  inset: 0;
  border: 1px solid rgba(233, 205, 132, .12);
  pointer-events: none;
}

.promo-band-copy {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: .9rem;
}

.promo-band-eyebrow {
  margin: 0;
  color: var(--gold);
  font-size: .74rem;
  font-weight: 700;
  letter-spacing: .12em;
  text-transform: uppercase;
}

.promo-band h2 {
  margin: 0;
  max-width: 22ch;
  font-size: clamp(1.5rem, 3.2vw, 2.4rem);
  line-height: 1.14;
  letter-spacing: -.015em;
  color: var(--cream);
}

.promo-band-lede {
  margin: 0;
  max-width: 52ch;
  color: var(--stone);
  font-size: 1rem;
  line-height: 1.65;
}

.promo-band-actions {
  display: flex;
  flex-wrap: wrap;
  gap: .65rem;
  margin-top: .3rem;
}

.promo-band-terms {
  margin: 0;
  color: var(--stone);
  font-size: .8rem;
}

.promo-band-art {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  min-width: 0;
}

.promo-band-art img {
  width: min(100%, 260px);
  max-height: 320px;
  object-fit: contain;
  filter: drop-shadow(0 22px 28px rgba(0, 0, 0, .55));
}

.promo-band-value {
  position: absolute;
  right: 0;
  bottom: .2rem;
  padding: .35rem .65rem;
  border: 1px solid rgba(201, 162, 74, .45);
  background: rgba(7, 6, 4, .78);
  color: var(--gold-bright);
  font-size: .72rem;
  font-weight: 700;
  letter-spacing: .04em;
  text-transform: uppercase;
  white-space: nowrap;
}

@media (max-width: 820px) {
  .promo-band {
    grid-template-columns: 1fr;
    gap: 1.2rem;
  }
  .promo-band-art {
    order: -1;
  }
  .promo-band-art img {
    width: min(100%, 190px);
    max-height: 230px;
  }
  .promo-band-value {
    right: auto;
    left: 50%;
    bottom: 0;
    transform: translateX(-50%);
  }
  .promo-band h2 {
    max-width: none;
  }
}
</style>

<template>
  <div class="product-page offer-page">
    <AppNav :count="cartCount" @open-cart="openCart" />
    <div class="breadcrumb">
      <div class="wrap">
        <NuxtLink to="/">Home</NuxtLink>
        <span class="sep">/</span>
        <NuxtLink to="/products">Products</NuxtLink>
        <span class="sep">/</span>
        <span class="current">Free Drops Offer</span>
      </div>
    </div>
    <main>
      <section class="offer-hero">
        <div class="wrap offer-hero-grid">
          <div class="offer-hero-copy">
            <p class="offer-eyebrow">
              {{ promoActive ? `Limited offer · Ends ${FREE_DROPS_PROMO.endsLabel}` : 'Offer ended' }}
            </p>
            <h1>Free 30 ml Shilajit Drops with every 50 g Resin</h1>
            <p class="offer-lede">
              Order the 50 g Shilajit Resin jar and we add a full 30 ml bottle of liquid Shilajit Drops
              to the same parcel. No code, no extra step — the gift appears in your cart automatically.
            </p>
            <ul class="offer-points">
              <li><strong>50 g Shilajit Resin</strong><span>{{ formatPrice(resinPrice) }}</span></li>
              <li><strong>30 ml Shilajit Drops</strong><span>{{ formatPrice(giftValue) }} value</span></li>
              <li class="offer-points-total"><strong>You pay</strong><span>{{ formatPrice(resinPrice) }}</span></li>
            </ul>
            <div class="offer-actions">
              <button v-if="promoActive" type="button" class="btn btn-gold" @click="addOffer">
                Add 50 g + free drops
              </button>
              <NuxtLink v-else to="/products/shilajit" class="btn btn-gold">
                Shop the 50 g resin
              </NuxtLink>
              <NuxtLink to="/products/shilajit-drops" class="btn btn-ghost">See the drops</NuxtLink>
            </div>
            <p class="offer-note">One free bottle per order. Retail jars only. While stocks last.</p>
          </div>
          <div class="offer-hero-art">
            <img
              src="/images/products/shilajit-drops-30ml-bottle-and-box.webp"
              alt="Organic Aprico Shilajit Drops 30 ml bottle and box"
              width="1086"
              height="1448"
              loading="eager"
              decoding="async"
            >
            <span class="offer-value">Free · {{ formatPrice(giftValue) }} value</span>
          </div>
        </div>
      </section>

      <section class="offer-section">
        <div class="wrap">
          <h2>How the offer works</h2>
          <ol class="offer-steps">
            <li>
              <span class="offer-step-num">1</span>
              <div>
                <h3>Choose the 50 g jar</h3>
                <p>Select 50 g on the Shilajit Resin product page, or use the button above. The jar is {{ formatPrice(resinPrice) }}.</p>
              </div>
            </li>
            <li>
              <span class="offer-step-num">2</span>
              <div>
                <h3>Add it to your cart</h3>
                <p>The free 30 ml Shilajit Drops is attached automatically. It shows as a separate line marked FREE.</p>
              </div>
            </li>
            <li>
              <span class="offer-step-num">3</span>
              <div>
                <h3>Check out as usual</h3>
                <p>Cash on delivery or bank transfer. The drops travel in the same parcel at no charge.</p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section class="offer-section offer-tint">
        <div class="wrap offer-value-grid">
          <div>
            <h2>What you get</h2>
            <p>
              Both products are made from the same gold-grade Himalayan resin, purified in eight stages
              and tested by PCSIR and Eurofins. The resin is the full-strength format; the drops are the
              convenient liquid version for travel, the gym or a busy morning.
            </p>
            <table class="price-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Size</th>
                  <th>Price</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Shilajit Resin</td>
                  <td>50 g jar</td>
                  <td class="price-cell">{{ formatPrice(resinPrice) }}</td>
                </tr>
                <tr>
                  <td>Shilajit Drops <span class="offer-table-gift">Free gift</span></td>
                  <td>30 ml bottle</td>
                  <td class="price-cell offer-free">{{ formatPrice(giftValue) }} value · FREE</td>
                </tr>
                <tr>
                  <td><strong>Total</strong></td>
                  <td>—</td>
                  <td class="price-cell"><strong>{{ formatPrice(resinPrice) }}</strong></td>
                </tr>
              </tbody>
            </table>
            <p class="price-note">Shipping is charged separately at the normal rate. The gift has no cash value and cannot be exchanged for cash.</p>
          </div>
          <aside class="offer-aside">
            <h3>Why add the drops?</h3>
            <ul>
              <li>Pre-measured liquid — no scoop, no dissolving.</li>
              <li>Nine drops twice a day in water, milk or coffee.</li>
              <li>Same 74.9% total humic extract (73.4% fulvic acid) as the resin.</li>
              <li>Easy to carry for travel and work.</li>
            </ul>
            <NuxtLink to="/products/shilajit-drops" class="text-link">Read about Shilajit Drops →</NuxtLink>
          </aside>
        </div>
      </section>

      <section class="offer-section">
        <div class="wrap">
          <h2>Offer terms</h2>
          <ul class="offer-terms-list">
            <li><strong>One free 30 ml bottle per order.</strong> The gift is not multiplied when you buy more than one 50 g jar.</li>
            <li><strong>Retail 50 g jars only.</strong> The 1 kg and 5 kg wholesale variants are excluded.</li>
            <li><strong>No code needed.</strong> The gift is added automatically when a 50 g jar is in the cart.</li>
            <li><strong>While stocks last.</strong> The offer ends on {{ FREE_DROPS_PROMO.endsLabel }}.</li>
            <li><strong>Not exchangeable for cash</strong> and cannot be used as credit against another order.</li>
            <li><strong>Returns:</strong> if you return the resin, the free drops must be returned unopened with it.</li>
            <li><strong>Shipping</strong> is charged at the normal rate and is not part of the gift.</li>
          </ul>
        </div>
      </section>

      <section class="faq-section" id="offer-faqs">
        <div class="wrap">
          <h2>Free drops offer FAQs</h2>
          <div class="faq-list">
            <div v-for="(faq, i) in faqs" :key="i" class="faq-item" :class="{ open: openFaq === i }">
              <button class="faq-q" :aria-expanded="openFaq === i" @click="openFaq = openFaq === i ? null : i">
                <span>{{ faq.q }}</span>
                <svg class="faq-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 9l6 6 6-6"/></svg>
              </button>
              <div class="faq-a">
                <p>{{ faq.a }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="offer-cta-section">
        <div class="wrap">
          <div class="offer-cta">
            <div>
              <h2>Get the 50 g jar and the free 30 ml drops</h2>
              <p>One bottle per order, added automatically. Offer ends {{ FREE_DROPS_PROMO.endsLabel }}, while stocks last.</p>
            </div>
            <button v-if="promoActive" type="button" class="btn btn-gold" @click="addOffer">
              Add 50 g + free drops
            </button>
            <NuxtLink v-else to="/products/shilajit" class="btn btn-gold">Shop the resin</NuxtLink>
          </div>
        </div>
      </section>
    </main>
    <AppFooter />
    <CartDrawer />
    <AppToast />
  </div>
</template>

<script setup lang="ts">
import { PRODUCTS, formatPrice } from '~/data/products'
import { FREE_DROPS_PROMO, isPromoActive, promoGiftValue } from '#shared/utils/promotions'
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from '~/utils/seo'
import { trackEvent } from '~/utils/analytics'

const { count: cartCount, add: addToCart, openDrawer: openCart } = useCart()
const toast = useToast()

const promoActive = isPromoActive()
const giftValue = promoGiftValue()
const openFaq = ref<number | null>(0)

const resinPrice = computed(() =>
  PRODUCTS.find((p) => p.key === FREE_DROPS_PROMO.buyProduct)
    ?.sizes.find((s) => s.id === FREE_DROPS_PROMO.buySize)?.price ?? 0,
)

function addOffer() {
  addToCart(FREE_DROPS_PROMO.buyProduct, FREE_DROPS_PROMO.buySize, 1)
  trackEvent('promo_click', {
    promo_id: FREE_DROPS_PROMO.id,
    placement: 'offer_page',
    destination: 'add_to_cart',
  })
  toast.show('Added 50 g Shilajit Resin + free 30 ml drops to cart')
  openCart()
}

const faqs = [
  {
    q: 'Is the 30 ml Shilajit Drops really free?',
    a: 'Yes. When a 50 g Shilajit Resin jar is in the cart, one 30 ml Shilajit Drops bottle is added automatically at Rs 0. You pay the normal 50 g resin price of Rs 7,100 plus shipping; there is no charge for the drops.',
  },
  {
    q: 'Do I need a promo code?',
    a: 'No. There is no code and no coupon field to fill in. The gift is detected from the 50 g jar in your cart and appears as a FREE line at checkout.',
  },
  {
    q: 'Can I get more than one free bottle?',
    a: 'The offer is one free 30 ml bottle per order. Buying two 50 g jars still includes one free bottle, not two.',
  },
  {
    q: 'Does the offer apply to wholesale orders?',
    a: 'No. The offer is for retail 50 g jars only. The 1 kg and 5 kg wholesale variants are excluded because they are already priced at wholesale rates.',
  },
  {
    q: 'When does the free drops offer end?',
    a: `The offer ends on ${FREE_DROPS_PROMO.endsLabel}, or earlier if the 30 ml drops run out of stock. The announcement bar and this page will be removed when it ends.`,
  },
  {
    q: 'What happens if I return the resin?',
    a: 'If you return the resin under our 3-day return policy, the free drops must be returned unopened with it. The usual return conditions apply.',
  },
]

useSeoMeta({
  title: 'Free 30 ml Shilajit Drops with 50 g Resin | Organic Aprico',
  description: 'Order a 50 g Shilajit Resin jar and get a free 30 ml Shilajit Drops (Rs 2,000 value), added automatically. No code needed. Ends 31 January 2027, while stocks last.',
  ogTitle: 'Free 30 ml Shilajit Drops with every 50 g Resin',
  ogDescription: 'Buy the 50 g Shilajit Resin jar and get a free 30 ml Shilajit Drops — Rs 2,000 value, added automatically. No code needed. Ends 31 January 2027.',
  ogImage: '/images/products/shilajit-drops-30ml-bottle-and-box.webp',
  ogType: 'website',
})

useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify(buildFaqJsonLd(faqs)),
    },
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify(buildBreadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Products', path: '/products' },
        { name: 'Free Drops Offer' },
      ])),
    },
  ],
})
</script>

<style scoped>
.offer-hero {
  padding: clamp(2rem, 5vw, 4rem) 0 clamp(2rem, 4vw, 3rem);
}

.offer-hero-grid {
  display: grid;
  grid-template-columns: 1.15fr .85fr;
  align-items: center;
  gap: clamp(2rem, 5vw, 4.5rem);
}

.offer-eyebrow {
  margin: 0 0 .9rem;
  color: var(--gold);
  font-size: .76rem;
  font-weight: 700;
  letter-spacing: .12em;
  text-transform: uppercase;
}

.offer-hero h1 {
  margin: 0;
  max-width: 20ch;
  font-size: clamp(2rem, 4.4vw, 3.4rem);
  line-height: 1.08;
  letter-spacing: -.02em;
}

.offer-lede {
  margin: 1.2rem 0 1.5rem;
  max-width: 54ch;
  color: var(--stone);
  font-size: 1.04rem;
  line-height: 1.7;
}

.offer-points {
  list-style: none;
  margin: 0 0 1.6rem;
  padding: 0;
  max-width: 30rem;
  border-top: 1px solid var(--line);
}

.offer-points li {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  padding: .7rem 0;
  border-bottom: 1px solid var(--line-soft);
  color: var(--stone);
  font-size: .95rem;
}

.offer-points strong { color: var(--cream); font-weight: 600; }
.offer-points span { color: var(--gold-bright); white-space: nowrap; }
.offer-points-total strong { color: var(--gold-bright); }
.offer-points-total span { font-size: 1.1rem; font-weight: 700; }

.offer-actions {
  display: flex;
  flex-wrap: wrap;
  gap: .7rem;
}

.offer-note {
  margin: .9rem 0 0;
  color: var(--stone);
  font-size: .8rem;
}

.offer-hero-art {
  position: relative;
  display: grid;
  place-items: center;
  padding: 1.5rem;
  border: 1px solid var(--line);
  background:
    radial-gradient(circle at 50% 35%, rgba(201, 162, 74, .18), transparent 45%),
    var(--ink-2);
}

.offer-hero-art img {
  width: min(100%, 360px);
  max-height: 440px;
  object-fit: contain;
  filter: drop-shadow(0 26px 30px rgba(0, 0, 0, .6));
}

.offer-value {
  position: absolute;
  right: 1rem;
  bottom: 1rem;
  padding: .4rem .7rem;
  border: 1px solid rgba(201, 162, 74, .45);
  background: rgba(7, 6, 4, .82);
  color: var(--gold-bright);
  font-size: .72rem;
  font-weight: 700;
  letter-spacing: .04em;
  text-transform: uppercase;
}

.offer-section {
  padding: clamp(2.4rem, 6vw, 4.5rem) 0;
}
.offer-tint {
  background: var(--ink);
  border-block: 1px solid var(--line-soft);
}
.offer-section h2 {
  margin: 0 0 1rem;
  font-size: clamp(1.5rem, 3vw, 2.2rem);
}
.offer-section > .wrap > p {
  max-width: 62ch;
  color: var(--stone);
}

.offer-steps {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  margin: 2rem 0 0;
  padding: 0;
}
.offer-steps li {
  display: flex;
  gap: 1rem;
  padding: 1.4rem;
  border: 1px solid var(--line);
  background: linear-gradient(180deg, rgba(23, 20, 14, .7), rgba(7, 6, 4, .2));
}
.offer-step-num {
  flex-shrink: 0;
  width: 2rem;
  height: 2rem;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--gold);
  color: #120d04;
  font-weight: 700;
  font-size: .9rem;
}
.offer-steps h3 {
  margin: 0 0 .35rem;
  font-size: 1.02rem;
}
.offer-steps p {
  margin: 0;
  color: var(--stone);
  font-size: .9rem;
  line-height: 1.55;
}

.offer-value-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, .6fr);
  gap: clamp(1.5rem, 4vw, 3rem);
  align-items: start;
}
.offer-table-gift {
  display: inline-block;
  margin-left: .35rem;
  padding: .1rem .4rem;
  border-radius: 999px;
  background: rgba(201, 162, 74, .18);
  color: var(--gold-bright);
  font-size: .6rem;
  font-weight: 700;
  letter-spacing: .04em;
  text-transform: uppercase;
}
.offer-free { color: var(--gold-bright); }

.offer-aside {
  padding: 1.5rem;
  border: 1px solid var(--line);
  background: var(--ink-2);
}
.offer-aside h3 { margin: 0 0 .8rem; font-size: 1.1rem; }
.offer-aside ul {
  margin: 0 0 1.2rem;
  padding-left: 1.1rem;
  color: var(--stone);
  font-size: .92rem;
  line-height: 1.6;
}
.offer-aside li { margin-bottom: .45rem; }

.offer-terms-list {
  max-width: 70ch;
  margin: 1rem 0 0;
  padding-left: 1.2rem;
  color: var(--stone);
  line-height: 1.7;
}
.offer-terms-list li { margin-bottom: .55rem; }
.offer-terms-list strong { color: var(--cream); font-weight: 600; }

.offer-cta-section {
  padding: 0 0 clamp(3rem, 7vw, 5rem);
}
.offer-cta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  padding: clamp(1.5rem, 4vw, 2.5rem);
  border: 1px solid rgba(201, 162, 74, .38);
  background: linear-gradient(135deg, rgba(201, 162, 74, .14), rgba(23, 20, 14, .95) 60%);
}
.offer-cta h2 { margin: 0 0 .5rem; font-size: clamp(1.3rem, 2.6vw, 1.9rem); }
.offer-cta p { margin: 0; color: var(--stone); font-size: .92rem; }

@media (max-width: 900px) {
  .offer-hero-grid,
  .offer-value-grid {
    grid-template-columns: 1fr;
  }
  .offer-hero-art {
    order: -1;
  }
  .offer-hero-art img {
    max-height: 300px;
  }
  .offer-steps {
    grid-template-columns: 1fr;
  }
  .offer-cta {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>

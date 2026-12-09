<template>
  <div class="lhr-page">
    <AppNav :count="cartCount" @open-cart="openCart" />
    <main>
      <section class="lhr-hero">
        <div class="wrap lhr-hero-inner">
          <div class="lhr-hero-copy">
            <nav class="breadcrumb" aria-label="Breadcrumb">
              <NuxtLink to="/">Home</NuxtLink>
              <span class="sep">/</span>
              <span class="current">Shilajit Same-Day Delivery in Lahore</span>
            </nav>
            <p class="lhr-eyebrow">Lahore same-day delivery</p>
            <h1>Shilajit Same-Day Delivery in Lahore</h1>
            <p class="lhr-h1-sub">Open the parcel. Check it. Then pay.</p>
            <p class="lhr-lede">
              Original Himalayan shilajit resin, delivered across Lahore by our own rider from the
              DHA Phase 1 outlet. Inspect the jar, tamper seal, batch code and lab report before you
              hand over a rupee.
            </p>
            <ul class="lhr-hero-points">
              <li>Delivered the same day inside our Lahore coverage areas</li>
              <li>Cash on delivery &mdash; no advance payment</li>
              <li>73.4% fulvic acid, 74.9% total humic extract, 85+ trace minerals</li>
            </ul>
            <div class="lhr-cta-row">
              <a href="#prices" class="btn btn-gold">Order now &mdash; from Rs 1,500</a>
              <a :href="whatsappLink" class="btn btn-ghost" target="_blank" rel="noopener">
                WhatsApp &plus;92 331 1116915
              </a>
            </div>
            <p class="lhr-hero-foot">
              <span class="lhr-stars" aria-hidden="true">&#9733;&#9733;&#9733;&#9733;&#9733;</span>
              <strong>4.8/5</strong> from 52 Google reviews &middot; 3-day returns
            </p>
          </div>

          <div class="lhr-hero-media">
            <div class="lhr-media-frame">
              <img
                src="/images/products/shilajit-resin-jar-30g-gold-lid.webp"
                alt="Organic Aprico Shilajit Resin jar with gold lid"
                width="700"
                height="700"
                fetchpriority="high"
              >
              <span class="lhr-media-tag">Delivered today in Lahore</span>
            </div>
            <dl class="lhr-hero-facts">
              <div>
                <dt>From</dt>
                <dd>Rs 1,500</dd>
              </div>
              <div>
                <dt>Same-day fee</dt>
                <dd>{{ sameDayFee }}</dd>
              </div>
              <div>
                <dt>Payment</dt>
                <dd>After you check</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section class="lhr-section lhr-steps-section">
        <div class="wrap">
          <div class="lhr-section-head">
            <p class="lhr-kicker">How it works</p>
            <h2>Three steps, no advance payment</h2>
          </div>
          <div class="lhr-steps">
            <article class="lhr-step">
              <span class="lhr-step-num">01</span>
              <h3>Tell us where to deliver</h3>
              <p>Order online or send your name, address and jar size on WhatsApp. We confirm your same-day slot straight away.</p>
            </article>
            <article class="lhr-step">
              <span class="lhr-step-num">02</span>
              <h3>We dispatch from DHA Phase 1</h3>
              <p>Your jar leaves our Lahore outlet with the matching batch lab report. We message you the rider's ETA.</p>
            </article>
            <article class="lhr-step">
              <span class="lhr-step-num">03</span>
              <h3>Check it, then pay</h3>
              <p>Open the parcel at your door. Check the jar, seal, batch code and report. Pay the rider only when you are satisfied.</p>
            </article>
          </div>
        </div>
      </section>

      <section id="prices" class="lhr-section lhr-prices-section">
        <div class="wrap">
          <div class="lhr-section-head">
            <p class="lhr-kicker">Lahore price list</p>
            <h2>Choose your jar</h2>
            <p class="lhr-section-sub">
              Every size is the same gold-grade resin: 73.4% fulvic acid, 8-stage purified, lab tested.
              Only the jar size and price per gram change.
            </p>
          </div>

          <div class="lhr-price-grid">
            <article
              v-for="card in priceCards"
              :key="card.id"
              class="lhr-price-card"
              :class="{ feature: card.popular }"
            >
              <span v-if="card.popular" class="lhr-tag">Most popular</span>
              <span v-else-if="card.best" class="lhr-tag lhr-tag-alt">Best per gram</span>
              <span v-if="isPromoSize(card.id)" class="lhr-tag lhr-tag-gift">Free 30 ml drops</span>
              <h3>{{ card.label }}</h3>
              <p class="lhr-price-now">{{ formatPrice(card.price) }}</p>
              <p class="lhr-price-meta">{{ formatPrice(card.perGram) }} per gram</p>
              <p class="lhr-price-meta">{{ card.servings }} servings at 700 mg</p>
              <button type="button" class="btn btn-gold btn-block lhr-add" @click="addSize(card.id)">
                {{ isPromoSize(card.id) ? 'Add 50 g + free drops' : 'Add to cart' }}
              </button>
            </article>
          </div>

          <p class="lhr-price-note">
            Same-day delivery inside Lahore is {{ sameDayFee }}. Pay cash when the rider arrives, pay
            by bank transfer in advance, or collect from our outlet. No hidden charges.
          </p>
          <p class="lhr-wa-note">
            Prefer WhatsApp? Send your address and jar size to
            <a :href="whatsappLink" target="_blank" rel="noopener">+92 331 1116915</a> and we will confirm your same-day slot.
          </p>
        </div>
      </section>

      <section class="lhr-section lhr-coverage-section">
        <div class="wrap lhr-coverage-grid">
          <div>
            <p class="lhr-kicker">Same-day coverage</p>
            <h2>Where we deliver today</h2>
            <ul class="lhr-areas">
              <li v-for="area in sameDayAreas" :key="area">{{ area }}</li>
            </ul>
            <p class="lhr-coverage-note">
              Outside these areas, Lahore orders ship by Postex with our standard 3 to 5 working day
              delivery. WhatsApp us your address and we will confirm the earliest option before you order.
            </p>
          </div>

          <div class="lhr-outlet">
            <p class="lhr-kicker">Our Lahore outlet</p>
            <address class="lhr-address">
              <strong>Organic Aprico</strong><br>
              Lahore Organic Village<br>
              D.H.A. Main Blvd, near Adil Hospital<br>
              DHA Phase 1, Lahore
            </address>
            <ul class="lhr-facts">
              <li><strong>Open:</strong> 11 AM&ndash;12 AM, daily</li>
              <li><strong>Phone / WhatsApp:</strong> +92 331 1116915</li>
              <li><strong>Collect in person:</strong> inspect and pay at the counter</li>
            </ul>
            <div class="lhr-outlet-actions">
              <a
                href="https://maps.app.goo.gl/PPcqPsNFQVmvtFU27"
                class="btn btn-ghost"
                target="_blank"
                rel="noopener"
              >
                Get directions
              </a>
              <a :href="whatsappLink" class="btn btn-gold" target="_blank" rel="noopener">
                WhatsApp us
              </a>
            </div>
          </div>
        </div>
      </section>

      <section class="lhr-section lhr-trust-section">
        <div class="wrap">
          <div class="lhr-section-head">
            <p class="lhr-kicker">What you are checking</p>
            <h2>The jar you inspect before paying</h2>
            <p class="lhr-section-sub">
              Same product, same batch standards, whether you collect at the outlet or we deliver to
              your door in Lahore.
            </p>
          </div>

          <div class="lhr-trust-grid">
            <div class="lhr-trust-card">
              <span class="lhr-trust-value">73.4%</span>
              <span class="lhr-trust-label">fulvic acid, Eurofins verified</span>
            </div>
            <div class="lhr-trust-card">
              <span class="lhr-trust-value">74.9%</span>
              <span class="lhr-trust-label">total humic extract</span>
            </div>
            <div class="lhr-trust-card">
              <span class="lhr-trust-value">85+</span>
              <span class="lhr-trust-label">naturally occurring trace minerals</span>
            </div>
            <div class="lhr-trust-card">
              <span class="lhr-trust-value">17,000 ft</span>
              <span class="lhr-trust-label">hand-harvested in Gilgit-Baltistan</span>
            </div>
            <div class="lhr-trust-card">
              <span class="lhr-trust-value">8-stage</span>
              <span class="lhr-trust-label">organic cold purification</span>
            </div>
            <div class="lhr-trust-card">
              <span class="lhr-trust-value">PCSIR</span>
              <span class="lhr-trust-label">heavy metals within safe limits</span>
            </div>
          </div>

          <div class="lhr-review-card">
            <div class="lhr-review-score">
              <span class="lhr-review-num">4.8</span>
              <span class="lhr-stars" aria-hidden="true">&#9733;&#9733;&#9733;&#9733;&#9733;</span>
              <span class="lhr-review-count">From 52 Google reviews</span>
            </div>
            <p>
              Every jar carries a batch code and the matching lab report. Open the parcel, read the
              report, and compare it with the code on your jar before you pay. If the jar does not
              match the quality you ordered, our 3-day return window applies.
            </p>
            <a
              href="https://maps.app.goo.gl/PPcqPsNFQVmvtFU27"
              class="text-link"
              target="_blank"
              rel="noopener"
            >
              Read our reviews on Google &rarr;
            </a>
          </div>
        </div>
      </section>

      <section class="lhr-section lhr-faq-section">
        <div class="wrap">
          <div class="lhr-section-head">
            <p class="lhr-kicker">Lahore delivery FAQ</p>
            <h2>Questions before you order</h2>
          </div>
          <div class="lhr-faq">
            <div
              v-for="(faq, i) in faqs"
              :key="i"
              class="lhr-faq-item"
              :class="{ open: openFaq === i }"
            >
              <button
                type="button"
                class="lhr-faq-q"
                :aria-expanded="openFaq === i"
                @click="openFaq = openFaq === i ? null : i"
              >
                <span>{{ faq.q }}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 9l6 6 6-6"/></svg>
              </button>
              <div class="lhr-faq-a">{{ faq.a }}</div>
            </div>
          </div>
        </div>
      </section>

      <section class="lhr-section lhr-final-section">
        <div class="wrap">
          <div class="lhr-final-card">
            <h2>Get your shilajit today in Lahore</h2>
            <p>
              Order online and we will call to confirm your delivery window, or send us a WhatsApp
              message with your address. Open the parcel, check it, then pay.
            </p>
            <div class="lhr-final-actions">
              <a href="#prices" class="btn btn-gold">Order now &mdash; from Rs 1,500</a>
              <a :href="whatsappLink" class="btn btn-ghost" target="_blank" rel="noopener">
                WhatsApp us
              </a>
            </div>
            <p class="lhr-final-note">
              Organic Aprico shilajit is a food supplement, not a medicine. Consult a qualified
              healthcare professional if you are pregnant, nursing, taking medication or managing a
              medical condition.
            </p>
          </div>
        </div>
      </section>
    </main>

    <AppFooter />
    <CartDrawer />
    <StickyAddToCart @add="onAdd" />
    <AppToast />
  </div>
</template>

<script setup lang="ts">
import { PRODUCTS, formatPrice } from '~/data/products'
import { FREE_DROPS_PROMO, isPromoActive } from '#shared/utils/promotions'
import { LAHORE_SAME_DAY_FEE } from '#shared/utils/shipping'
import { buildProductJsonLd, buildBreadcrumbJsonLd, buildFaqJsonLd } from '~/utils/seo'
import { trackViewItem } from '~/utils/analytics'

const { count: cartCount, add: addToCart, openDrawer: openCart } = useCart()
const toast = useToast()

const product = PRODUCTS.find(p => p.key === 'resin')!
const promoActive = isPromoActive()
function isPromoSize(sizeId: string) {
  return promoActive && sizeId === FREE_DROPS_PROMO.buySize
}
const GRAMS: Record<string, number> = { '10g': 10, '20g': 20, '30g': 30, '50g': 50, '100g': 100 }
const SERVING_G = 0.7
const sameDayFee = formatPrice(LAHORE_SAME_DAY_FEE)

const openFaq = ref<number | null>(0)

const whatsappLink = `https://wa.me/923311116915?text=${encodeURIComponent('Hi Organic Aprico, I want to order shilajit for same-day delivery in Lahore.')}`

onMounted(() => {
  trackViewItem('resin', product.defaultSize)
})

const priceCards = computed(() => product.sizes.map((size) => {
  const grams = GRAMS[size.id] ?? 0
  return {
    id: size.id,
    label: size.label,
    price: size.price,
    perGram: Math.round(size.price / grams),
    servings: Math.floor(grams / SERVING_G),
    popular: size.id === '30g',
    best: size.id === '100g',
  }
}))

const sameDayAreas = [
  'DHA Phases 1–6',
  'Cantt',
  'Gulberg',
  'Model Town',
  'Johar Town',
  'Bahria Town',
]

function onAdd(productKey: string, sizeId: string, qty: number) {
  addToCart(productKey, sizeId, qty)
  const label = product.sizes.find(s => s.id === sizeId)?.label ?? sizeId
  const gift = isPromoSize(sizeId) ? ' + free 30 ml drops' : ''
  toast.show(`Added ${qty} x Shilajit Resin ${label} to cart${gift}`)
  openCart()
}

function addSize(sizeId: string) {
  onAdd('resin', sizeId, 1)
}

const faqs = [
  {
    q: 'Do you really deliver shilajit the same day in Lahore?',
    a: 'Yes. Orders inside our same-day areas are delivered by our own rider from the DHA Phase 1 outlet. We call or WhatsApp you to confirm the delivery window before dispatch. If you are outside these areas, message us and we will confirm the earliest option.',
  },
  {
    q: 'Can I open the parcel before paying?',
    a: 'Yes. For Lahore cash-on-delivery orders, the rider waits while you open the parcel and check the jar, tamper seal, batch code and lab report. Pay only after you are satisfied.',
  },
  {
    q: 'Which areas of Lahore do you cover same-day?',
    a: 'DHA Phases 1 to 6, Cantt, Gulberg, Model Town, Johar Town and Bahria Town. If your address is elsewhere in Lahore, WhatsApp us and we will confirm whether we can reach you the same day.',
  },
  {
    q: 'How much does same-day delivery cost?',
    a: `${sameDayFee} anywhere inside our Lahore same-day areas, the same flat delivery fee as our nationwide orders. There are no hidden charges and no advance payment required for cash on delivery.`,
  },
  {
    q: 'What if I am not home when the rider arrives?',
    a: 'WhatsApp us before dispatch and we will coordinate with a family member, your security desk or a nearby pickup point. You can also collect the jar from our DHA Phase 1 outlet during opening hours, 11 AM to 12 AM daily.',
  },
  {
    q: 'Is the shilajit lab tested?',
    a: 'Yes. Every batch is tested for heavy metals at PCSIR Lahore and for fulvic acid and total humic extract at Eurofins. The current result is 73.4% fulvic acid and 74.9% total humic extract, with 85+ naturally occurring trace minerals.',
  },
  {
    q: 'What is the return policy?',
    a: 'You have 3 days from delivery to request a return or exchange if the jar does not match the quality you ordered. Every return is inspected on arrival, and the full conditions are in our refund policy.',
  },
  {
    q: 'Can I pay by bank transfer instead of cash?',
    a: 'Yes. You can pay cash to the rider, pay in advance by bank transfer, or pay at the counter when you collect from the outlet. Cash on delivery is the most popular option because you inspect the parcel first.',
  },
  {
    q: 'Do you sell wholesale shilajit in Lahore?',
    a: 'Yes. Retailers, resellers and private-label brands can visit the outlet or WhatsApp us for bulk pricing. Wholesale resin starts at 1 kg for Rs 95,000, with 5 kg at Rs 475,000 and larger quantities quoted per order.',
  },
]

const productSchema = buildProductJsonLd(product, {
  url: '/shilajit-lahore',
  images: [
    '/images/products/shilajit-resin-jar-30g-gold-lid.webp',
    '/images/products/shilajit-resin-gift-set-jar-scoop.webp',
    '/images/products/shilajit-resin-10g-box-front.webp',
  ],
  skuPrefix: 'OA-SHILAJIT-LAHORE',
  name: 'Shilajit Resin — Same-Day Delivery in Lahore',
  description: 'Gold-grade Himalayan shilajit resin with 73.4% fulvic acid and 74.9% total humic extract, delivered same-day in Lahore. Open the parcel and check it before paying.',
  category: 'Dietary Supplement > Herbal Supplement',
  additionalProperties: [
    { name: 'Fulvic acid', value: '73.4%' },
    { name: 'Total humic extract', value: '74.9%' },
    { name: 'Source altitude', value: 'Above 17,000 ft' },
    { name: 'Purification', value: '8-stage organic cold process' },
    { name: 'Trace minerals', value: '85+' },
    { name: 'Serving size', value: '700 mg' },
    { name: 'Same-day delivery', value: 'Lahore, Pakistan' },
  ],
  returnWindowDays: 3,
  returnCountries: ['PK'],
  shippingDetails: [{
    shippingRate: LAHORE_SAME_DAY_FEE,
    handlingTime: { minValue: 0, maxValue: 0 },
    transitTime: { minValue: 0, maxValue: 1 },
    shippingCountries: ['PK'],
  }],
  sellerId: 'https://organicaprico.com/#organization',
})

useSeoMeta({
  title: 'Shilajit Same-Day Delivery in Lahore | Organic Aprico',
  description: 'Order original Himalayan shilajit resin in Lahore for same-day delivery. Open the parcel, check the jar and lab report, then pay. From Rs 1,500.',
  ogTitle: 'Shilajit Same-Day Delivery in Lahore — Pay After You Check',
  ogDescription: 'Original Himalayan shilajit resin delivered across Lahore the same day. Open the parcel, inspect the jar and lab report, then pay. From Rs 1,500.',
  ogImage: '/images/products/shilajit-resin-jar-30g-gold-lid.webp',
  ogType: 'website',
})

useHead({
  link: [
    {
      rel: 'preload',
      as: 'image',
      type: 'image/webp',
      href: '/images/products/shilajit-resin-jar-30g-gold-lid.webp',
      fetchpriority: 'high',
    },
  ],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify(productSchema),
    },
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify(buildFaqJsonLd(faqs)),
    },
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify(buildBreadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Shilajit Same-Day Delivery in Lahore' },
      ])),
    },
  ],
})
</script>

<style scoped>
.lhr-hero {
  padding: clamp(108px, 14vw, 148px) 0 clamp(2rem, 5vw, 4rem);
}
.lhr-hero-inner {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, .9fr);
  gap: clamp(2rem, 5vw, 4.5rem);
  align-items: center;
}
.breadcrumb {
  display: flex;
  flex-wrap: wrap;
  gap: .5rem;
  color: var(--stone);
  font-size: .86rem;
  margin-bottom: 1.6rem;
}
.breadcrumb a:hover { color: var(--gold-bright); }
.breadcrumb .sep { opacity: .5; }
.lhr-eyebrow,
.lhr-kicker {
  display: flex;
  align-items: center;
  gap: .7rem;
  color: var(--gold);
  font-size: .72rem;
  font-weight: 600;
  letter-spacing: .16em;
  text-transform: uppercase;
  margin-bottom: .9rem;
}
.lhr-eyebrow::before,
.lhr-kicker::before {
  content: '';
  width: 26px;
  height: 1px;
  background: var(--gold);
}
.lhr-hero h1 {
  font-size: clamp(2.3rem, 4.6vw, 4rem);
  line-height: 1.02;
  max-width: 15ch;
  margin-bottom: .7rem;
}
.lhr-h1-sub {
  font-family: var(--serif);
  font-size: clamp(1.35rem, 2.4vw, 1.9rem);
  color: var(--gold-bright);
  line-height: 1.2;
  letter-spacing: -.02em;
  margin-bottom: 1.25rem;
}
.lhr-lede {
  color: var(--stone);
  font-size: 1.05rem;
  line-height: 1.7;
  max-width: 54ch;
  margin-bottom: 1.4rem;
}
.lhr-hero-points {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: .55rem;
  margin-bottom: 1.9rem;
}
.lhr-hero-points li {
  position: relative;
  padding-left: 1.55rem;
  color: var(--cream);
  font-size: .95rem;
  line-height: 1.5;
}
.lhr-hero-points li::before {
  content: '';
  position: absolute;
  left: 0;
  top: .3em;
  width: 14px;
  height: 8px;
  border-left: 2px solid var(--gold);
  border-bottom: 2px solid var(--gold);
  transform: rotate(-45deg);
}
.lhr-cta-row {
  display: flex;
  flex-wrap: wrap;
  gap: .8rem;
  margin-bottom: 1.25rem;
}
.lhr-hero-foot {
  color: var(--stone);
  font-size: .88rem;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: .45rem;
}
.lhr-hero-foot strong { color: var(--cream); font-weight: 500; }
.lhr-stars {
  color: var(--gold-bright);
  letter-spacing: .1em;
  font-size: .8rem;
}

.lhr-hero-media {
  border: 1px solid var(--line);
  background: linear-gradient(180deg, rgba(23,20,14,.55), rgba(7,6,4,0) 70%);
}
.lhr-media-frame {
  position: relative;
  background: radial-gradient(circle at 50% 35%, rgba(201,162,74,.16), rgba(7,6,4,0) 68%);
}
.lhr-media-frame img {
  width: 100%;
  height: auto;
  aspect-ratio: 1 / 1;
  object-fit: cover;
}
.lhr-media-tag {
  position: absolute;
  left: 1rem;
  bottom: 1rem;
  background: var(--gold);
  color: #120d04;
  font-size: .7rem;
  font-weight: 600;
  letter-spacing: .09em;
  text-transform: uppercase;
  padding: .4rem .65rem;
}
.lhr-hero-facts {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  border-top: 1px solid var(--line);
  margin: 0;
}
.lhr-hero-facts div {
  padding: 1rem .85rem;
  border-right: 1px solid var(--line-soft);
}
.lhr-hero-facts div:last-child { border-right: 0; }
.lhr-hero-facts dt {
  color: var(--stone);
  font-size: .7rem;
  letter-spacing: .08em;
  text-transform: uppercase;
  margin-bottom: .25rem;
}
.lhr-hero-facts dd {
  margin: 0;
  color: var(--cream);
  font-family: var(--serif);
  font-size: .98rem;
  font-weight: 600;
  line-height: 1.2;
}

.lhr-section {
  padding: clamp(2.5rem, 6vw, 5rem) 0;
  border-top: 1px solid var(--line-soft);
}
.lhr-section-head { max-width: 68ch; margin-bottom: clamp(1.8rem, 4vw, 2.8rem); }
.lhr-section-head h2 { margin-bottom: .9rem; }
.lhr-section-sub {
  color: var(--stone);
  font-size: 1rem;
  line-height: 1.7;
  max-width: 62ch;
}

.lhr-steps {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1px;
  border: 1px solid var(--line);
  background: var(--line);
}
.lhr-step {
  padding: clamp(1.5rem, 3vw, 2.25rem);
  background: var(--black);
}
.lhr-step-num {
  display: inline-block;
  color: var(--gold);
  font-family: var(--serif);
  font-size: .82rem;
  letter-spacing: .12em;
  margin-bottom: 1.1rem;
}
.lhr-step h3 { font-size: 1.15rem; margin-bottom: .65rem; }
.lhr-step p { color: var(--stone); font-size: .94rem; line-height: 1.65; }

.lhr-price-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: .9rem;
  margin-bottom: 1.6rem;
}
.lhr-price-card {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 1.6rem 1.15rem 1.25rem;
  border: 1px solid var(--line);
  background: linear-gradient(180deg, rgba(23,20,14,.55), rgba(7,6,4,0) 72%);
}
.lhr-price-card.feature {
  border-color: var(--gold);
  background: linear-gradient(180deg, rgba(201,162,74,.1), rgba(7,6,4,0) 72%);
}
.lhr-tag {
  position: absolute;
  top: 0;
  right: .8rem;
  transform: translateY(-50%);
  background: var(--gold);
  color: #120d04;
  font-size: .64rem;
  font-weight: 600;
  letter-spacing: .08em;
  text-transform: uppercase;
  padding: .3rem .5rem;
  white-space: nowrap;
}
.lhr-tag-alt { background: var(--cream); }
.lhr-tag-gift {
  background: linear-gradient(180deg, var(--gold-bright), var(--gold));
  font-weight: 700;
}
.lhr-price-card h3 {
  font-size: 1.1rem;
  color: var(--stone);
  font-weight: 500;
  margin-bottom: .5rem;
}
.lhr-price-now {
  font-family: var(--serif);
  font-size: clamp(1.55rem, 2.4vw, 2rem);
  font-weight: 600;
  color: var(--gold-bright);
  line-height: 1.05;
  letter-spacing: -.02em;
  margin-bottom: .45rem;
}
.lhr-price-meta {
  color: var(--stone);
  font-size: .8rem;
  line-height: 1.5;
}
.lhr-add { margin-top: auto; padding: .8rem 1rem; font-size: .9rem; }

.lhr-price-note {
  color: var(--stone);
  font-size: .92rem;
  line-height: 1.65;
  max-width: 72ch;
}
.lhr-wa-note {
  margin-top: .8rem;
  color: var(--stone);
  font-size: .92rem;
}
.lhr-wa-note a {
  color: var(--gold-bright);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.lhr-coverage-grid {
  display: grid;
  grid-template-columns: 1.05fr .95fr;
  gap: clamp(2rem, 5vw, 4rem);
  align-items: start;
}
.lhr-areas {
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: .55rem;
  margin-bottom: 1.25rem;
}
.lhr-areas li {
  border: 1px solid var(--line);
  padding: .5rem .8rem;
  color: var(--cream);
  font-size: .88rem;
}
.lhr-coverage-note {
  color: var(--stone);
  font-size: .94rem;
  line-height: 1.7;
  max-width: 58ch;
}
.lhr-outlet {
  border: 1px solid var(--line);
  padding: clamp(1.5rem, 3vw, 2.25rem);
  background: linear-gradient(180deg, rgba(23,20,14,.55), rgba(7,6,4,0) 72%);
}
.lhr-address {
  font-style: normal;
  color: var(--cream);
  line-height: 1.7;
  margin-bottom: 1.1rem;
}
.lhr-facts {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: .45rem;
  margin-bottom: 1.5rem;
}
.lhr-facts li {
  position: relative;
  padding-left: 1.1rem;
  color: var(--stone);
  font-size: .9rem;
  line-height: 1.55;
}
.lhr-facts li::before {
  content: '';
  position: absolute;
  left: 0;
  top: .6em;
  width: 5px;
  height: 5px;
  background: var(--gold);
  transform: rotate(45deg);
}
.lhr-facts strong { color: var(--cream); font-weight: 500; }
.lhr-outlet-actions { display: flex; flex-wrap: wrap; gap: .7rem; }
.lhr-outlet-actions .btn { padding: .8rem 1.2rem; font-size: .9rem; }

.lhr-trust-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1px;
  border: 1px solid var(--line);
  background: var(--line);
  margin-bottom: 1.5rem;
}
.lhr-trust-card {
  background: var(--black);
  padding: clamp(1.3rem, 2.6vw, 1.8rem);
  display: flex;
  flex-direction: column;
  gap: .35rem;
}
.lhr-trust-value {
  font-family: var(--serif);
  font-size: 1.65rem;
  font-weight: 600;
  color: var(--gold-bright);
  line-height: 1;
  letter-spacing: -.02em;
}
.lhr-trust-label {
  color: var(--stone);
  font-size: .85rem;
  line-height: 1.5;
}
.lhr-review-card {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: clamp(1.25rem, 3vw, 2.5rem);
  border: 1px solid var(--line);
  padding: clamp(1.4rem, 3vw, 2rem);
  background: linear-gradient(180deg, rgba(201,162,74,.07), rgba(7,6,4,0) 72%);
}
.lhr-review-score {
  display: flex;
  flex-direction: column;
  gap: .25rem;
  min-width: 130px;
}
.lhr-review-num {
  font-family: var(--serif);
  font-size: 2.2rem;
  font-weight: 600;
  color: var(--gold-bright);
  line-height: 1;
}
.lhr-review-count { color: var(--stone); font-size: .8rem; }
.lhr-review-card p {
  color: var(--stone);
  font-size: .94rem;
  line-height: 1.7;
  max-width: 62ch;
}

.lhr-faq {
  max-width: 78ch;
  border: 1px solid var(--line);
}
.lhr-faq-item { border-bottom: 1px solid var(--line-soft); }
.lhr-faq-item:last-child { border-bottom: 0; }
.lhr-faq-q {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 1.05rem 1.25rem;
  text-align: left;
  color: var(--cream);
  font-size: .97rem;
  transition: color .2s var(--ease);
}
.lhr-faq-q:hover { color: var(--gold-bright); }
.lhr-faq-q svg { flex-shrink: 0; transition: transform .25s var(--ease); }
.lhr-faq-item.open .lhr-faq-q svg { transform: rotate(180deg); }
.lhr-faq-a {
  display: none;
  padding: 0 1.25rem 1.15rem;
  color: var(--stone);
  font-size: .92rem;
  line-height: 1.7;
}
.lhr-faq-item.open .lhr-faq-a { display: block; }

.lhr-final-card {
  border: 1px solid var(--line);
  padding: clamp(2rem, 5vw, 3.5rem);
  text-align: center;
  background: radial-gradient(circle at 50% 0, rgba(201,162,74,.12), rgba(7,6,4,0) 70%);
}
.lhr-final-card h2 { margin-bottom: .9rem; }
.lhr-final-card > p {
  color: var(--stone);
  font-size: 1rem;
  line-height: 1.7;
  max-width: 60ch;
  margin: 0 auto 1.6rem;
}
.lhr-final-actions {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: .8rem;
  margin-bottom: 1.5rem;
}
.lhr-final-note {
  color: var(--stone);
  font-size: .8rem !important;
  line-height: 1.6 !important;
  max-width: 70ch !important;
  margin-bottom: 0 !important;
}

@media (max-width: 1020px) {
  .lhr-price-grid { grid-template-columns: repeat(3, 1fr); }
  .lhr-review-card { grid-template-columns: 1fr; gap: 1rem; }
}

@media (max-width: 900px) {
  .lhr-hero-inner { grid-template-columns: 1fr; }
  .lhr-hero h1 { max-width: 20ch; }
  .lhr-hero-media { max-width: 520px; }
  .lhr-steps { grid-template-columns: 1fr; }
  .lhr-coverage-grid { grid-template-columns: 1fr; }
  .lhr-trust-grid { grid-template-columns: repeat(2, 1fr); }
}

@media (max-width: 620px) {
  .lhr-price-grid { grid-template-columns: repeat(2, 1fr); }
  .lhr-cta-row .btn,
  .lhr-outlet-actions .btn,
  .lhr-final-actions .btn { width: 100%; }
  .lhr-trust-grid { grid-template-columns: 1fr; }
  .lhr-hero-facts { grid-template-columns: 1fr; }
  .lhr-hero-facts div {
    border-right: 0;
    border-bottom: 1px solid var(--line-soft);
  }
  .lhr-hero-facts div:last-child { border-bottom: 0; }
  /* Keep the jar small and centred on phones instead of filling the screen. */
  .lhr-media-frame { padding: 1.2rem 1.2rem 2.6rem; }
  .lhr-media-frame img {
    max-width: 230px;
    margin-inline: auto;
  }
  .lhr-media-tag {
    left: 50%;
    bottom: .85rem;
    transform: translateX(-50%);
    white-space: nowrap;
  }
}

@media (max-width: 420px) {
  .lhr-price-grid { grid-template-columns: 1fr; }
}
</style>

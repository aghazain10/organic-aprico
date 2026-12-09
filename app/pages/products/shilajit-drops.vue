<template>
  <div class="product-page">
    <AppNav :count="cartCount" @open-cart="openCart" />
    <div class="breadcrumb">
      <div class="wrap">
        <NuxtLink to="/">Home</NuxtLink>
        <span class="sep">/</span>
        <NuxtLink to="/products">Products</NuxtLink>
        <span class="sep">/</span>
        <span class="current">Shilajit Drops</span>
      </div>
    </div>
    <main>
      <section class="product-hero">
        <div class="wrap">
          <div class="product-hero-grid">
            <div class="product-gallery">
              <div class="product-gallery-row">
                <div class="product-thumbs">
                  <button
                    v-for="(img, i) in galleryImages"
                    :key="i"
                    class="product-thumb"
                    :class="{ active: activeImage === i }"
                    @click="activeImage = i"
                  >
                    <img :src="img" :alt="galleryAlts[i] ?? productTitle" loading="lazy" decoding="async" />
                  </button>
                </div>
                <div class="product-main-img">
                  <img :src="galleryImages[activeImage]" :alt="galleryAlts[activeImage] ?? productTitle" />
                  <button class="gallery-arrow gallery-arrow-left" aria-label="Previous image" @click="prevImage">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 18l-6-6 6-6"/></svg>
                  </button>
                  <button class="gallery-arrow gallery-arrow-right" aria-label="Next image" @click="nextImage">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>
                  </button>
                </div>
              </div>
            </div>
            <div class="product-info">
              <h1>{{ productTitle }}</h1>
              <a class="product-rating google-badge" href="https://maps.app.goo.gl/PPcqPsNFQVmvtFU27" target="_blank" rel="noopener" aria-label="Organic Aprico on Google: 4.8 out of 5 from 52 Google reviews">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                <span><strong>4.8/5</strong> from 52 Google reviews</span>
              </a>
              <div class="product-price-block">
                <span class="product-price-now">{{ formatPrice(currentVariant.price) }}</span>
                <span v-if="currentVariant.was" class="product-price-was">{{ formatPrice(currentVariant.was) }}</span>
              </div>
              <p class="product-short-desc">Shilajit Drop is produced by dissolving Pure Himalayan Shilajit Resin in mineral-rich glacier water. 74.9% total humic extract (73.4% fulvic acid), 85+ minerals. Oil- and alcohol-free. Lab tested.</p>

              <NuxtLink v-if="promoActive" to="/offers/free-shilajit-drops" class="drops-promo">
                <span class="drops-promo-tag">Free gift</span>
                <span><strong>Get a 30 ml bottle free</strong> with every 50 g Shilajit Resin →</span>
              </NuxtLink>

              <div class="variant-selector">
                <span class="variant-label">Size</span>
                <div class="variant-options">
                  <button
                    v-for="size in product.sizes"
                    :key="size.id"
                    class="variant-btn"
                    :class="{ active: selectedSize === size.id }"
                    @click="selectedSize = size.id"
                  >
                    {{ size.label }}
                  </button>
                </div>
              </div>

              <div class="product-actions">
                <div class="product-qty-row">
                  <div class="product-qty" aria-label="Quantity">
                    <button type="button" aria-label="Decrease" @click="qty = Math.max(1, qty - 1)">&minus;</button>
                    <output>{{ qty }}</output>
                    <button type="button" aria-label="Increase" @click="qty++">+</button>
                  </div>
                  <button class="btn btn-gold product-add-btn" :class="{ added: justAdded }" @click="onAdd">
                    {{ justAdded ? 'Added to cart' : 'Add to cart' }}
                  </button>
                </div>
              </div>

              <div class="product-trust">
                <div class="trust-badge">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                  3-day returns
                </div>
                <div class="trust-badge">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>
                  Lab tested
                </div>
                <div class="trust-badge">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1" y="3" width="15" height="13"/><polygon points="23 7 16 12 16 2 23 7"/></svg>
                  Worldwide delivery
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="product-tabs">
        <div class="wrap">
          <div class="product-description tab-content">
            <p><strong>Shilajit Drop</strong> is produced by dissolving Pure Himalayan Shilajit Resin in mineral-rich glacier water. The process involves filtration and purification to preserve Pure Shilajit's minerals, vitamins, and fulvic acid. The result is a semi-thick, dark, and shiny oil- and alcohol-free Shilajit liquid.</p>

            <h2>Liquid Shilajit: The original shilajit in Pakistan</h2>
            <p>Organic Aprico's Liquid Shilajit is naturally rich in <strong>85+ trace minerals</strong> and <strong>73.4% fulvic acid (74.9% total humic extract)</strong>, as confirmed by Eurofins, with heavy metals within safe limits per PCSIR and Eurofins testing. It is free of chemicals and toxins.</p>
            <p>Organic Aprico provides the best Shilajit Online. This convenient Shilajit liquid is best for gym lovers, travelers, and busy professionals who prefer an easy-to-use natural supplement without the hassle of dissolving thick Shilajit.</p>

            <h2>Shilajit Price: A Market Overview of Shilajit Liquid</h2>
            <p>Shilajit Price in Pakistan depends on three factors. The Origin, purification, and dehydration. Firstly, shilajit must be extracted from above 17,000 ft as Organic aprico from the Himalayan mountains of Gilgit Baltistan. Secondly, complete purification: Organic Aprico purifies it with an 8-stage, 100% organic cold process &mdash; Organic Triphala cleansing, cool RO water dissolution, natural ion-exchange and 0.1&ndash;0.2 micron cold ultra-filtration &mdash; to remove heavy metals and toxins without chemicals, UV or ozone. Then, 40+ days of sun dehydration in a sealed glass and food-grade stainless steel chamber. Organic aprico is the best option for buying the best Shilajit in Pakistan.</p>

            <h2>Packaging and Safety: Best Shilajit Supplier from Gilgit Baltistan</h2>
            <p>Organic Aprico's Shilajit Drop is thoughtfully packaged in an eco-friendly glass container immediately after preparation. The process involves dissolving Himalayan shilajit resin in glacier water, followed by an advanced purification facility to ensure a pure shilajit solution. It is hygienically packed to meet the expectations of valued customers.</p>
            <p>Each bottle includes a dropper for precise measurement. Shilajit Liquid undergoes independent safety testing by PCSIR and Eurofins and is minimally processed to maintain its rich minerals, Vitamins, and Fulvic Acid.</p>

            <h2>How to use Shilajit Drop</h2>
            <p>Measure three half pipettes (9 drops) with the added dropper. It is recommended to take this amount twice daily. Mix the drops with your preferred beverage—milk, coffee, shakes, or juice—or take it directly. Stir the Shilajit drops into half a glass of water; the liquid Shilajit dissolves instantly.</p>

            <h2>What you get in every bottle of Shilajit Drops</h2>
            <ul>
              <li>Himalayan shilajit resin dissolved in mineral-rich glacier water</li>
              <li>73.4% fulvic acid and 74.9% total humic extract, verified by Eurofins; heavy metals within safe limits per PCSIR</li>
              <li>85+ naturally occurring trace minerals</li>
              <li>Oil-free and alcohol-free liquid</li>
              <li>Graduated dropper for accurate measuring</li>
              <li>Eco-friendly glass bottle, hygienically filled and sealed after preparation</li>
              <li>Batch number printed on every bottle for full traceability</li>
              <li>Available in 30 ml and 60 ml sizes</li>
            </ul>
            <p>Full lab reports, certification details and purification specifications are listed on our <NuxtLink to="/products/shilajit">pure shilajit resin product page</NuxtLink>.</p>
            <p><em>Shilajit Drops are a food supplement, not a medicine. They are not intended to diagnose, treat, cure or prevent any disease. If you are pregnant, nursing, taking medication or managing a medical condition, consult a qualified healthcare professional before use.</em></p>

            <h2>Liquid Shilajit VS Shilajit Resin</h2>
            <p>Shilajit Drops are made by dissolving the same gold-grade resin in glacier water. No other ingredient is added, so the ratio of fulvic acid to total humic extract stays the same as the resin. Salajeet price in Pakistan depends on size and form — Shilajit Drops cost Rs 2,000 for 30 ml and Rs 4,000 for 60 ml. See our <NuxtLink to="/products/shilajit#price-table">2026 shilajit price guide</NuxtLink> for the full range.</p>

            <h2>Why choose Organic Aprico?</h2>
            <p>Original Shilajit is found exclusively in the Himalayan mountains of Gilgit-Baltistan, at elevations of above 17,000 ft. This is why a global demand exists for Gilgit Shilajit in Pakistan and abroad. However, Shilajit extraction requires a government license, which the Organic Aprico team possesses.</p>
            <p>We are committed to providing you with gold-grade authentic Himalayan Shilajit and Shilajit Drop, accompanied by certified analysis to verify their authenticity. Our dedication to quality has earned us 1M+ satisfied customers who incorporate Organic Aprico's Shilajit into their daily routine.</p>

            <h2>Can Liquid Shilajit be Exported from Pakistan?</h2>
            <p>Yes, Organic Aprico holds both an extraction and export license. Our international lab reports certify the quality of our Himalayan Shilajit, allowing for the smooth export of all Shilajit forms from Pakistan.</p>

            <h2>Returns and exchanges</h2>
            <p>At Organic Aprico, client satisfaction is our top priority. Local family business since 1972; SECP registered in 2020, exporting shilajit directly since 2020. We have consistently met our client's expectations. If there is any issue with your bottle of Shilajit Drops, or a mistake on our part, contact us within <strong>3 days of delivery</strong> for an exchange or return — for national and international clients alike. See our refund policy for the conditions.</p>

            <h2>Ordering Information</h2>
            <p>You can order Shilajit Drop on the website, through WhatsApp, or by phone for national clients.</p>
            <p>We offer Shilajit Price per kg for international customers searching for Himalayan Shilajit in bulk. Please get in touch with us via the provided phone number, WhatsApp, or email for further details. We have 1M+ satisfied customers worldwide.</p>
            <p>We are proud to say that organic Aprico never compromises on the quality of Shilajit and always delivers parcels on time because we have export licenses that help us serve clients worldwide.</p>
          </div>

          <div class="tabs-nav">
            <button class="tab-btn" :class="{ active: activeTab === 'lab' }" @click="activeTab = 'lab'">Lab Reports</button>
            <button class="tab-btn" :class="{ active: activeTab === 'howto' }" @click="activeTab = 'howto'">How to Use</button>
          </div>
          <div v-show="activeTab === 'lab'" class="tab-content">
            <h2>Third-Party Lab Reports</h2>
            <p>Every batch of Shilajit Drops is tested by independent laboratories. Below are the latest reports.</p>
            <div class="lab-grid">
              <div class="lab-img-item clickable" @click="openLightbox('/images/lab-reports/eurofins-fulvic-acid.jpg', 'Eurofins fulvic acid verification')">
                <img src="/images/lab-reports/eurofins-fulvic-acid.jpg" alt="Eurofins fulvic acid verification" loading="lazy" />
                <span class="zoom-hint"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35M11 8v6M8 11h6"/></svg></span>
              </div>
              <div class="lab-img-item clickable" @click="openLightbox('/images/lab-reports/pcsir-heavy-metals-microbiological.jpg', 'PCSIR heavy metals & microbiological report')">
                <img src="/images/lab-reports/pcsir-heavy-metals-microbiological.jpg" alt="PCSIR heavy metals & microbiological report" loading="lazy" />
                <span class="zoom-hint"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35M11 8v6M8 11h6"/></svg></span>
              </div>
              <div class="lab-img-item clickable" @click="openLightbox('/images/lab-reports/pcsir-aflatoxin.jpg', 'PCSIR aflatoxin test')">
                <img src="/images/lab-reports/pcsir-aflatoxin.jpg" alt="PCSIR aflatoxin test" loading="lazy" />
                <span class="zoom-hint"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35M11 8v6M8 11h6"/></svg></span>
              </div>
            </div>
            <h3>Certifications</h3>
            <div class="cert-grid">
              <div class="cert-img-item clickable" @click="openLightbox('/images/certifications/iso-9001.webp', 'ISO 9001 certification')">
                <img src="/images/certifications/iso-9001.webp" alt="ISO 9001 certification" loading="lazy" />
                <span class="zoom-hint"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35M11 8v6M8 11h6"/></svg></span>
              </div>
              <div class="cert-img-item clickable" @click="openLightbox('/images/certifications/iso-22000.webp', 'ISO 22000 certification')">
                <img src="/images/certifications/iso-22000.webp" alt="ISO 22000 certification" loading="lazy" />
                <span class="zoom-hint"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35M11 8v6M8 11h6"/></svg></span>
              </div>
              <div class="cert-img-item clickable" @click="openLightbox('/images/certifications/halal.webp', 'Halal certification')">
                <img src="/images/certifications/halal.webp" alt="Halal certification" loading="lazy" />
                <span class="zoom-hint"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35M11 8v6M8 11h6"/></svg></span>
              </div>
              <div class="cert-img-item clickable" @click="openLightbox('/images/certifications/gmp.webp', 'GMP certification')">
                <img src="/images/certifications/gmp.webp" alt="GMP certification" loading="lazy" />
                <span class="zoom-hint"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35M11 8v6M8 11h6"/></svg></span>
              </div>
              <div class="cert-img-item clickable" @click="openLightbox('/images/certifications/haccp.webp', 'HACCP certification')">
                <img src="/images/certifications/haccp.webp" alt="HACCP certification" loading="lazy" />
                <span class="zoom-hint"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35M11 8v6M8 11h6"/></svg></span>
              </div>
              <div class="cert-img-item clickable" @click="openLightbox('/images/certifications/company-registration.webp', 'Company registration')">
                <img src="/images/certifications/company-registration.webp" alt="Company registration" loading="lazy" />
                <span class="zoom-hint"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35M11 8v6M8 11h6"/></svg></span>
              </div>
            </div>
          </div>
          <div v-show="activeTab === 'howto'" class="tab-content">
            <h2>How to Use Shilajit Drops</h2>
            <h3>Recommended Dosage</h3>
            <p>Add <strong>9 drops</strong> to a glass of lukewarm water, milk, herbal tea, or coffee. Stir well and drink. Take <strong>twice daily</strong> — once in the morning and once in the evening.</p>

            <h3>Step-by-Step</h3>
            <ol>
              <li>Shake the bottle gently before each use</li>
              <li>Measure 9 drops (approximately 0.5 ml) using the dropper</li>
              <li>Add to 150–200 ml of lukewarm water, milk, or tea</li>
              <li>Stir until evenly mixed — the liquid will turn dark amber</li>
              <li>Drink immediately for best results</li>
            </ol>

            <h3>When to Take</h3>
            <ul>
              <li><strong>Morning (empty stomach)</strong></li>
              <li><strong>Evening</strong> &mdash; the second daily serving</li>
            </ul>

            <h3>Liquid vs Resin: Which Should You Choose?</h3>
            <table class="wholesale-table">
              <thead><tr><th>Feature</th><th>Drops</th><th>Resin</th></tr></thead>
              <tbody>
                <tr><td>Fulvic Acid</td><td class="highlight">73.4% (74.9% total humic extract)</td><td class="highlight">73.4% (74.9% total humic extract)</td></tr>
                <tr><td>Convenience</td><td>Ready to use</td><td>Needs dissolving</td></tr>
                <tr><td>Portability</td><td>Travel-friendly dropper</td><td>Jar</td></tr>
                <tr><td>Purity</td><td>Resin + glacier water</td><td>Raw resin</td></tr>
                <tr><td>Best for</td><td>Busy lifestyles, travel</td><td>Maximum purity</td></tr>
              </tbody>
            </table>

            <h3>Storage</h3>
            <p>Store in a cool, dry place away from direct sunlight. Shelf life is <strong>3 years</strong> from the date of packaging. Keep the cap tightly closed after each use.</p>

            <h3>Tips</h3>
            <ul>
              <li>Always use <strong>lukewarm water</strong> — cold water slows dissolution</li>
              <li>Start with 5 drops twice daily for the first week if you are new to shilajit</li>
              <li>Consistent daily use makes it easier to remember</li>
              <li>Do not exceed 18 drops per day unless advised by a healthcare professional</li>
            </ul>
          </div>
        </div>
      </section>

      <section class="reviews-section" id="google-reviews">
        <div class="wrap">
          <div class="reviews-header">
            <h2>Rated on Google</h2>
            <div class="reviews-summary">
              <div class="reviews-avg">
                <span class="avg-score">4.8</span>
                <div class="avg-stars">
                  <svg v-for="n in 5" :key="n" class="star filled" width="16" height="16" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                </div>
                <span class="avg-count">From 52 Google reviews</span>
              </div>
            </div>
          </div>
          <p class="reviews-note">
            We do not publish customer reviews on this site. Our rating comes straight from our Google Business Profile:
            <a href="https://maps.app.goo.gl/PPcqPsNFQVmvtFU27" target="_blank" rel="noopener" class="add-review-link">View our 4.8/5 rating from 52 Google reviews</a>
          </p>
        </div>
      </section>

      <section class="guarantee-section">
        <div class="wrap">
          <div class="guarantee-card">
            <div class="guarantee-icon">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            </div>
            <div class="guarantee-text">
              <h2>3-Day Return / Exchange Window</h2>
              <p>If your bottle of Shilajit Drops does not match the quality you ordered, contact us within 3 days of delivery for an exchange or return. Every return is inspected on arrival. Full terms are in our refund policy.</p>
            </div>
          </div>
        </div>
      </section>

      <section class="related-section">
        <div class="wrap">
          <h2>You might also like</h2>
          <div class="related-grid">
            <NuxtLink to="/products/shilajit" class="related-card">
              <div class="related-card-img">
                <img src="/images/products/shilajit-resin-gift-set-jar-scoop.webp" alt="Shilajit Resin" loading="lazy" />
              </div>
              <div class="related-card-body">
                <h3>Shilajit Resin</h3>
                <p>Gold-grade raw resin. 74.9% total humic extract (73.4% fulvic acid), sun-dried 40+ days.</p>
                <span class="related-card-price">From Rs 1,500</span>
              </div>
            </NuxtLink>
            <NuxtLink to="/products/pure-himalayan-shilajit-resin-wholesale" class="related-card">
              <div class="related-card-img">
                <img src="/images/products/wholesale-hero.jpg" alt="Wholesale Shilajit" loading="lazy" />
              </div>
              <div class="related-card-body">
                <h3>Wholesale Resin</h3>
                <p>Bulk shilajit for resellers, brands and retailers.</p>
                <span class="related-card-price">From Rs 95,000/kg</span>
              </div>
            </NuxtLink>
            <NuxtLink to="/certifications" class="related-card">
              <div class="related-card-img">
                <img src="/images/certifications/halal.webp" alt="Certifications" loading="lazy" />
              </div>
              <div class="related-card-body">
                <h3>Our Certifications</h3>
                <p>Lab tested, Halal, GMP and HACCP certified.</p>
                <span class="related-card-price">View reports →</span>
              </div>
            </NuxtLink>
          </div>
        </div>
      </section>
    </main>
    <AppFooter />
    <CartDrawer />
    <AppToast />
    <Teleport to="body">
      <div v-if="lightbox.src" class="lightbox-backdrop" @click="closeLightbox">
        <button type="button" class="lightbox-close" aria-label="Close" @click="closeLightbox">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </button>
        <div class="lightbox-content" @click.stop>
          <img :src="lightbox.src" :alt="lightbox.alt" />
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { PRODUCTS, formatPrice } from '~/data/products'
import { isPromoActive } from '#shared/utils/promotions'
import { buildProductJsonLd, buildBreadcrumbJsonLd } from '~/utils/seo'
import { trackViewItem } from '~/utils/analytics'

const { count: cartCount, add: addToCart, openDrawer: openCart } = useCart()
const toast = useToast()

const product = PRODUCTS.find(p => p.key === 'drops')!
const promoActive = isPromoActive()
const productTitle = 'Shilajit Drops Price in Pakistan — Liquid Himalayan Shilajit'

const selectedSize = ref(product.defaultSize)
const qty = ref(1)
const justAdded = ref(false)
const activeTab = ref('lab')
const activeImage = ref(0)

onMounted(() => trackViewItem('drops', selectedSize.value))

const lightbox = reactive({ src: '', alt: '' })

function openLightbox(src: string, alt: string) {
  lightbox.src = src
  lightbox.alt = alt
  if (import.meta.client) document.body.classList.add('no-scroll')
}

function closeLightbox() {
  lightbox.src = ''
  lightbox.alt = ''
  if (import.meta.client) document.body.classList.remove('no-scroll')
}

if (import.meta.client) {
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && lightbox.src) closeLightbox()
  }
  onMounted(() => document.addEventListener('keydown', onKey))
  onUnmounted(() => document.removeEventListener('keydown', onKey))
}

function prevImage() {
  activeImage.value = (activeImage.value - 1 + galleryImages.value.length) % galleryImages.value.length
}
function nextImage() {
  activeImage.value = (activeImage.value + 1) % galleryImages.value.length
}

// Per-variant galleries: the 30 ml and 60 ml bottles each have their own
// product photos, so switching size swaps the whole gallery.
const variantGalleries: Record<string, { images: string[]; alts: string[] }> = {
  '30ml': {
    images: [
      '/images/products/shilajit-drops-30ml-bottle-and-box.webp',
      '/images/products/shilajit-drops-30ml-bottle-front.webp',
      '/images/products/shilajit-drops-30ml-ingredients-and-seals.webp',
      '/images/products/shilajit-drops-30ml-supplement-facts.webp',
      '/images/products/shilajit-drops-30ml-box-back-summary.webp',
    ],
    alts: [
      'Organic Aprico Himalayan Shilajit Drops 30 ml bottle beside the green gift box',
      'Organic Aprico Shilajit Drops 30 ml dropper bottle front label',
      'Shilajit Drops 30 ml bottle back showing ingredients, QR code and quality seals',
      'Shilajit Drops 30 ml supplement facts label with 700 mg serving size',
      'Shilajit Drops 30 ml box back with purification and 85+ mineral benefits',
    ],
  },
  '60ml': {
    images: [
      '/images/products/shilajit-drops-60ml-bottle-and-box.webp',
      '/images/products/shilajit-drops-60ml-box-front.webp',
      '/images/products/shilajit-drops-60ml-bottle-and-supplement-facts-box.webp',
      '/images/products/shilajit-drops-60ml-gift-box-open.webp',
      '/images/products/shilajit-drops-60ml-box-supplement-facts.webp',
      '/images/products/shilajit-drops-60ml-box-side-certifications.webp',
      '/images/products/shilajit-drops-60ml-box-back-summary.webp',
      '/images/products/shilajit-drops-60ml-box-side-icons.webp',
      '/images/products/shilajit-drops-60ml-bottle-front.webp',
      '/images/products/shilajit-drops-60ml-bottle-supplement-facts.webp',
      '/images/products/shilajit-drops-60ml-bottle-ingredients.webp',
    ],
    alts: [
      'Organic Aprico Himalayan Shilajit Drops 60 ml bottle beside the green gift box',
      'Organic Aprico Shilajit Drops 60 ml box front with gold dropper',
      'Shilajit Drops 60 ml bottle with the box supplement facts panel',
      'Organic Aprico Shilajit Drops 60 ml open presentation gift box',
      'Shilajit Drops 60 ml box back with supplement facts and suggested use',
      'Shilajit Drops 60 ml box side with quality certification icons and product of Pakistan',
      'Shilajit Drops 60 ml box back summarising purification and 85+ minerals',
      'Shilajit Drops 60 ml box side with organic quality icons and product of Pakistan',
      'Organic Aprico Shilajit Drops 60 ml dropper bottle front label',
      'Shilajit Drops 60 ml bottle with supplement facts and organic certifications',
      'Shilajit Drops 60 ml bottle back with ingredients and quality seals',
    ],
  },
}

const defaultGallery = variantGalleries['60ml']

const galleryImages = computed(() => variantGalleries[selectedSize.value]?.images ?? defaultGallery.images)
const galleryAlts = computed(() => variantGalleries[selectedSize.value]?.alts ?? defaultGallery.alts)

watch(selectedSize, () => { activeImage.value = 0 })

const currentVariant = computed(() =>
  product.sizes.find(s => s.id === selectedSize.value)!
)

function onAdd() {
  addToCart('drops', selectedSize.value, qty.value)
  justAdded.value = true
  toast.show(`Added ${qty.value} x Shilajit Drops ${currentVariant.value.label} to cart`)
  setTimeout(() => { justAdded.value = false }, 1400)
}

useSeoMeta({
  title: 'Liquid Shilajit Drops | 73.4% Fulvic Acid, Lab Tested',
  description: 'Liquid Himalayan shilajit drops in 30 ml and 60 ml. 73.4% fulvic acid, 74.9% total humic extract, 85+ minerals, oil- and alcohol-free. 9 drops twice daily. COD nationwide.',
  ogTitle: 'Liquid Shilajit Drops — Lab Tested, COD Nationwide',
  ogDescription: 'Liquid Himalayan shilajit in 30 ml and 60 ml. 73.4% fulvic acid, 74.9% total humic extract, 85+ minerals, oil- and alcohol-free. COD nationwide.',
  ogImage: '/images/products/shilajit-drops-60ml-bottle-and-box.webp',
  ogType: 'product',
})

useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify(buildProductJsonLd(product, {
        url: '/products/shilajit-drops',
        images: galleryImages.value,
        skuPrefix: 'OA-SHILAJIT-DROPS',
                name: 'Shilajit Drops — Liquid Himalayan Shilajit',
        description: 'Liquid shilajit produced by dissolving pure Himalayan shilajit resin in mineral-rich glacier water. 73.4% fulvic acid, 74.9% total humic extract, 85+ trace minerals. Oil-free and alcohol-free.',
        additionalProperties: [
          { name: 'Fulvic acid', value: '73.4%' },
          { name: 'Total humic extract', value: '74.9%' },
          { name: 'Trace minerals', value: '85+' },
          { name: 'Serving size', value: '9 drops twice daily' },
        ],
        returnWindowDays: 3,
        shippingDetails: {
          handlingTime: { minValue: 0, maxValue: 1 },
          transitTime: { minValue: 3, maxValue: 5 },
          shippingCountries: ['PK', 'GB', 'US', 'CA', 'AU'],
        },
      })),
    },
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify(buildBreadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Products', path: '/products' },
        { name: 'Shilajit Drops' },
      ])),
    },
  ],
})
</script>

<template>
  <div>
    <AppNav :count="cartCount" @open-cart="openCart" />
    <main id="top">
      <HeroSection />
      <PromoBand />
      <AboutSection />
      <ProductsSection @add-to-cart="onAddToCart" />
      <BenefitsSection />
      <PurificationSection />
      <ComparisonTable />
      <CertificationsSection />
      <FaqSection />
      <BlogPreview />
    </main>
    <AppFooter />
    <AltitudeRail />
    <CartDrawer />
    <StickyAddToCart @add="onAddToCart" />
    <AppToast />
  </div>
</template>

<script setup lang="ts">
import { PRODUCTS } from '~/data/products'
import { FREE_DROPS_PROMO, isPromoActive } from '#shared/utils/promotions'
import { trackViewItemList } from '~/utils/analytics'

const { count: cartCount, add: addToCart, openDrawer: openCart, getItemName, getVariantLabel, getVariantPrice, formatPrice } = useCart()
const toast = useToast()
const promoActive = isPromoActive()

onMounted(() => {
  trackViewItemList('homepage_products', PRODUCTS.map(p => ({ product: p.key, size: p.defaultSize, qty: 1 })))
})

function onAddToCart(product: string, size: string, qty: number) {
  addToCart(product, size, qty)
  const name = getItemName(product)
  const label = getVariantLabel(product, size)
  const gift = promoActive &&
    product === FREE_DROPS_PROMO.buyProduct &&
    size === FREE_DROPS_PROMO.buySize
  toast.show(`Added ${qty} x ${name} ${label} to cart${gift ? ' + free 30 ml drops' : ''}`)
}

// The hero product shot is the LCP element. Preload it only on the homepage so
// other routes never pay for an image they do not render.
useHead({
  link: [
    {
      rel: 'preload',
      as: 'image',
      type: 'image/webp',
      href: '/images/products/shilajit-resin-gift-set-jar-scoop-400.webp',
      imagesrcset: '/images/products/shilajit-resin-gift-set-jar-scoop-250.webp 250w, /images/products/shilajit-resin-gift-set-jar-scoop-400.webp 400w, /images/products/shilajit-resin-gift-set-jar-scoop-500.webp 500w',
      imagesizes: '(max-width: 480px) 54vw, (max-width: 900px) 60vw, 360px',
      fetchpriority: 'high',
    },
  ],
})

useSeoMeta({
  title: 'Organic Aprico | Pure Himalayan Shilajit from Skardu',
  description: 'Pure Himalayan shilajit from above 17,000 ft in Skardu. 73.4% fulvic acid, 8-stage purification, PCSIR and Eurofins lab tested. Resin, drops and wholesale.',
  ogTitle: 'Organic Aprico | Pure Himalayan Shilajit',
  ogDescription: 'Gold-grade Himalayan shilajit from 17,000 ft. 74.9% total humic extract (73.4% fulvic acid), 8-stage purification, lab tested. Resin, drops and wholesale.',
  ogSiteName: 'Organic Aprico',
  ogType: 'website',
  twitterCard: 'summary_large_image',
})
</script>

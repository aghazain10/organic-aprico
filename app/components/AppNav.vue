<template>
  <div v-if="promoVisible" class="promo-spacer" aria-hidden="true"></div>
  <div v-if="promoVisible" class="promo-bar" role="region" aria-label="Free drops with 50 g resin">
    <div class="promo-bar-inner">
      <NuxtLink to="/offers/free-shilajit-drops" class="promo-bar-link" @click="onPromoClick">
        <span class="promo-bar-gift">Free 30 ml drops</span>
        <span class="promo-bar-text">with every 50 g Shilajit Resin</span>
        <span class="promo-bar-cta">See the offer →</span>
      </NuxtLink>
      <button type="button" class="promo-bar-close" aria-label="Dismiss this offer" @click="dismissPromo">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
    </div>
  </div>

  <header class="nav" :class="{ scrolled, 'nav--promo': promoVisible }">
    <div class="wrap nav-inner">
      <a href="/#top" class="brand">
        <img
          src="/images/logo-96.png"
          srcset="/images/logo-96.png 96w, /images/logo-192.png 192w"
          sizes="46px"
          alt=""
          width="46"
          height="46"
          class="brand-logo"
          fetchpriority="high"
        >
        <span class="brand-copy">
          Organic Aprico
          <span class="brand-sub">Skardu, Gilgit Baltistan</span>
        </span>
      </a>
      <nav class="nav-links" aria-label="Main">
        <div class="nav-dropdown">
          <NuxtLink to="/products/shilajit" class="nav-dropdown-trigger">
            Shop
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
          </NuxtLink>
          <div class="nav-dropdown-menu">
            <NuxtLink to="/products">
              <strong>All Products</strong>
              <span>Resin, drops and wholesale prices</span>
            </NuxtLink>
            <NuxtLink to="/offers/free-shilajit-drops">
              <strong>Free Drops Offer</strong>
              <span>Free 30 ml with every 50 g resin</span>
            </NuxtLink>
            <NuxtLink to="/products/shilajit">
              <strong>Shilajit Resin</strong>
              <span>Gold-grade resin from Rs 1,500</span>
            </NuxtLink>
            <NuxtLink to="/products/shilajit-drops">
              <strong>Shilajit Drops</strong>
              <span>Liquid drops, 30ml &amp; 60ml</span>
            </NuxtLink>
            <NuxtLink to="/products/pure-himalayan-shilajit-resin-wholesale">
              <strong>Wholesale &amp; Private Label</strong>
              <span>Bulk resin from Rs 95,000/kg</span>
            </NuxtLink>
            <NuxtLink to="/blogs/blog">
              <strong>Shilajit Guides</strong>
              <span>Buying, purity and price guides</span>
            </NuxtLink>
            <NuxtLink to="/contact">
              <strong>Contact</strong>
              <span>Phone, WhatsApp, email &amp; Lahore hours</span>
            </NuxtLink>
            <NuxtLink to="/locations/lahore">
              <strong>Lahore Shop</strong>
              <span>DHA Main Blvd, open 11 AM&ndash;12 AM</span>
            </NuxtLink>
          </div>
        </div>
        <a href="/#about">Shilajit</a>
        <a href="/#benefits">What's inside</a>
        <a href="/#purification">Purification</a>
        <a href="/#difference">Why us</a>
        <NuxtLink to="/blogs/blog">Blog</NuxtLink>
        <NuxtLink to="/locations/lahore" class="nav-lahore">Lahore</NuxtLink>
        <NuxtLink to="/contact">Contact</NuxtLink>
      </nav>
      <div class="nav-actions">
        <button class="cart-btn" aria-label="Open cart" @click="emit('open-cart')">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M4 7h16l-1.2 11.2a2 2 0 0 1-2 1.8H7.2a2 2 0 0 1-2-1.8L4 7z"/>
            <path d="M9 7V5.5a3 3 0 0 1 6 0V7"/>
          </svg>
          <span class="cart-label">Cart</span>
          <span class="cart-count">{{ count }}</span>
        </button>
        <button class="menu-btn" aria-label="Open menu" @click="menuOpen = !menuOpen">
          <svg v-if="!menuOpen" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M4 7h16M4 12h16M4 17h16"/>
          </svg>
          <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M6 6l12 12M18 6L6 18"/>
          </svg>
        </button>
      </div>
    </div>

    <div class="mobile-menu" :class="{ open: menuOpen }" :inert="!menuOpen">
      <nav class="mobile-nav" aria-label="Mobile">
        <NuxtLink to="/offers/free-shilajit-drops" @click="close">Free Drops Offer</NuxtLink>
        <NuxtLink to="/products/shilajit" @click="close">Shilajit Resin</NuxtLink>
        <NuxtLink to="/products/shilajit-drops" @click="close">Shilajit Drops</NuxtLink>
        <NuxtLink to="/products/pure-himalayan-shilajit-resin-wholesale" @click="close">Wholesale &amp; Private Label</NuxtLink>
        <NuxtLink to="/blogs/blog" @click="close">Blog</NuxtLink>
        <a href="/#about" @click="close">Shilajit</a>
        <a href="/#benefits" @click="close">What's inside</a>
        <a href="/#purification" @click="close">Purification</a>
        <a href="/#difference" @click="close">Why us</a>
        <NuxtLink to="/purification" @click="close">Purification Process</NuxtLink>
        <NuxtLink to="/certifications" @click="close">Certifications</NuxtLink>
        <NuxtLink to="/contact" @click="close">Contact</NuxtLink>
        <NuxtLink to="/locations/lahore" @click="close">Lahore Shop</NuxtLink>
      </nav>
    </div>
  </header>
</template>

<script setup lang="ts">
import { FREE_DROPS_PROMO, isPromoActive } from '#shared/utils/promotions'
import { trackEvent } from '~/utils/analytics'

const props = defineProps<{ count: number }>()
const emit = defineEmits<{ 'open-cart': [] }>()

const promoActive = ref(isPromoActive())
// The homepage is prerendered, so its HTML cannot know the visitor's cookie.
// Render the bar on the first pass (matching that HTML) and let an inline head
// script hide it before paint; onMounted then removes it from the DOM.
const promoDismissed = ref(false)
const promoVisible = computed(() => promoActive.value && !promoDismissed.value)

useHead({
  script: [
    {
      innerHTML:
        "try{if(document.cookie.indexOf('oa-promo-dismissed=')>-1)document.documentElement.classList.add('oa-promo-hidden')}catch(e){}",
    },
  ],
})

const scrolled = ref(false)
const menuOpen = ref(false)

function dismissPromo() {
  promoDismissed.value = true
  document.cookie = `oa-promo-dismissed=1; max-age=${60 * 60 * 24 * 7}; path=/; samesite=lax`
  trackEvent('promo_dismissed', {
    promo_id: FREE_DROPS_PROMO.id,
    placement: 'announcement_bar',
  })
}

function onPromoClick() {
  trackEvent('promo_click', {
    promo_id: FREE_DROPS_PROMO.id,
    placement: 'announcement_bar',
  })
}

function close() {
  menuOpen.value = false
}

function onScroll() {
  scrolled.value = window.scrollY > 24
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })

  // The homepage is prerendered, so re-check the live date on the client;
  // otherwise a build from December could keep showing an offer that ended.
  promoActive.value = isPromoActive()
  try {
    promoDismissed.value = document.cookie
      .split('; ')
      .some((part) => part.startsWith('oa-promo-dismissed='))
  } catch {
    // Cookies can be blocked; the rest of the header still works.
  }

  if (promoVisible.value) {
    try {
      if (!sessionStorage.getItem('oa-promo-impression')) {
        sessionStorage.setItem('oa-promo-impression', '1')
        trackEvent('promo_impression', {
          promo_id: FREE_DROPS_PROMO.id,
          placement: 'announcement_bar',
        })
      }
    } catch {
      // Storage can be blocked; the bar still works without impression tracking.
    }
  }
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
})

watch(menuOpen, (open) => {
  if (import.meta.server) return
  document.body.classList.toggle('no-scroll', open)
})
</script>

<style scoped>
/* Announcement bar. The spacer is in normal flow so every page keeps its
   existing nav offset; the bar itself is fixed above the fixed header. */
.promo-spacer {
  height: var(--promo-h);
}

/* A dismissed visitor is handled before first paint by the inline head script
   (see AppNav's useHead): CSS hides the bar so a prerendered page never flashes
   it or shifts layout, and hydration stays in sync. */
:global(html.oa-promo-hidden) .promo-bar,
:global(html.oa-promo-hidden) .promo-spacer {
  display: none;
}
:global(html.oa-promo-hidden) .nav.nav--promo {
  top: 0;
}

.promo-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: var(--promo-h);
  z-index: 55;
  background: linear-gradient(90deg, var(--gold), var(--gold-bright));
  color: #120d04;
}

.promo-bar-inner {
  position: relative;
  height: 100%;
  width: min(var(--wrap), 100% - 2 * var(--gutter));
  margin-inline: auto;
  padding-inline: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.promo-bar-link {
  display: inline-flex;
  align-items: center;
  gap: .45rem;
  min-width: 0;
  color: inherit;
  font-size: .82rem;
  letter-spacing: .01em;
  white-space: nowrap;
}
.promo-bar-link:hover { color: #120d04; }
.promo-bar-gift {
  font-weight: 700;
  font-size: .74rem;
  text-transform: uppercase;
  letter-spacing: .06em;
}
.promo-bar-text { font-weight: 500; }
.promo-bar-cta {
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.promo-bar-close {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 1.7rem;
  height: 1.7rem;
  display: grid;
  place-items: center;
  color: #120d04;
  opacity: .68;
}
.promo-bar-close:hover { opacity: 1; }

.nav.nav--promo { top: var(--promo-h); }

@media (max-width: 720px) {
  .promo-bar-inner { padding-inline: 2.2rem; }
  .promo-bar-link { font-size: .76rem; }
  .promo-bar-cta { display: none; }
}

@media (max-width: 380px) {
  .promo-bar-text { display: none; }
}

/* Shop dropdown: links stay in the DOM on every page so products and the blog
   are crawlable from the whole site, not just the homepage. */
.nav-dropdown {
  position: relative;
}
.nav-dropdown-trigger {
  display: inline-flex;
  align-items: center;
  gap: .35rem;
}
.nav-dropdown-trigger:hover { color: var(--cream); }
.nav-dropdown-menu {
  position: absolute;
  top: calc(100% + .9rem);
  left: -.9rem;
  min-width: 17rem;
  display: flex;
  flex-direction: column;
  padding: .5rem;
  background: rgba(9, 8, 5, .97);
  border: 1px solid var(--line);
  box-shadow: 0 18px 40px rgba(0, 0, 0, .45);
  opacity: 0;
  visibility: hidden;
  transform: translateY(-6px);
  transition: opacity .2s var(--ease), transform .2s var(--ease), visibility .2s;
}
.nav-dropdown:hover .nav-dropdown-menu,
.nav-dropdown:focus-within .nav-dropdown-menu {
  opacity: 1;
  visibility: visible;
  transform: none;
}
.nav-dropdown-menu a {
  display: flex;
  flex-direction: column;
  gap: .15rem;
  padding: .6rem .8rem;
}
.nav-dropdown-menu a:hover { background: rgba(201, 162, 74, .07); }
.nav-dropdown-menu strong {
  font-weight: 500;
  color: var(--cream);
}
.nav-dropdown-menu span {
  font-size: .82rem;
  color: var(--stone);
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: .5rem;
}

@media (max-width: 1200px) {
  .nav-links { gap: 1.25rem; font-size: .9rem; }
  .nav-lahore { display: none; }
}

.menu-btn {
  display: none;
  width: 2.5rem;
  height: 2.5rem;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--line);
  color: var(--cream);
  transition: border-color .25s var(--ease);
}
.menu-btn:hover { border-color: var(--gold); }

.mobile-menu {
  display: none;
}

@media (max-width: 1000px) {
  .nav-links { display: none; }
  .menu-btn { display: inline-flex; }
  .cart-label { display: none; }
  .cart-btn { padding: .55rem .7rem; }

  .mobile-menu {
    display: block;
    position: absolute;
    top: 76px;
    left: 0;
    right: 0;
    background: rgba(7, 6, 4, .95);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border-bottom: 1px solid var(--line);
    max-height: 0;
    overflow: hidden;
    transition: max-height .35s var(--ease);
  }
  .mobile-menu.open {
    max-height: 640px;
    overflow-y: auto;
  }
  .mobile-nav {
    display: flex;
    flex-direction: column;
    padding: .5rem 0;
  }
  .mobile-nav a {
    display: block;
    padding: .85rem var(--gutter);
    color: var(--stone);
    font-size: .98rem;
    transition: color .2s, background-color .2s;
  }
  .mobile-nav a:hover {
    color: var(--cream);
    background: rgba(201, 162, 74, .06);
  }
}
</style>

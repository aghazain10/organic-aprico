export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },

  future: { compatibilityVersion: 4 },

  // Inline the global stylesheet in the server-rendered HTML. It removes the
  // last render-blocking request from the critical path (the entry CSS link).
  features: { inlineStyles: true },

  modules: [
    '@pinia/nuxt',
    'pinia-plugin-persistedstate/nuxt',
    '@vueuse/nuxt',
  ],

  css: ['~/assets/css/main.css', '~/assets/css/products.css'],

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1',
      title: 'Organic Aprico | Pure Himalayan Shilajit from Skardu',
      meta: [
        { name: 'google-site-verification', content: 'CR8PQCtknuk47Lm1W0hwZnJvEpi5WvSRiZMAAkQLpBk' },
        { name: 'description', content: 'Licensed extractor of gold-grade Himalayan shilajit from Skardu, Gilgit-Baltistan. 73.4% fulvic acid and 74.9% total humic extract, 8-stage purification, PCSIR and Eurofins tested.' },
        { property: 'og:site_name', content: 'Organic Aprico' },
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: 'Organic Aprico | Pure Himalayan Shilajit' },
        { property: 'og:description', content: 'Gold-grade Himalayan shilajit from above 17,000 feet. 73.4% fulvic acid, 74.9% total humic extract, 8-stage purification, lab tested.' },
        { name: 'twitter:card', content: 'summary_large_image' },
      ],
      link: [
        // Start the critical font download immediately instead of waiting for
        // the render-blocking stylesheet to arrive and point at it.
        { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/manrope-latin.woff2', crossorigin: 'anonymous' },
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
      ],
      script: [
        {
          src: '//widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js',
          type: 'text/javascript',
          async: true,
          body: false,
        },
        {
          // Set up the dataLayer immediately (analytics helpers push events into
          // it and GTM replays queued events when it loads). The large GTM bundle
          // is fetched on the first interaction, with a delayed fallback so
          // passive readers are still tracked. Keeping ~200 KiB of third-party
          // JS out of the load window protects FCP, LCP, SI and TBT.
          innerHTML: `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date());
(function () {
  var loaded = false;
  function loadGTM() {
    if (loaded) return;
    loaded = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-TN23RTLK';
    document.head.appendChild(s);
  }
  ['pointerdown', 'keydown', 'touchstart', 'scroll'].forEach(function (type) {
    window.addEventListener(type, loadGTM, { once: true, passive: true });
  });
  window.addEventListener('load', function () {
    setTimeout(loadGTM, 4000);
  }, { once: true });
})();`,
        },
        {
          type: 'application/ld+json',
          // A single Organization node (with one PostalAddress — `address` is not a
          // list) plus one LocalBusiness per physical outlet, tied back to the
          // organization via parentOrganization.
          innerHTML: JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'Organization',
                '@id': 'https://organicaprico.com/#organization',
                name: 'Organic Aprico',
                alternateName: 'Organic Aprico Skardu',
                url: 'https://organicaprico.com',
                logo: 'https://organicaprico.com/images/logo.png',
                description: 'Licensed extractor and exporter of gold-grade Himalayan shilajit from Skardu, Gilgit Baltistan. Local family business since 1972; SECP registered in 2020.',
                foundingDate: '1972',
                founder: { '@type': 'Person', name: 'Nawaz Ali' },
                knowsAbout: ['Himalayan shilajit', 'Shilajit purification', 'Fulvic acid', 'Heavy-metal testing', 'Gilgit-Baltistan'],
                sameAs: [
                  'https://www.instagram.com/organicaprico',
                  'https://www.facebook.com/organicaprico',
                  'https://www.youtube.com/channel/UCcrK0S34MpmCCT5ls-tnO_g',
                  'https://www.tiktok.com/@organicaprico',
                  'https://www.linkedin.com/in/organicaprico',
                  'https://www.pinterest.com/organicapricoskardu',
                ],
                contactPoint: [
                  {
                    '@type': 'ContactPoint',
                    contactType: 'customer service',
                    telephone: '+92-331-1116915',
                    email: 'info@organicaprico.com',
                    areaServed: ['PK', 'GB', 'US', 'CA', 'AU'],
                    availableLanguage: ['en', 'ur'],
                  },
                ],
                address: {
                  '@type': 'PostalAddress',
                  streetAddress: 'LASU House of Production',
                  addressLocality: 'Skardu',
                  addressRegion: 'Gilgit Baltistan',
                  postalCode: '16400',
                  addressCountry: 'PK',
                },
                location: [
                  { '@id': 'https://organicaprico.com/#skardu' },
                  { '@id': 'https://organicaprico.com/#lahore' },
                ],
              },
              {
                '@type': 'LocalBusiness',
                '@id': 'https://organicaprico.com/#skardu',
                name: 'Organic Aprico — Lasu House of Production',
                description: 'Shilajit raw-material collection and production hub in Skardu; purification takes place at our Lahore facility.',
                url: 'https://organicaprico.com/pages/about-us',
                image: 'https://organicaprico.com/images/logo.png',
                telephone: '+92-331-1116915',
                email: 'info@organicaprico.com',
                priceRange: 'Rs 1,500 – Rs 95,000/kg',
                currenciesAccepted: 'PKR',
                paymentAccepted: 'Cash on Delivery, Bank Transfer',
                address: {
                  '@type': 'PostalAddress',
                  streetAddress: 'LASU House of Production',
                  addressLocality: 'Skardu',
                  addressRegion: 'Gilgit Baltistan',
                  postalCode: '16400',
                  addressCountry: 'PK',
                },
                parentOrganization: { '@id': 'https://organicaprico.com/#organization' },
              },
              {
                '@type': 'LocalBusiness',
                '@id': 'https://organicaprico.com/#lahore',
                name: 'Organic Aprico — Lahore Organic Village',
                description: 'Organic Aprico retail outlet, purification facility and order dispatch office in Lahore.',
                url: 'https://organicaprico.com/locations/lahore',
                image: 'https://organicaprico.com/images/logo.png',
                telephone: '+92-331-1116915',
                email: 'info@organicaprico.com',
                priceRange: 'Rs 1,500 – Rs 95,000/kg',
                currenciesAccepted: 'PKR',
                paymentAccepted: 'Cash on Delivery, Bank Transfer',
                address: {
                  '@type': 'PostalAddress',
                  streetAddress: 'Lahore Organic Village, D.H.A. Main Blvd, near Adil Hospital',
                  addressLocality: 'Lahore',
                  addressRegion: 'Punjab',
                  postalCode: '54000',
                  addressCountry: 'PK',
                },
                geo: {
                  '@type': 'GeoCoordinates',
                  latitude: 31.490481,
                  longitude: 74.379432,
                },
                openingHoursSpecification: [
                  {
                    '@type': 'OpeningHoursSpecification',
                    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
                    opens: '11:00',
                    closes: '24:00',
                  },
                ],
                hasMap: 'https://maps.app.goo.gl/PPcqPsNFQVmvtFU27',
                sameAs: ['https://maps.app.goo.gl/PPcqPsNFQVmvtFU27'],
                areaServed: ['Lahore', 'Punjab', 'Pakistan'],
                parentOrganization: { '@id': 'https://organicaprico.com/#organization' },
              },
            ],
          }),
        },
      ],
    },
  },

  routeRules: {
    '/': { prerender: true },
    // Static assets: long TTL so repeat visits skip the download entirely.
    // Rename an image when you replace it — the URL never changes, so the
    // browser will not pick up a rewritten file otherwise.
    '/images/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    '/fonts/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    '/favicon.ico': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    '/apple-touch-icon.png': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    // /collections/** is handled by server/middleware/legacy-redirects.ts
    // (301 plain, 308 when a query string has to be preserved)
    '/checkout': { ssr: false, robots: 'noindex, nofollow', headers: { 'x-robots-tag': 'noindex, nofollow' } },
    '/admin/**': { ssr: false, robots: 'noindex, nofollow', headers: { 'x-robots-tag': 'noindex, nofollow' } },
    '/admin': { ssr: false, robots: 'noindex, nofollow', headers: { 'x-robots-tag': 'noindex, nofollow' } },
    // Never let a browser or proxy reuse an authenticated admin response.
    '/api/admin/**': { headers: { 'cache-control': 'no-store' } },
  },

  nitro: {
    compressPublicAssets: true,
  },

  experimental: {
    payloadExtraction: true,
  },
})

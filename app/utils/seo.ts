import type { Product } from '~/data/products'

export const SITE_URL = 'https://organicaprico.com'

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path
  return `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`
}

/** Last day of the quarter the given date falls in (YYYY-MM-DD, local time). */
export function endOfQuarterISO(from: Date = new Date()): string {
  const quarterEndMonth = Math.floor(from.getMonth() / 3) * 3 + 3
  const end = new Date(from.getFullYear(), quarterEndMonth, 0)
  const month = String(end.getMonth() + 1).padStart(2, '0')
  const day = String(end.getDate()).padStart(2, '0')
  return `${end.getFullYear()}-${month}-${day}`
}

export interface ShippingDuration {
  minValue: number
  maxValue: number
  /** Defaults to DAY. */
  unitCode?: string
}

/**
 * One shipping zone. Pass an array to ProductSchemaOptions.shippingDetails
 * when the rate or transit time differs by destination (e.g. domestic vs
 * international), so the markup matches the visible delivery text.
 */
export interface ShippingDetails {
  /** Shipping cost in PKR. Omit when the rate varies by order or destination. */
  shippingRate?: number
  handlingTime?: ShippingDuration
  transitTime?: ShippingDuration
  /** ISO 3166-1 alpha-2 codes we ship to. */
  shippingCountries?: string[]
  /** Single destination, used when only one country is served. */
  shippingDestination?: { '@type': 'PostalAddress', addressCountry: string }
}

export interface ProductSchemaOptions {
  /** Absolute or root-relative canonical URL of the product page. */
  url: string
  images: string[]
  /** Prefix for per-variant SKUs, e.g. OA-SHILAJIT-RESIN -> OA-SHILAJIT-RESIN-10G */
  skuPrefix: string
  /** Defaults to product.name */
  name?: string
  /** Defaults to product.description */
  description?: string
  /** Schema.org category path, e.g. 'Dietary Supplement > Herbal Supplement'. */
  category?: string
  /** Extra name/value pairs published as schema.org additionalProperty. */
  additionalProperties?: { name: string, value: string | number }[]
  /** Returns window in days. Emits hasMerchantReturnPolicy on the offer. */
  returnWindowDays?: number
  /**
   * ISO 3166-1 alpha-2 codes the return policy applies to. Defaults to
   * Pakistan plus the export markets we actually ship to.
   */
  returnCountries?: string[]
  /** One entry per shipping zone. Omit values that are not verified. */
  shippingDetails?: ShippingDetails | ShippingDetails[]
  /** @id of the seller Organization node, e.g. 'https://organicaprico.com/#organization'. */
  sellerId?: string
}

function quantitativeValue(duration: ShippingDuration) {
  return {
    '@type': 'QuantitativeValue',
    minValue: duration.minValue,
    maxValue: duration.maxValue,
    unitCode: duration.unitCode ?? 'DAY',
  }
}

export function buildProductJsonLd(product: Product, options: ProductSchemaOptions) {
  const prices = product.sizes.map((size) => size.price)
  const priceValidUntil = endOfQuarterISO()
  const name = options.name ?? product.name
  const seller: Record<string, unknown> = options.sellerId
    ? { seller: { '@id': options.sellerId } }
    : {}

  const offers: Record<string, unknown> = {
    '@type': 'AggregateOffer',
    url: absoluteUrl(options.url),
    priceCurrency: 'PKR',
    lowPrice: Math.min(...prices),
    highPrice: Math.max(...prices),
    offerCount: product.sizes.length,
    priceValidUntil,
    ...seller,
    offers: product.sizes.map((size) => ({
      '@type': 'Offer',
      name: `${name} — ${size.label}`,
      sku: `${options.skuPrefix}-${size.id.toUpperCase()}`,
      url: absoluteUrl(options.url),
      price: size.price,
      priceCurrency: 'PKR',
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      priceValidUntil,
      ...seller,
      ...(options.returnWindowDays
        ? {
            hasMerchantReturnPolicy: {
              '@type': 'MerchantReturnPolicy',
              applicableCountry: options.returnCountries ?? ['PK', 'GB', 'US', 'CA', 'AU'],
              returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
              merchantReturnDays: options.returnWindowDays,
              returnMethod: 'https://schema.org/ReturnByMail',
            },
          }
        : {}),
    })),
  }

  if (options.shippingDetails) {
    const zones = Array.isArray(options.shippingDetails)
      ? options.shippingDetails
      : [options.shippingDetails]
    offers.shippingDetails = zones.map((zone) => {
      const destinations = zone.shippingCountries?.length
        ? zone.shippingCountries.map((country) => ({
            '@type': 'PostalAddress',
            addressCountry: country,
          }))
        : zone.shippingDestination
        ? [zone.shippingDestination]
        : []
      return {
        '@type': 'OfferShippingDetails',
        ...(typeof zone.shippingRate === 'number'
          ? {
              shippingRate: {
                '@type': 'MonetaryAmount',
                value: zone.shippingRate,
                currency: 'PKR',
              },
            }
          : {}),
        ...(destinations.length
          ? { shippingDestination: destinations.length === 1 ? destinations[0] : destinations }
          : {}),
        ...(zone.handlingTime
          ? { handlingTime: quantitativeValue(zone.handlingTime) }
          : {}),
        ...(zone.transitTime
          ? { transitTime: quantitativeValue(zone.transitTime) }
          : {}),
      }
    })
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    description: options.description ?? product.description,
    image: options.images.map(absoluteUrl),
    brand: { '@type': 'Brand', name: 'Organic Aprico' },
    ...(options.category ? { category: options.category } : {}),
    ...(options.additionalProperties?.length
      ? {
          additionalProperty: options.additionalProperties.map((prop) => ({
            '@type': 'PropertyValue',
            name: prop.name,
            value: prop.value,
          })),
        }
      : {}),
    offers,
  }
}

export interface FaqItem {
  q: string
  a: string | string[]
}

export function buildFaqJsonLd(faqs: FaqItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: Array.isArray(faq.a) ? faq.a.join(' ') : faq.a,
      },
    })),
  }
}

export interface BreadcrumbItem {
  name: string
  /** Root-relative path; omit for the current (last) item. */
  path?: string
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      ...(item.path ? { item: absoluteUrl(item.path) } : {}),
    })),
  }
}

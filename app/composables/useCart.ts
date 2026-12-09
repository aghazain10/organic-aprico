import { PRODUCTS, formatPrice } from '~/data/products'
import type { Product, ProductVariant } from '~/data/products'
import { FREE_DROPS_PROMO, isPromoActive, promoGiftQty, promoGiftValue } from '#shared/utils/promotions'
import { trackAddToCart, trackEvent, trackRemoveFromCart, trackViewCart } from '~/utils/analytics'

export interface CartItem {
  product: string
  size: string
  qty: number
  /** True for a derived free-gift line. Gift lines are never persisted. */
  gift?: boolean
}

const STORAGE_KEY = 'oa-cart'

function getVariant(productKey: string, sizeId: string): ProductVariant | undefined {
  const product = PRODUCTS.find((p) => p.key === productKey)
  return product?.sizes.find((s) => s.id === sizeId)
}

function loadCart(): CartItem[] {
  if (import.meta.server) return []
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    if (!Array.isArray(saved)) return []
    return saved.filter((item: CartItem) => {
      const product = PRODUCTS.find((p) => p.key === item.product)
      return product && product.sizes.some((s) => s.id === item.size)
    })
  } catch {
    return []
  }
}

// The cart must render empty during SSR and hydration: localStorage is only
// available in the browser, and reading it while the state is initialised
// makes the client render differ from the server HTML (hydration mismatch).
// hydrate() runs after hydration and pulls the saved cart in.
let didHydrate = false

export function useCart() {
  const items = useState<CartItem[]>('cart', () => [])
  const open = useState('cart-open', () => false)

  function hydrate() {
    if (didHydrate || import.meta.server) return
    didHydrate = true
    // Re-check the promo date on the client: prerendered pages serialize the
    // build-time value, which may be stale by the time a visitor sees them.
    promoActive.value = isPromoActive()
    const saved = loadCart()
    if (saved.length && !items.value.length) items.value = saved
  }

  function linesFrom(lines: CartItem[]) {
    return lines.map(({ product, size, qty }) => ({ product, size, qty }))
  }

  const count = computed(() => items.value.reduce((sum, i) => sum + i.qty, 0))

  const total = computed(() =>
    items.value.reduce((sum, i) => {
      const variant = getVariant(i.product, i.size)
      return sum + (variant?.price ?? 0) * i.qty
    }, 0)
  )

  const promoActive = useState<boolean>('promo-active', () => isPromoActive())
  const giftQty = computed(() => promoGiftQty(items.value))
  const giftLines = computed<CartItem[]>(() =>
    giftQty.value > 0
      ? [{
          product: FREE_DROPS_PROMO.giftProduct,
          size: FREE_DROPS_PROMO.giftSize,
          qty: giftQty.value,
          gift: true,
        }]
      : []
  )
  const hasGift = computed(() => giftLines.value.length > 0)
  const giftValue = computed(() => promoGiftValue() * (giftQty.value || 1))

  function persist() {
    if (import.meta.server) return
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items.value))
  }

  function add(productKey: string, sizeId: string, qty: number) {
    const hadGift = giftQty.value > 0
    const existing = items.value.find(
      (i) => i.product === productKey && i.size === sizeId
    )
    if (existing) {
      existing.qty += qty
    } else {
      items.value.push({ product: productKey, size: sizeId, qty })
    }
    persist()
    trackAddToCart(productKey, sizeId, qty)
    if (!hadGift && giftQty.value > 0) {
      trackEvent('gift_added', {
        promo_id: FREE_DROPS_PROMO.id,
        gift_product: FREE_DROPS_PROMO.giftProduct,
        gift_size: FREE_DROPS_PROMO.giftSize,
        gift_qty: giftQty.value,
      })
    }
  }

  function updateQty(index: number, delta: number) {
    items.value[index].qty += delta
    if (items.value[index].qty <= 0) items.value.splice(index, 1)
    persist()
  }

  function remove(index: number) {
    const item = items.value[index]
    if (item) trackRemoveFromCart(item.product, item.size, item.qty)
    items.value.splice(index, 1)
    persist()
  }

  function clear() {
    items.value = []
    persist()
  }

  function openDrawer() {
    open.value = true
    if (items.value.length) trackViewCart(linesFrom(items.value))
  }

  function closeDrawer() {
    open.value = false
  }

  function getItemName(productKey: string): string {
    return PRODUCTS.find((p) => p.key === productKey)?.name ?? productKey
  }

  function getVariantLabel(productKey: string, sizeId: string): string {
    return getVariant(productKey, sizeId)?.label ?? sizeId
  }

  function getVariantPrice(productKey: string, sizeId: string): number {
    return getVariant(productKey, sizeId)?.price ?? 0
  }

  return {
    items,
    open,
    count,
    total,
    promoActive,
    giftQty,
    giftLines,
    hasGift,
    giftValue,
    hydrate,
    add,
    updateQty,
    remove,
    clear,
    openDrawer,
    closeDrawer,
    getItemName,
    getVariantLabel,
    getVariantPrice,
    formatPrice,
  }
}

import { PRODUCTS, findVariant } from '#shared/utils/catalog'
import { prisma } from './prisma'

/**
 * Placeholder cost model until the exact supplier costs are entered in the
 * dashboard: a 20% product margin, i.e. cost = 80% of the selling price. The
 * free 30 ml gift is a normal catalogue variant, so it gets a cost too.
 */
export const DEFAULT_COST_MARGIN = 0.2

export interface CostSnapshot {
  unitCost: number
  isEstimated: boolean
}

interface DefaultCost {
  product: string
  size: string
  unitCost: number
}

const DEFAULT_COSTS: DefaultCost[] = PRODUCTS.flatMap((product) =>
  product.sizes.map((size) => ({
    product: product.key,
    size: size.id,
    unitCost: Math.round(size.price * (1 - DEFAULT_COST_MARGIN)),
  })),
)

let ensurePromise: Promise<void> | null = null

/**
 * Creates any missing product-cost rows with the placeholder values. Existing
 * rows (including exact costs entered by the admin) are never overwritten.
 * Cached per process so order creation does not run the seed on every request.
 */
export function ensureDefaultCosts(): Promise<void> {
  if (!ensurePromise) {
    ensurePromise = (async () => {
      for (const cost of DEFAULT_COSTS) {
        await prisma.productCost.upsert({
          where: {
            product_size: { product: cost.product, size: cost.size },
          },
          update: {},
          create: {
            product: cost.product,
            size: cost.size,
            unitCost: cost.unitCost,
            isEstimated: true,
          },
        })
      }
    })().catch((error) => {
      // Let the next request retry after a transient database failure.
      ensurePromise = null
      throw error
    })
  }
  return ensurePromise
}

export type CostMap = Map<string, { unitCost: number; isEstimated: boolean }>

export async function getCostMap(): Promise<CostMap> {
  await ensureDefaultCosts()
  const rows = await prisma.productCost.findMany()
  return new Map(
    rows.map((row) => [
      `${row.product}:${row.size}`,
      { unitCost: row.unitCost, isEstimated: row.isEstimated },
    ]),
  )
}

export function costForVariant(
  map: CostMap,
  productKey: string,
  sizeId: string,
): CostSnapshot {
  const fromDb = map.get(`${productKey}:${sizeId}`)
  if (fromDb) return fromDb

  // Defensive fallback: order creation validates the variant first, so this
  // only runs if the cost table could not be initialised.
  const variant = findVariant(productKey, sizeId)
  return {
    unitCost: variant ? Math.round(variant.price * (1 - DEFAULT_COST_MARGIN)) : 0,
    isEstimated: true,
  }
}

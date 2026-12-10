import { PRODUCTS } from '#shared/utils/catalog'
import { prisma } from './prisma'
import { DEFAULT_COST_MARGIN, ensureDefaultCosts } from './costing'

export interface AdminProductCost {
  product: string
  size: string
  productName: string
  sizeLabel: string
  price: number
  unitCost: number
  isEstimated: boolean
  marginPct: number | null
}

export async function listProductCosts(): Promise<AdminProductCost[]> {
  await ensureDefaultCosts()
  const rows = await prisma.productCost.findMany()
  const byKey = new Map(rows.map((row) => [`${row.product}:${row.size}`, row]))

  return PRODUCTS.flatMap((product) =>
    product.sizes.map((size) => {
      const row = byKey.get(`${product.key}:${size.id}`)
      const unitCost = row?.unitCost ?? Math.round(size.price * (1 - DEFAULT_COST_MARGIN))
      const isEstimated = row?.isEstimated ?? true
      return {
        product: product.key,
        size: size.id,
        productName: product.name,
        sizeLabel: size.label,
        price: size.price,
        unitCost,
        isEstimated,
        marginPct: size.price > 0
          ? Math.round(((size.price - unitCost) / size.price) * 1000) / 10
          : null,
      }
    }),
  )
}

import { findVariant } from '#shared/utils/catalog'
import { prisma } from '../../../utils/prisma'
import { listProductCosts } from '../../../utils/product-costs'

interface CostInput {
  product?: string
  size?: string
  unitCost?: number | string
  isEstimated?: boolean
}

export default defineEventHandler(async (event) => {
  requireAdmin(event)

  const body = await readBody<{ costs?: CostInput[] }>(event)
  if (!Array.isArray(body?.costs) || !body.costs.length) {
    throw createError({ statusCode: 400, statusMessage: 'No costs supplied.' })
  }
  if (body.costs.length > 100) {
    throw createError({ statusCode: 400, statusMessage: 'Too many cost rows.' })
  }

  const updates = body.costs.map((row) => {
    const product = String(row.product ?? '')
    const size = String(row.size ?? '')
    const variant = findVariant(product, size)
    if (!variant) {
      throw createError({ statusCode: 400, statusMessage: `Unknown variant ${product} / ${size}.` })
    }

    const unitCost = Number(row.unitCost)
    if (!Number.isInteger(unitCost) || unitCost < 0 || unitCost > 10_000_000) {
      throw createError({
        statusCode: 400,
        statusMessage: `Cost for ${variant.label} must be a whole number between 0 and 10,000,000.`,
      })
    }

    const isEstimated = typeof row.isEstimated === 'boolean' ? row.isEstimated : false
    return { product, size, unitCost, isEstimated }
  })

  await prisma.$transaction(
    updates.map((row) =>
      prisma.productCost.upsert({
        where: { product_size: { product: row.product, size: row.size } },
        update: { unitCost: row.unitCost, isEstimated: row.isEstimated },
        create: {
          product: row.product,
          size: row.size,
          unitCost: row.unitCost,
          isEstimated: row.isEstimated,
        },
      }),
    ),
  )

  return { costs: await listProductCosts() }
})

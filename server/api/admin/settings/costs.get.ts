import { listProductCosts } from '../../../utils/product-costs'

export default defineEventHandler(async (event) => {
  requireAdmin(event)
  return { costs: await listProductCosts() }
})

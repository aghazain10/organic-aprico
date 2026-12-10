import { prisma } from '../utils/prisma'
import { shippingFor } from '#shared/utils/shipping'
import { findVariant } from '#shared/utils/catalog'
import { FREE_DROPS_PROMO, promoGiftQty } from '#shared/utils/promotions'
import type { OrderItem } from '#shared/utils/order'
import { sendOrderConfirmation, sendAdminOrderNotification } from '../utils/mailer'
import { costForVariant, getCostMap } from '../utils/costing'
import { logOrderEvent } from '../utils/events'

interface OrderBody {
  name: string
  email?: string
  phone: string
  address: string
  city: string
  country: string
  postalCode?: string
  paymentMethod: 'cod' | 'bank_transfer'
  notes?: string
  items: Array<OrderItem & { gift?: boolean }>
}

export default defineEventHandler(async (event) => {
  const body = await readBody<OrderBody>(event)

  if (!body.name || !body.phone || !body.address || !body.city || !body.country) {
    throw createError({ statusCode: 400, statusMessage: 'Missing required fields' })
  }

  if (!body.items?.length) {
    throw createError({ statusCode: 400, statusMessage: 'Cart is empty' })
  }

  if (!['cod', 'bank_transfer'].includes(body.paymentMethod)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid payment method' })
  }

  const isPakistanOrder = ['pakistan', 'pk'].includes(body.country.trim().toLowerCase())
  if (body.paymentMethod === 'cod' && !isPakistanOrder) {
    throw createError({ statusCode: 400, statusMessage: 'Cash on delivery is only available in Pakistan. International orders must be pre-paid by bank transfer.' })
  }

  // Never trust prices or gift lines from the browser. Rebuild the paid lines
  // from the catalogue, then attach the promotion gift server-side.
  const costMap = await getCostMap()
  const paidItems: OrderItem[] = []
  for (const item of body.items) {
    if (item.gift) continue
    const variant = findVariant(item.product, item.size)
    if (!variant) {
      throw createError({ statusCode: 400, statusMessage: 'Invalid product or size in cart' })
    }
    const qty = Math.floor(Number(item.qty))
    if (!Number.isFinite(qty) || qty < 1 || qty > 99) {
      throw createError({ statusCode: 400, statusMessage: 'Invalid quantity in cart' })
    }
    const cost = costForVariant(costMap, item.product, item.size)
    paidItems.push({
      product: item.product,
      size: item.size,
      qty,
      price: variant.price,
      cost: cost.unitCost,
      costEstimated: cost.isEstimated,
    })
  }

  if (!paidItems.length) {
    throw createError({ statusCode: 400, statusMessage: 'Cart is empty' })
  }

  const giftQty = promoGiftQty(paidItems)
  const giftCost = giftQty > 0
    ? costForVariant(costMap, FREE_DROPS_PROMO.giftProduct, FREE_DROPS_PROMO.giftSize)
    : null
  const orderItems: OrderItem[] = giftQty > 0
    ? [
        ...paidItems,
        {
          product: FREE_DROPS_PROMO.giftProduct,
          size: FREE_DROPS_PROMO.giftSize,
          qty: giftQty,
          price: 0,
          cost: giftCost?.unitCost ?? 0,
          costEstimated: giftCost?.isEstimated ?? true,
          gift: true,
        },
      ]
    : paidItems

  const subtotal = paidItems.reduce((sum, item) => sum + item.price * item.qty, 0)
  const shippingCharged = shippingFor(body.country, body.city)
  const total = subtotal + shippingCharged
  const cogsTotal = orderItems.reduce(
    (sum, item) => sum + (item.cost ?? 0) * item.qty,
    0,
  )
  const costEstimated = orderItems.some((item) => item.costEstimated)

  const order = await prisma.order.create({
    data: {
      name: body.name,
      email: body.email || '',
      phone: body.phone,
      address: body.address,
      city: body.city,
      country: body.country,
      postalCode: body.postalCode || null,
      paymentMethod: body.paymentMethod,
      notes: body.notes || null,
      items: orderItems,
      subtotal,
      shippingCharged,
      total,
      cogsTotal,
      costEstimated,
    },
  })

  await logOrderEvent(
    order.id,
    'created',
    `Order placed${costEstimated ? ' (product costs are estimates)' : ''}`,
    { total, subtotal, shippingCharged, cogsTotal },
  )

  // Send the customer confirmation (BCCs Trustpilot AFS for a verified review
  // invitation) and an admin notification to info@organicaprico.com. Failures
  // are swallowed inside the mailer and never block the order response.
  const emailPayload = {
    id: order.id,
    name: order.name,
    email: order.email,
    phone: order.phone,
    address: order.address,
    city: order.city,
    country: order.country,
    postalCode: order.postalCode,
    paymentMethod: order.paymentMethod,
    notes: order.notes,
    items: orderItems,
    total,
  }
  await Promise.all([
    sendOrderConfirmation(emailPayload),
    sendAdminOrderNotification(emailPayload),
  ])

  return { success: true, orderId: order.id }
})

import { prisma } from '../utils/prisma'
import { shippingFor } from '#shared/utils/shipping'
import { findVariant } from '#shared/utils/catalog'
import { FREE_DROPS_PROMO, promoGiftQty } from '#shared/utils/promotions'
import type { OrderItem } from '#shared/utils/order'
import { sendOrderConfirmation, sendAdminOrderNotification } from '../utils/mailer'
import { costForVariant, getCostMap } from '../utils/costing'
import { logOrderEvent } from '../utils/events'
import { normalizeLocation } from '#shared/utils/locations'
import { normalizePhone } from '#shared/utils/phone'
import {
  sanitizeAttribution,
  sanitizeHearAboutUs,
  type AttributionInput,
} from '../utils/attribution'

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
  hearAboutUs?: string
  attribution?: AttributionInput | null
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

  const location = normalizeLocation(body.city, body.country)
  const phoneNormalized = normalizePhone(body.phone, location.countryCode)
  const hearAboutUs = sanitizeHearAboutUs(body.hearAboutUs)
  const attribution = sanitizeAttribution(body.attribution)

  const { order, customer } = await prisma.$transaction(async (tx) => {
    // Upsert the customer first so `orderCount` tells us whether this is a
    // repeat order. The upsert keeps the latest name/email/address on file.
    const customer = await tx.customer.upsert({
      where: { phoneNormalized: phoneNormalized || body.phone.trim() },
      update: {
        name: body.name.trim(),
        email: body.email?.trim() || null,
        city: location.cityNormalized || null,
        country: body.country.trim(),
        orderCount: { increment: 1 },
        lastOrderAt: new Date(),
      },
      create: {
        phoneNormalized: phoneNormalized || body.phone.trim(),
        name: body.name.trim(),
        email: body.email?.trim() || null,
        city: location.cityNormalized || null,
        country: body.country.trim(),
        firstOrderAt: new Date(),
        lastOrderAt: new Date(),
        orderCount: 1,
      },
    })

    const order = await tx.order.create({
      data: {
        name: body.name.trim(),
        email: body.email?.trim() || '',
        phone: body.phone.trim(),
        address: body.address.trim(),
        city: body.city.trim(),
        country: body.country.trim(),
        postalCode: body.postalCode?.trim() || null,
        paymentMethod: body.paymentMethod,
        notes: body.notes || null,
        items: orderItems,
        subtotal,
        shippingCharged,
        total,
        cogsTotal,
        costEstimated,
        phoneNormalized,
        cityNormalized: location.cityNormalized,
        province: location.province,
        countryCode: location.countryCode,
        orderSource: 'website',
        ...attribution,
        hearAboutUs,
        isRepeatCustomer: customer.orderCount > 1,
        customerId: customer.id,
      },
    })

    return { order, customer }
  })

  await logOrderEvent(
    order.id,
    'created',
    `Order placed${costEstimated ? ' (product costs are estimates)' : ''}${customer.orderCount > 1 ? ' · repeat customer' : ''}`,
    {
      total,
      subtotal,
      shippingCharged,
      cogsTotal,
      city: location.cityNormalized,
      province: location.province,
      repeat: customer.orderCount > 1,
    },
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

import { prisma } from '../../../../utils/prisma'
import { normalizeOrderStatus, type OrderItem } from '#shared/utils/order'
import { findVariant } from '#shared/utils/catalog'
import { FREE_DROPS_PROMO, promoGiftQty } from '#shared/utils/promotions'
import { isPakistan, shippingFor } from '#shared/utils/shipping'
import { normalizeLocation } from '#shared/utils/locations'
import { normalizePhone } from '#shared/utils/phone'
import { orderMoney } from '#shared/utils/profit'
import { costForVariant, getCostMap } from '../../../../utils/costing'
import { logOrderEvent } from '../../../../utils/events'
import { toAdminOrder } from '../../../../utils/orders'

interface EditItem {
  product?: string
  size?: string
  qty?: number | string
  gift?: boolean
}

interface EditBody {
  name?: string
  email?: string
  phone?: string
  address?: string
  city?: string
  country?: string
  postalCode?: string | null
  paymentMethod?: string
  notes?: string | null
  items?: EditItem[]
}

export default defineEventHandler(async (event) => {
  requireAdmin(event)

  const id = parseOrderId(getRouterParam(event, 'id'))
  const body = await readBody<EditBody>(event)

  const name = String(body?.name ?? '').trim()
  const email = String(body?.email ?? '').trim()
  const phone = String(body?.phone ?? '').trim()
  const address = String(body?.address ?? '').trim()
  const city = String(body?.city ?? '').trim()
  const country = String(body?.country ?? '').trim()
  const postalCode = String(body?.postalCode ?? '').trim() || null
  const notes = String(body?.notes ?? '').trim() || null
  const paymentMethod = body?.paymentMethod

  if (!name || !phone || !address || !city || !country) {
    throw createError({ statusCode: 400, statusMessage: 'Name, phone, address, city and country are required.' })
  }
  if (paymentMethod !== 'cod' && paymentMethod !== 'bank_transfer') {
    throw createError({ statusCode: 400, statusMessage: 'Invalid payment method.' })
  }
  if (paymentMethod === 'cod' && !isPakistan(country)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Cash on delivery is only available in Pakistan.',
    })
  }
  if (!Array.isArray(body?.items) || !body.items.length) {
    throw createError({ statusCode: 400, statusMessage: 'At least one item is required.' })
  }
  if (body.items.length > 50) {
    throw createError({ statusCode: 400, statusMessage: 'Too many item lines.' })
  }

  const order = await prisma.order.findUnique({ where: { id } })
  if (!order) {
    throw createError({ statusCode: 404, statusMessage: 'Order not found' })
  }

  const status = normalizeOrderStatus(order.status)
  if (status !== 'pending' && status !== 'confirmed') {
    throw createError({
      statusCode: 409,
      statusMessage: 'Orders can only be edited before they are shipped.',
    })
  }

  const costMap = await getCostMap()
  const paidItems: OrderItem[] = []

  for (const raw of body.items) {
    if (!raw || typeof raw !== 'object' || raw.gift) continue

    const product = String(raw.product ?? '')
    const size = String(raw.size ?? '')
    const variant = findVariant(product, size)
    if (!variant) {
      throw createError({ statusCode: 400, statusMessage: 'Invalid product or size in the order.' })
    }

    const qty = Math.floor(Number(raw.qty))
    if (!Number.isFinite(qty) || qty < 1 || qty > 99) {
      throw createError({ statusCode: 400, statusMessage: 'Item quantity must be between 1 and 99.' })
    }

    const cost = costForVariant(costMap, product, size)
    paidItems.push({
      product,
      size,
      qty,
      price: variant.price,
      cost: cost.unitCost,
      costEstimated: cost.isEstimated,
    })
  }

  if (!paidItems.length) {
    throw createError({ statusCode: 400, statusMessage: 'At least one item is required.' })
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
  const shippingCharged = shippingFor(country, city)
  const total = subtotal + shippingCharged
  const cogsTotal = orderItems.reduce((sum, item) => sum + (item.cost ?? 0) * item.qty, 0)
  const costEstimated = orderItems.some((item) => item.costEstimated)

  const location = normalizeLocation(city, country)
  const phoneNormalized = normalizePhone(phone, location.countryCode)
  const money = orderMoney({
    total,
    subtotal,
    shippingCharged,
    cogsTotal,
    deliveryExtra: order.deliveryExtra,
  })

  const updated = await prisma.order.update({
    where: { id },
    data: {
      name,
      email,
      phone,
      address,
      city,
      country,
      postalCode,
      paymentMethod,
      notes,
      items: orderItems,
      subtotal,
      shippingCharged,
      total,
      cogsTotal,
      costEstimated,
      courierCost: money.courierCost,
      profit: money.profit,
      phoneNormalized,
      cityNormalized: location.cityNormalized,
      province: location.province,
      countryCode: location.countryCode,
    },
  })

  // Keep the customer's latest name/email/city if the phone number did not
  // change. A changed phone starts a new identity on the next order.
  if (order.customerId && order.phoneNormalized === phoneNormalized) {
    await prisma.customer.update({
      where: { id: order.customerId },
      data: {
        name,
        email: email || null,
        city: location.cityNormalized,
        country,
      },
    }).catch(() => {
      /* customer profile update is best effort */
    })
  }

  await logOrderEvent(
    id,
    'edited',
    `Order details updated · total Rs ${total.toLocaleString('en-PK')}`,
    {
      previousTotal: order.total,
      total,
      itemLines: orderItems.length,
      city: location.cityNormalized,
    },
  )

  return toAdminOrder(updated)
})

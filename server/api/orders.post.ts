import { prisma } from '../utils/prisma'
import { shippingFor } from '#shared/utils/shipping'
import { sendOrderConfirmation, sendAdminOrderNotification } from '../utils/mailer'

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
  items: Array<{ product: string; size: string; qty: number; price: number }>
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

  const subtotal = body.items.reduce((sum, item) => sum + item.price * item.qty, 0)
  const total = subtotal + shippingFor(body.country, body.city)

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
      items: body.items,
      total,
    },
  })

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
    items: body.items,
    total,
  }
  await Promise.all([
    sendOrderConfirmation(emailPayload),
    sendAdminOrderNotification(emailPayload),
  ])

  return { success: true, orderId: order.id }
})

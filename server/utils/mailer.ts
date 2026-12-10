import { Resend } from 'resend'
import type { OrderItem } from '#shared/utils/order'

/**
 * Trustpilot Automatic Feedback Service (AFS) address. Any email sent with this
 * address in BCC triggers a verified-order review invitation from Trustpilot.
 * Keep it in sync with the address shown in Trustpilot → Get reviews → Invitations.
 */
const TRUSTPILOT_AFS_BCC = 'organicaprico.com+7d5539c62e@invite.trustpilot.com'

const REPLY_TO = 'info@organicaprico.com'
const DEFAULT_FROM = 'Organic Aprico <orders@organicaprico.com>'
const DEFAULT_ADMIN_TO = 'info@organicaprico.com'

const PRODUCT_NAMES: Record<string, string> = {
  resin: 'Shilajit Resin',
  drops: 'Shilajit Drops',
  wholesale: 'Shilajit Wholesale',
}

export interface OrderEmailPayload {
  id: number
  name: string
  email: string
  phone: string
  address: string
  city: string
  country: string
  postalCode?: string | null
  paymentMethod: string
  notes?: string | null
  items: OrderItem[]
  total: number
}

export interface TrackingEmailPayload extends OrderEmailPayload {
  trackingNumber: string
  trackingUrl?: string | null
  courier?: string | null
}

export interface MailResult {
  ok: boolean
  error?: string
}

function formatPrice(n: number): string {
  return `Rs ${n.toLocaleString('en-PK')}`
}

function productName(key: string): string {
  return PRODUCT_NAMES[key] || key
}

function paymentLabel(method: string): string {
  return method === 'cod' ? 'Cash on Delivery' : 'Bank Transfer'
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function buildItemRows(items: OrderItem[]): string {
  return items
    .map((item) => {
      const lineTotal = item.price * item.qty
      const sizeLabel = item.gift ? `${item.size} · Free gift` : item.size
      return `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #eee;">${escapeHtml(productName(item.product))}<br><span style="color:${item.gift ? '#b07d18' : '#777'};font-size:13px;">${escapeHtml(sizeLabel)}</span></td>
          <td style="padding:10px 0;border-bottom:1px solid #eee;text-align:center;">${item.qty}</td>
          <td style="padding:10px 0;border-bottom:1px solid #eee;text-align:right;color:${item.gift ? '#b07d18' : 'inherit'};font-weight:${item.gift ? 'bold' : 'normal'};">${item.gift ? 'FREE' : formatPrice(lineTotal)}</td>
        </tr>`
    })
    .join('')
}

function giftCount(items: OrderItem[]): number {
  return items.filter((item) => item.gift).reduce((sum, item) => sum + item.qty, 0)
}

function buildHtml(order: OrderEmailPayload): string {
  const shippingAddress = [
    order.address,
    order.city,
    order.country,
    order.postalCode || '',
  ]
    .filter(Boolean)
    .map((line) => escapeHtml(String(line)))
    .join('<br>')

  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#f6f4ee;font-family:Arial,Helvetica,sans-serif;color:#243024;">
    <div style="max-width:600px;margin:0 auto;padding:24px;">
      <div style="background:#1f3a2e;border-radius:12px 12px 0 0;padding:24px;color:#fff;">
        <div style="font-size:22px;font-weight:bold;letter-spacing:.5px;">Organic Aprico</div>
        <div style="font-size:13px;opacity:.8;margin-top:4px;">Pure Himalayan Shilajit from Skardu</div>
      </div>
      <div style="background:#fff;padding:28px;border-radius:0 0 12px 12px;">
        <h1 style="font-size:20px;margin:0 0 8px;">Thank you for your order, ${escapeHtml(order.name)}!</h1>
        <p style="margin:0 0 20px;line-height:1.5;color:#444;">
          We've received order <strong>#${order.id}</strong> and will contact you on WhatsApp to confirm delivery details.
        </p>
        ${giftCount(order.items) > 0 ? `<p style="margin:0 0 20px;padding:12px 14px;background:#faf5e6;border-left:3px solid #b07d18;line-height:1.5;color:#444;">🎁 Your free 30 ml Shilajit Drops is included in this order — no charge.</p>` : ''}

        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <thead>
            <tr>
              <th style="text-align:left;padding-bottom:8px;border-bottom:2px solid #1f3a2e;">Item</th>
              <th style="text-align:center;padding-bottom:8px;border-bottom:2px solid #1f3a2e;">Qty</th>
              <th style="text-align:right;padding-bottom:8px;border-bottom:2px solid #1f3a2e;">Total</th>
            </tr>
          </thead>
          <tbody>${buildItemRows(order.items)}</tbody>
          <tfoot>
            <tr>
              <td colspan="2" style="padding:12px 0 0;text-align:right;font-weight:bold;">Order total</td>
              <td style="padding:12px 0 0;text-align:right;font-weight:bold;">${formatPrice(order.total)}</td>
            </tr>
          </tfoot>
        </table>

        <div style="margin-top:24px;padding-top:20px;border-top:1px solid #eee;font-size:14px;line-height:1.6;color:#444;">
          <p style="margin:0 0 6px;"><strong>Payment method:</strong> ${escapeHtml(paymentLabel(order.paymentMethod))}</p>
          <p style="margin:0 0 6px;"><strong>Deliver to:</strong><br>${shippingAddress}</p>
          ${order.notes ? `<p style="margin:0 0 6px;"><strong>Notes:</strong> ${escapeHtml(order.notes)}</p>` : ''}
        </div>

        <p style="margin:24px 0 0;font-size:14px;line-height:1.6;color:#444;">
          Questions about your order? Reply to this email or WhatsApp us at
          <a href="https://wa.me/923311116915" style="color:#1f3a2e;">+92 331 1116915</a>.
        </p>
      </div>
      <div style="text-align:center;color:#8a8a8a;font-size:12px;padding:16px 0;">
        Organic Aprico · Lahore Organic Village, D.H.A. Main Blvd, Lahore<br>
        info@organicaprico.com · organicaprico.com
      </div>
    </div>
  </body>
</html>`
}

function buildText(order: OrderEmailPayload): string {
  const lines = order.items.map(
    (item) =>
      `- ${productName(item.product)} ${item.size}${item.gift ? ' — FREE GIFT' : ''} x ${item.qty} = ${item.gift ? 'FREE' : formatPrice(item.price * item.qty)}`,
  )
  return [
    `Thank you for your order, ${order.name}!`,
    '',
    `Order #${order.id} received.`,
    ...(giftCount(order.items) > 0
      ? ['', '🎁 Your free 30 ml Shilajit Drops is included in this order — no charge.']
      : []),
    '',
    ...lines,
    '',
    `Order total: ${formatPrice(order.total)}`,
    `Payment method: ${paymentLabel(order.paymentMethod)}`,
    '',
    'Deliver to:',
    order.address,
    order.city,
    order.country,
    order.postalCode || '',
    '',
    'Questions? Reply to this email or WhatsApp +92 331 1116915.',
    '',
    'Organic Aprico · organicaprico.com',
  ]
    .filter((line) => line !== '')
    .join('\n')
}

function buildAdminHtml(order: OrderEmailPayload): string {
  const shippingAddress = [
    order.address,
    order.city,
    order.country,
    order.postalCode || '',
  ]
    .filter(Boolean)
    .map((line) => escapeHtml(String(line)))
    .join('<br>')

  const waDigits = order.phone.replace(/\D/g, '')

  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#f6f4ee;font-family:Arial,Helvetica,sans-serif;color:#243024;">
    <div style="max-width:600px;margin:0 auto;padding:24px;">
      <div style="background:#1f3a2e;border-radius:12px 12px 0 0;padding:20px 24px;color:#fff;">
        <div style="font-size:18px;font-weight:bold;">🛒 New order #${order.id}</div>
        <div style="font-size:13px;opacity:.85;margin-top:4px;">${formatPrice(order.total)} · ${escapeHtml(paymentLabel(order.paymentMethod))}</div>
      </div>
      <div style="background:#fff;padding:24px;border-radius:0 0 12px 12px;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tbody>
            <tr><td style="padding:6px 0;color:#777;width:120px;">Customer</td><td style="padding:6px 0;"><strong>${escapeHtml(order.name)}</strong></td></tr>
            <tr><td style="padding:6px 0;color:#777;">Phone</td><td style="padding:6px 0;">${waDigits ? `<a href="https://wa.me/${waDigits}" style="color:#1f3a2e;">${escapeHtml(order.phone)}</a>` : escapeHtml(order.phone)}</td></tr>
            <tr><td style="padding:6px 0;color:#777;">Email</td><td style="padding:6px 0;">${order.email ? escapeHtml(order.email) : '<span style="color:#999;">not provided</span>'}</td></tr>
            <tr><td style="padding:6px 0;color:#777;">Payment</td><td style="padding:6px 0;">${escapeHtml(paymentLabel(order.paymentMethod))}</td></tr>
          </tbody>
        </table>

        ${giftCount(order.items) > 0 ? `<div style="margin-top:16px;padding:12px 14px;background:#fff5d6;border:1px solid #e3c37a;border-radius:8px;font-size:14px;color:#6b4a00;"><strong>🎁 Include ${giftCount(order.items)} × free Shilajit Drops 30 ml in this parcel.</strong></div>` : ''}

        <table style="width:100%;border-collapse:collapse;font-size:14px;margin-top:16px;">
          <thead>
            <tr>
              <th style="text-align:left;padding-bottom:8px;border-bottom:2px solid #1f3a2e;">Item</th>
              <th style="text-align:center;padding-bottom:8px;border-bottom:2px solid #1f3a2e;">Qty</th>
              <th style="text-align:right;padding-bottom:8px;border-bottom:2px solid #1f3a2e;">Total</th>
            </tr>
          </thead>
          <tbody>${buildItemRows(order.items)}</tbody>
          <tfoot>
            <tr>
              <td colspan="2" style="padding:12px 0 0;text-align:right;font-weight:bold;">Order total</td>
              <td style="padding:12px 0 0;text-align:right;font-weight:bold;">${formatPrice(order.total)}</td>
            </tr>
          </tfoot>
        </table>

        <div style="margin-top:20px;padding-top:16px;border-top:1px solid #eee;font-size:14px;line-height:1.6;color:#444;">
          <p style="margin:0 0 6px;"><strong>Deliver to:</strong><br>${shippingAddress}</p>
          ${order.notes ? `<p style="margin:0;"><strong>Notes:</strong> ${escapeHtml(order.notes)}</p>` : ''}
        </div>

        <p style="margin:22px 0 0;">
          <a href="https://organicaprico.com/admin/orders/${order.id}" style="display:inline-block;background:#1f3a2e;color:#fff;text-decoration:none;padding:10px 18px;border-radius:8px;font-size:14px;">Open in admin panel</a>
        </p>
      </div>
    </div>
  </body>
</html>`
}

function buildAdminText(order: OrderEmailPayload): string {
  const lines = order.items.map(
    (item) =>
      `- ${productName(item.product)} ${item.size}${item.gift ? ' — FREE GIFT' : ''} x ${item.qty} = ${item.gift ? 'FREE' : formatPrice(item.price * item.qty)}`,
  )
  return [
    `NEW ORDER #${order.id}`,
    ...(giftCount(order.items) > 0
      ? ['', `🎁 PACK ${giftCount(order.items)} × FREE Shilajit Drops 30 ml with this order.`]
      : []),
    '',
    `Customer: ${order.name}`,
    `Phone: ${order.phone}`,
    `Email: ${order.email || 'not provided'}`,
    `Payment: ${paymentLabel(order.paymentMethod)}`,
    '',
    ...lines,
    '',
    `Order total: ${formatPrice(order.total)}`,
    '',
    'Deliver to:',
    order.address,
    order.city,
    order.country,
    order.postalCode || '',
    ...(order.notes ? ['', `Notes: ${order.notes}`] : []),
    '',
    `Admin: https://organicaprico.com/admin/orders/${order.id}`,
  ]
    .filter((line) => line !== '')
    .join('\n')
}

function courierLabel(courier?: string | null): string {
  if (!courier) return 'Postex'
  const labels: Record<string, string> = {
    postex: 'Postex',
    lahore_rider: 'Lahore same-day rider',
    dhl: 'DHL',
    other: 'Courier',
  }
  return labels[courier] || courier
}

function buildTrackingHtml(order: TrackingEmailPayload): string {
  const shippingAddress = [
    order.address,
    order.city,
    order.country,
    order.postalCode || '',
  ]
    .filter(Boolean)
    .map((line) => escapeHtml(String(line)))
    .join('<br>')

  const trackingUrl = order.trackingUrl?.trim() || ''
  const trackButton = trackingUrl
    ? `<p style="margin:18px 0 0;"><a href="${escapeHtml(trackingUrl)}" style="display:inline-block;background:#1f3a2e;color:#fff;text-decoration:none;padding:11px 20px;border-radius:8px;font-size:14px;font-weight:bold;">Track your parcel</a></p>`
    : ''

  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#f6f4ee;font-family:Arial,Helvetica,sans-serif;color:#243024;">
    <div style="max-width:600px;margin:0 auto;padding:24px;">
      <div style="background:#1f3a2e;border-radius:12px 12px 0 0;padding:24px;color:#fff;">
        <div style="font-size:22px;font-weight:bold;letter-spacing:.5px;">Organic Aprico</div>
        <div style="font-size:13px;opacity:.8;margin-top:4px;">Pure Himalayan Shilajit from Skardu</div>
      </div>
      <div style="background:#fff;padding:28px;border-radius:0 0 12px 12px;">
        <h1 style="font-size:20px;margin:0 0 8px;">Your order #${order.id} is on its way</h1>
        <p style="margin:0 0 20px;line-height:1.5;color:#444;">
          Hi ${escapeHtml(order.name)}, we've handed your parcel to ${escapeHtml(courierLabel(order.courier))}. Use the tracking number below to follow it.
        </p>

        <div style="padding:16px 18px;background:#faf5e6;border-left:3px solid #b07d18;border-radius:6px;">
          <div style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#8a6a1f;font-weight:bold;">Tracking number</div>
          <div style="font-size:20px;font-weight:bold;letter-spacing:.04em;margin-top:4px;color:#243024;">${escapeHtml(order.trackingNumber)}</div>
        </div>
        ${trackButton}

        <table style="width:100%;border-collapse:collapse;font-size:14px;margin-top:24px;">
          <thead>
            <tr>
              <th style="text-align:left;padding-bottom:8px;border-bottom:2px solid #1f3a2e;">Item</th>
              <th style="text-align:center;padding-bottom:8px;border-bottom:2px solid #1f3a2e;">Qty</th>
              <th style="text-align:right;padding-bottom:8px;border-bottom:2px solid #1f3a2e;">Total</th>
            </tr>
          </thead>
          <tbody>${buildItemRows(order.items)}</tbody>
          <tfoot>
            <tr>
              <td colspan="2" style="padding:12px 0 0;text-align:right;font-weight:bold;">${order.paymentMethod === 'cod' ? 'Cash on delivery' : 'Order total'}</td>
              <td style="padding:12px 0 0;text-align:right;font-weight:bold;">${formatPrice(order.total)}</td>
            </tr>
          </tfoot>
        </table>

        <div style="margin-top:24px;padding-top:20px;border-top:1px solid #eee;font-size:14px;line-height:1.6;color:#444;">
          <p style="margin:0 0 6px;"><strong>Deliver to:</strong><br>${shippingAddress}</p>
          <p style="margin:0;"><strong>Payment method:</strong> ${escapeHtml(paymentLabel(order.paymentMethod))}</p>
        </div>

        <p style="margin:24px 0 0;font-size:14px;line-height:1.6;color:#444;">
          Please keep the exact amount ready for the rider. Questions about your order? Reply to this email or WhatsApp us at
          <a href="https://wa.me/923311116915" style="color:#1f3a2e;">+92 331 1116915</a>.
        </p>
      </div>
      <div style="text-align:center;color:#8a8a8a;font-size:12px;padding:16px 0;">
        Organic Aprico · Lahore Organic Village, D.H.A. Main Blvd, Lahore<br>
        info@organicaprico.com · organicaprico.com
      </div>
    </div>
  </body>
</html>`
}

function buildTrackingText(order: TrackingEmailPayload): string {
  const lines = order.items.map(
    (item) =>
      `- ${productName(item.product)} ${item.size}${item.gift ? ' — FREE GIFT' : ''} x ${item.qty} = ${item.gift ? 'FREE' : formatPrice(item.price * item.qty)}`,
  )
  return [
    `Your order #${order.id} is on its way.`,
    '',
    `Hi ${order.name}, we've handed your parcel to ${courierLabel(order.courier)}.`,
    '',
    `Tracking number: ${order.trackingNumber}`,
    ...(order.trackingUrl ? [`Track your parcel: ${order.trackingUrl}`] : []),
    '',
    ...lines,
    '',
    `${order.paymentMethod === 'cod' ? 'Cash on delivery' : 'Order total'}: ${formatPrice(order.total)}`,
    `Payment method: ${paymentLabel(order.paymentMethod)}`,
    '',
    'Deliver to:',
    order.address,
    order.city,
    order.country,
    order.postalCode || '',
    '',
    'Please keep the exact amount ready for the rider.',
    'Questions? Reply to this email or WhatsApp +92 331 1116915.',
    '',
    'Organic Aprico · organicaprico.com',
  ]
    .filter((line) => line !== '')
    .join('\n')
}

/**
 * Sends the tracking number to the customer. Deliberately does NOT BCC
 * Trustpilot (only the initial confirmation triggers the review invitation)
 * and never includes the courier cost, delivery deficit or profit.
 */
export async function sendTrackingEmail(order: TrackingEmailPayload): Promise<MailResult> {
  const apiKey = process.env.RESEND_API_KEY
  const to = order.email?.trim()

  if (!apiKey) {
    console.warn('[mailer] RESEND_API_KEY not set — skipping tracking email')
    return { ok: false, error: 'Email service is not configured.' }
  }
  if (!to) {
    return { ok: false, error: 'No email address on this order.' }
  }

  try {
    const resend = new Resend(apiKey)
    const { error } = await resend.emails.send({
      from: process.env.MAIL_FROM || DEFAULT_FROM,
      to,
      replyTo: REPLY_TO,
      subject: `Order #${order.id} shipped — tracking inside`,
      html: buildTrackingHtml(order),
      text: buildTrackingText(order),
    })

    if (error) {
      console.error('[mailer] Resend returned an error (tracking):', error)
      return { ok: false, error: error.message || 'Email provider rejected the message.' }
    }
    return { ok: true }
  } catch (err) {
    console.error('[mailer] Failed to send tracking email:', err)
    return { ok: false, error: 'Could not reach the email service.' }
  }
}

/**
 * Sends the order-confirmation email to the customer and BCCs Trustpilot so an
 * automatic verified-order review invitation is triggered. Never throws: a
 * mail failure must not prevent the order itself from succeeding.
 */
export async function sendOrderConfirmation(order: OrderEmailPayload): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY
  const to = order.email?.trim()

  if (!apiKey) {
    console.warn('[mailer] RESEND_API_KEY not set — skipping order confirmation email')
    return
  }
  if (!to) {
    // Email is optional at checkout; nothing to send without an address.
    return
  }

  try {
    const resend = new Resend(apiKey)
    const { error } = await resend.emails.send({
      from: process.env.MAIL_FROM || DEFAULT_FROM,
      to,
      bcc: TRUSTPILOT_AFS_BCC,
      replyTo: REPLY_TO,
      subject: `Order #${order.id} confirmed — Organic Aprico`,
      html: buildHtml(order),
      text: buildText(order),
    })

    if (error) {
      console.error('[mailer] Resend returned an error:', error)
    }
  } catch (err) {
    console.error('[mailer] Failed to send order confirmation:', err)
  }
}

/**
 * Notifies the shop owner/admin inbox about a new order. Deliberately does NOT
 * BCC Trustpilot (only the customer's confirmation should trigger a review
 * invite). Never throws: a mail failure must not affect the order.
 */
export async function sendAdminOrderNotification(order: OrderEmailPayload): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY

  if (!apiKey) {
    console.warn('[mailer] RESEND_API_KEY not set — skipping admin order notification')
    return
  }

  const adminTo = process.env.ADMIN_ORDER_EMAIL || DEFAULT_ADMIN_TO

  try {
    const resend = new Resend(apiKey)
    const { error } = await resend.emails.send({
      from: process.env.MAIL_FROM || DEFAULT_FROM,
      to: adminTo,
      replyTo: order.email?.trim() || REPLY_TO,
      subject: `New order #${order.id} — ${order.name} — ${formatPrice(order.total)}`,
      html: buildAdminHtml(order),
      text: buildAdminText(order),
    })

    if (error) {
      console.error('[mailer] Resend returned an error (admin notification):', error)
    }
  } catch (err) {
    console.error('[mailer] Failed to send admin order notification:', err)
  }
}

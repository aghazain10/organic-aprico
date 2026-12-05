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

const PRODUCT_NAMES: Record<string, string> = {
  resin: 'Shilajit Resin',
  drops: 'Shilajit Drops',
  wholesale: 'Shilajit Wholesale',
}

export interface OrderEmailPayload {
  id: number
  name: string
  email: string
  address: string
  city: string
  country: string
  postalCode?: string | null
  paymentMethod: string
  notes?: string | null
  items: OrderItem[]
  total: number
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
      return `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #eee;">${escapeHtml(productName(item.product))}<br><span style="color:#777;font-size:13px;">${escapeHtml(item.size)}</span></td>
          <td style="padding:10px 0;border-bottom:1px solid #eee;text-align:center;">${item.qty}</td>
          <td style="padding:10px 0;border-bottom:1px solid #eee;text-align:right;">${formatPrice(lineTotal)}</td>
        </tr>`
    })
    .join('')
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
      `- ${productName(item.product)} ${item.size} x ${item.qty} = ${formatPrice(item.price * item.qty)}`,
  )
  return [
    `Thank you for your order, ${order.name}!`,
    '',
    `Order #${order.id} received.`,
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

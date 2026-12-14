/**
 * POST /api/bookings/notify
 * Sends branded HTML booking emails:
 *  1) New Booking Alert to WK Heating & Plumbing engineer
 *  2) Customer Booking Receipt with booking reference & estimated price
 */

import {
  buildCustomerReceiptEmail,
  buildEngineerBookingAlertEmail,
} from '../../emailTemplates.mjs';
import {
  getEngineerNotifyEmail,
  readJsonBody,
  sendBrandedEmail,
  sendJson,
} from '../_lib/utils.mjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    sendJson(res, 400, {
      error: err instanceof Error ? err.message : 'Invalid JSON request body',
    });
    return;
  }

  const reference = String(body.reference || '').trim();
  const customerName = String(body.customerName || '').trim();
  const email = String(body.email || '').trim();
  const phone = String(body.phone || '').trim();
  const postcode = String(body.postcode || '').trim().toUpperCase();

  if (!/^WK-\d{4}-\d{3}$/.test(reference)) {
    sendJson(res, 400, { error: 'Invalid booking reference format' });
    return;
  }
  if (!customerName || !phone || !postcode || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    sendJson(res, 400, { error: 'Missing or invalid customer booking details' });
    return;
  }

  const booking = {
    reference,
    serviceId: String(body.serviceId || ''),
    serviceName: String(body.serviceName || 'Heating & Plumbing'),
    date: String(body.date || ''),
    slotId: String(body.slotId || ''),
    slotLabel: String(body.slotLabel || ''),
    isUrgent: Boolean(body.isUrgent),
    customerName,
    phone,
    email,
    postcode,
    addressLine: String(body.addressLine || ''),
    propertySummary: String(body.propertySummary || ''),
    notes: String(body.notes || ''),
    estimatedMin: Number(body.estimatedMin) || 0,
    estimatedMax: Number(body.estimatedMax) || 0,
  };

  const engineerRecipient = getEngineerNotifyEmail();

  try {
    const engineerEmail = buildEngineerBookingAlertEmail(booking);
    const customerEmail = buildCustomerReceiptEmail(booking);

    const [engineerOutcome, customerOutcome] = await Promise.allSettled([
      sendBrandedEmail({
        to: engineerRecipient,
        replyTo: booking.email,
        subject: engineerEmail.subject,
        html: engineerEmail.html,
        text: engineerEmail.text,
      }),
      sendBrandedEmail({
        to: booking.email,
        replyTo: engineerRecipient,
        subject: customerEmail.subject,
        html: customerEmail.html,
        text: customerEmail.text,
      }),
    ]);

    const engineerResult =
      engineerOutcome.status === 'fulfilled'
        ? engineerOutcome.value
        : {
            sent: false,
            mode: 'error',
            reason:
              engineerOutcome.reason instanceof Error
                ? engineerOutcome.reason.message
                : String(engineerOutcome.reason),
          };

    const customerResult =
      customerOutcome.status === 'fulfilled'
        ? customerOutcome.value
        : {
            sent: false,
            mode: 'error',
            reason:
              customerOutcome.reason instanceof Error
                ? customerOutcome.reason.message
                : String(customerOutcome.reason),
          };

    if (engineerResult.mode === 'error' || customerResult.mode === 'error') {
      const errorMsg = engineerResult.reason || customerResult.reason || 'Email delivery failed';
      console.error(`[bookings/notify] Failed for ${reference}:`, errorMsg);
      if (!engineerResult.sent && !customerResult.sent) {
        sendJson(res, 500, {
          ok: false,
          reference,
          error: errorMsg,
          engineerNotification: engineerResult,
          customerReceipt: customerResult,
        });
        return;
      }
    }

    sendJson(res, 200, {
      ok: true,
      reference,
      engineerNotification: engineerResult,
      customerReceipt: customerResult,
    });
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to send booking notifications';
    console.error(`[bookings/notify] Unexpected error for ${reference}:`, errorMsg);
    sendJson(res, 500, {
      ok: false,
      error: errorMsg,
    });
  }
}

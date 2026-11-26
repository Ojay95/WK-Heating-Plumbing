/**
 * Branded responsive HTML email templates for WK Heating & Plumbing (Luton & Bedfordshire).
 * Pure native ESM with zero external dependencies — shared by /api/*.mjs and /serverApp.ts.
 */

const BUSINESS_NAME = 'WK Heating & Plumbing';
const BUSINESS_PHONE_DISPLAY = '07930 000505';
const BUSINESS_PHONE_HREF = 'tel:+447930000505';
const BUSINESS_EMAIL = 'wkheatingandplumbing@gmail.com';
const GAS_SAFE_LABEL = 'Gas Safe Registered · Luton & Bedfordshire';

/**
 * Strictly escapes untrusted user input for safe HTML email interpolation.
 * @param {unknown} value
 * @returns {string}
 */
export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Formats GBP price range safely.
 * @param {number | undefined} min
 * @param {number | undefined} max
 * @returns {string}
 */
function formatPriceRange(min, max) {
  const safeMin = Number.isFinite(Number(min)) ? Math.round(Number(min)) : 0;
  const safeMax = Number.isFinite(Number(max)) ? Math.round(Number(max)) : safeMin;
  if (safeMin <= 0 && safeMax <= 0) return 'Confirmed on inspection';
  if (safeMin === safeMax) return `£${safeMin.toLocaleString('en-GB')}`;
  return `£${safeMin.toLocaleString('en-GB')} – £${safeMax.toLocaleString('en-GB')}`;
}

/**
 * Builds the shared WK Heating & Plumbing obsidian & crimson responsive email shell.
 * @param {{ preheader: string; badgeText: string; headline: string; intro: string; bodyRowsHtml: string; ctaHtml?: string }} opts
 * @returns {string}
 */
function wrapEmailShell({ preheader, badgeText, headline, intro, bodyRowsHtml, ctaHtml = '' }) {
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(headline)} — ${BUSINESS_NAME}</title>
</head>
<body style="margin:0;padding:0;background-color:#090B0F;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#0F172A;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#090B0F;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background-color:#FFFFFF;border-radius:8px;overflow:hidden;border:1px solid #1E2430;">
          <!-- Obsidian Brand Header -->
          <tr>
            <td style="background-color:#090B0F;padding:24px 28px;border-bottom:3px solid #DC2626;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="left" valign="middle">
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td style="border:2px solid #FFFFFF;padding:5px 10px;font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:700;color:#DC2626;letter-spacing:-0.5px;line-height:1;">
                          WK
                        </td>
                        <td style="padding-left:12px;color:#FFFFFF;font-size:13px;font-weight:700;letter-spacing:2.4px;line-height:1.35;">
                          HEATING &amp;<br />PLUMBING
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td align="right" valign="middle" style="font-size:12px;color:#FACC15;font-weight:700;letter-spacing:0.4px;">
                    GAS SAFE REGISTERED
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Headline Block -->
          <tr>
            <td style="padding:28px 28px 16px 28px;background-color:#FFFFFF;">
              <p style="margin:0 0 8px 0;font-size:12px;font-weight:700;letter-spacing:1.2px;color:#DC2626;text-transform:uppercase;">
                ${escapeHtml(badgeText)}
              </p>
              <h1 style="margin:0 0 12px 0;font-size:24px;line-height:1.25;color:#090B0F;font-weight:800;">
                ${escapeHtml(headline)}
              </h1>
              <p style="margin:0;font-size:15px;line-height:1.6;color:#475569;">
                ${escapeHtml(intro)}
              </p>
            </td>
          </tr>

          <!-- Details Table -->
          <tr>
            <td style="padding:8px 28px 20px 28px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F8FAFC;border:1px solid #E2E8F0;border-radius:6px;">
                ${bodyRowsHtml}
              </table>
            </td>
          </tr>

          ${ctaHtml ? `<tr><td style="padding:4px 28px 28px 28px;">${ctaHtml}</td></tr>` : ''}

          <!-- Footer -->
          <tr>
            <td style="background-color:#11141B;padding:20px 28px;color:#94A3B8;font-size:12px;line-height:1.6;">
              <strong style="color:#FFFFFF;">${BUSINESS_NAME}</strong> · ${GAS_SAFE_LABEL}<br />
              Direct Line &amp; WhatsApp: <a href="${BUSINESS_PHONE_HREF}" style="color:#FFFFFF;text-decoration:none;font-weight:700;">${BUSINESS_PHONE_DISPLAY}</a> ·
              <a href="mailto:${BUSINESS_EMAIL}" style="color:#CBD5E1;text-decoration:none;">${BUSINESS_EMAIL}</a><br />
              Serving Luton, Dunstable, Milton Keynes, Leighton Buzzard, Hemel Hempstead, Harpenden, Redbourn &amp; Hitchin.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Renders a two-column detail row inside the summary table.
 * @param {string} label
 * @param {string} value
 * @param {boolean} isLast
 * @returns {string}
 */
function detailRow(label, value, isLast = false) {
  const border = isLast ? '' : 'border-bottom:1px solid #E2E8F0;';
  return `<tr>
    <td style="padding:11px 16px;font-size:13px;font-weight:600;color:#64748B;width:38%;vertical-align:top;${border}">${escapeHtml(label)}</td>
    <td style="padding:11px 16px;font-size:14px;font-weight:600;color:#0F172A;vertical-align:top;${border}">${escapeHtml(value)}</td>
  </tr>`;
}

/**
 * 1. New Booking Alert Email (sent to WK Engineer)
 * Includes clickable Call Customer and Open Postcode in Google Maps buttons.
 */
export function buildEngineerBookingAlertEmail(booking) {
  const ref = booking.reference || 'WK-PENDING';
  const cleanPhone = String(booking.phone || '').replace(/[^+\d]/g, '');
  const telHref = cleanPhone ? `tel:${cleanPhone}` : BUSINESS_PHONE_HREF;
  const mapsQuery = encodeURIComponent(`${booking.postcode || 'Luton'}, UK`);
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;
  const hasPriceEstimate = Number(booking.estimatedMax) > 0;
  const priceText = hasPriceEstimate
    ? formatPriceRange(booking.estimatedMin, booking.estimatedMax)
    : '';
  const urgencyLabel = booking.isUrgent ? 'URGENT 2-HOUR DISPATCH' : 'STANDARD BOOKING';

  const rows = [
    detailRow('Reference', ref),
    detailRow('Priority', urgencyLabel),
    detailRow('Service', booking.serviceName || booking.serviceId || 'Heating & Plumbing'),
    detailRow('Date & Slot', `${booking.date || ''} · ${booking.slotLabel || booking.slotId || ''}`),
    detailRow('Customer', booking.customerName || ''),
    detailRow('Phone', booking.phone || ''),
    detailRow('Email', booking.email || ''),
    detailRow('Postcode', String(booking.postcode || '').toUpperCase()),
    ...(booking.addressLine ? [detailRow('Address', booking.addressLine)] : []),
    ...(booking.propertySummary ? [detailRow('Property / Boiler', booking.propertySummary)] : []),
    ...(hasPriceEstimate ? [detailRow('Guide Estimate', priceText)] : []),
    detailRow('Job Notes', booking.notes || 'No additional notes provided.', true),
  ].join('');

  const ctaHtml = `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
      <tr>
        <td style="padding-right:8px;" width="50%">
          <a href="${escapeHtml(telHref)}" style="display:block;text-align:center;background-color:#DC2626;color:#FFFFFF;font-size:14px;font-weight:700;text-decoration:none;padding:13px 16px;border-radius:6px;">
            Call ${escapeHtml(booking.phone || 'Customer')}
          </a>
        </td>
        <td style="padding-left:8px;" width="50%">
          <a href="${escapeHtml(mapsHref)}" style="display:block;text-align:center;background-color:#090B0F;color:#FFFFFF;font-size:14px;font-weight:700;text-decoration:none;padding:13px 16px;border-radius:6px;">
            Open ${escapeHtml(String(booking.postcode || 'Map').toUpperCase())} in Maps
          </a>
        </td>
      </tr>
    </table>`;

  const subject = `${booking.isUrgent ? '[URGENT 2HR] ' : ''}New Booking ${ref} — ${booking.serviceName || 'Job'} (${String(booking.postcode || '').toUpperCase()})`;
  const html = wrapEmailShell({
    preheader: `${urgencyLabel}: ${booking.customerName} in ${booking.postcode} for ${booking.serviceName}`,
    badgeText: urgencyLabel,
    headline: `New Job Request · ${ref}`,
    intro: 'A new booking has been logged in Firestore. Open the Engineer Dispatch Portal to confirm arrival and send a live ETA.',
    bodyRowsHtml: rows,
    ctaHtml,
  });

  const text = [
    `${BUSINESS_NAME} — NEW BOOKING ALERT (${ref})`,
    `Priority: ${urgencyLabel}`,
    `Service: ${booking.serviceName || ''}`,
    `Date & Slot: ${booking.date || ''} · ${booking.slotLabel || ''}`,
    `Customer: ${booking.customerName || ''}`,
    `Phone: ${booking.phone || ''}`,
    `Email: ${booking.email || ''}`,
    `Postcode: ${String(booking.postcode || '').toUpperCase()}`,
    ...(hasPriceEstimate ? [`Guide Estimate: ${priceText}`] : []),
    `Notes: ${booking.notes || 'None'}`,
    `Google Maps: ${mapsHref}`,
  ].join('\n');

  return { subject, html, text };
}

/**
 * 2. Customer Booking Receipt Email
 */
export function buildCustomerReceiptEmail(booking) {
  const ref = booking.reference || 'WK-PENDING';
  const hasPriceEstimate = Number(booking.estimatedMax) > 0;
  const priceText = hasPriceEstimate
    ? formatPriceRange(booking.estimatedMin, booking.estimatedMax)
    : '';
  const waText = encodeURIComponent(
    `Hi WK Heating & Plumbing, my booking reference is ${ref} (${booking.serviceName}) for ${booking.date} ${booking.slotLabel} at ${String(booking.postcode || '').toUpperCase()}.`
  );
  const waHref = `https://wa.me/447930000505?text=${waText}`;

  const rows = [
    detailRow('Booking Reference', ref),
    detailRow('Service Requested', booking.serviceName || 'Heating & Plumbing'),
    detailRow('Date', booking.date || ''),
    detailRow('Arrival Window', booking.slotLabel || ''),
    detailRow('Postcode', String(booking.postcode || '').toUpperCase()),
    ...(hasPriceEstimate ? [detailRow('Guide Estimate', priceText)] : []),
    detailRow('Status', 'Received — Awaiting Engineer Confirmation', true),
  ].join('');

  const ctaHtml = `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
      <tr>
        <td style="padding-right:8px;" width="50%">
          <a href="${BUSINESS_PHONE_HREF}" style="display:block;text-align:center;background-color:#DC2626;color:#FFFFFF;font-size:14px;font-weight:700;text-decoration:none;padding:13px 16px;border-radius:6px;">
            Call ${BUSINESS_PHONE_DISPLAY}
          </a>
        </td>
        <td style="padding-left:8px;" width="50%">
          <a href="${escapeHtml(waHref)}" style="display:block;text-align:center;background-color:#090B0F;color:#FFFFFF;font-size:14px;font-weight:700;text-decoration:none;padding:13px 16px;border-radius:6px;">
            WhatsApp Engineer
          </a>
        </td>
      </tr>
    </table>`;

  const subject = `Booking Received (${ref}) — ${BUSINESS_NAME}`;
  const html = wrapEmailShell({
    preheader: `Thank you ${booking.customerName}, your WK Heating & Plumbing booking ${ref} has been received.`,
    badgeText: 'BOOKING CONFIRMATION RECEIPT',
    headline: `We've received your booking, ${booking.customerName || 'Customer'}`,
    intro: 'Your appointment request is logged with our Luton Gas Safe team. We will send a live arrival ETA as soon as your engineer confirms dispatch.',
    bodyRowsHtml: rows,
    ctaHtml,
  });

  const text = [
    `${BUSINESS_NAME} — BOOKING RECEIPT (${ref})`,
    `Hi ${booking.customerName || 'Customer'},`,
    `We have received your request for ${booking.serviceName || 'Heating & Plumbing'}.`,
    `Date & Window: ${booking.date || ''} · ${booking.slotLabel || ''}`,
    `Postcode: ${String(booking.postcode || '').toUpperCase()}`,
    ...(hasPriceEstimate ? [`Guide Estimate: ${priceText}`] : []),
    `Need an urgent update? Call or WhatsApp ${BUSINESS_PHONE_DISPLAY}.`,
  ].join('\n');

  return { subject, html, text };
}

/**
 * 3. Appointment Confirmed / Engineer On The Way Live-ETA Email
 */
export function buildDispatchEtaEmail(dispatch) {
  const ref = dispatch.reference || 'WK-BOOKING';
  const etaMins = Number(dispatch.etaMinutes) || 30;
  const isDispatched = dispatch.status === 'dispatched';
  const badgeText = isDispatched ? 'ENGINEER ON THE WAY · LIVE ETA' : 'APPOINTMENT CONFIRMED';
  const headline = isDispatched
    ? `Your WK engineer is ~${etaMins} mins away`
    : `Your appointment (${ref}) is confirmed`;
  const intro = isDispatched
    ? 'Our Gas Safe registered heating engineer is en route to your property with full diagnostic equipment and common boiler parts on board.'
    : 'Your appointment with WK Heating & Plumbing has been confirmed by our Luton dispatch desk.';

  const rows = [
    detailRow('Booking Reference', ref),
    detailRow('Service', dispatch.serviceName || 'Heating & Plumbing'),
    detailRow('Estimated Arrival', `Approx. ${etaMins} minutes (${dispatch.etaWindow || 'En route'})`),
    ...(dispatch.etaDistanceText ? [detailRow('Route Distance', dispatch.etaDistanceText)] : []),
    detailRow('Destination', String(dispatch.postcode || '').toUpperCase()),
    ...(dispatch.engineerNote ? [detailRow('Engineer Note', dispatch.engineerNote)] : []),
    detailRow('Direct Engineer Line', BUSINESS_PHONE_DISPLAY, true),
  ].join('');

  const ctaHtml = `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
      <tr>
        <td align="center">
          <a href="${BUSINESS_PHONE_HREF}" style="display:inline-block;background-color:#DC2626;color:#FFFFFF;font-size:14px;font-weight:700;text-decoration:none;padding:13px 28px;border-radius:6px;">
            Call Engineer Directly · ${BUSINESS_PHONE_DISPLAY}
          </a>
        </td>
      </tr>
    </table>`;

  const subject = isDispatched
    ? `Engineer On The Way (~${etaMins} mins) — ${ref} | ${BUSINESS_NAME}`
    : `Appointment Confirmed (${ref}) | ${BUSINESS_NAME}`;

  const html = wrapEmailShell({
    preheader: `${headline} — Reference ${ref}`,
    badgeText,
    headline,
    intro,
    bodyRowsHtml: rows,
    ctaHtml,
  });

  const text = [
    `${BUSINESS_NAME} — ${badgeText} (${ref})`,
    headline,
    `Estimated Arrival: ~${etaMins} mins (${dispatch.etaWindow || 'En route'})`,
    dispatch.etaDistanceText ? `Route Distance: ${dispatch.etaDistanceText}` : '',
    `Postcode: ${String(dispatch.postcode || '').toUpperCase()}`,
    dispatch.engineerNote ? `Note from engineer: ${dispatch.engineerNote}` : '',
    `Direct phone: ${BUSINESS_PHONE_DISPLAY}`,
  ]
    .filter(Boolean)
    .join('\n');

  return { subject, html, text };
}

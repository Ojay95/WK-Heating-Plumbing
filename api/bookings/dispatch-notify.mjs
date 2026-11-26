/**
 * POST /api/bookings/dispatch-notify
 * Strictly protected by Firebase Bearer ID token RS256 verification (node:crypto) + engineer allowlist.
 * Supports:
 *   - action: "calculate-eta" -> Computes driving route & ETA (Google Routes API with zero-key postcodes.io fallback)
 *   - action: "dispatch"      -> Sends branded Appointment Confirmed / Engineer On The Way Live-ETA HTML email
 */

import { buildDispatchEtaEmail } from '../../emailTemplates.mjs';
import {
  computeRouteEta,
  readJsonBody,
  sendBrandedEmail,
  sendJson,
  verifyEngineerBearerToken,
} from '../_lib/utils.mjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  // Enforce RS256 Firebase ID token & authorised engineer check on EVERY request
  const authResult = await verifyEngineerBearerToken(req);
  if (!authResult.ok) {
    sendJson(res, authResult.status, { error: authResult.error });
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

  const action = String(body.action || 'dispatch');

  // Action 1: Live Route & ETA Engine
  if (action === 'calculate-eta') {
    const destinationPostcode = String(body.destinationPostcode || '').trim();
    if (destinationPostcode.length < 2) {
      sendJson(res, 400, { error: 'Destination postcode is required to calculate ETA' });
      return;
    }
    try {
      const route = await computeRouteEta({
        originType: String(body.originType || 'base'),
        originLat: body.originLat,
        originLng: body.originLng,
        originPostcode: body.originPostcode,
        destinationPostcode,
      });
      sendJson(res, 200, {
        ok: true,
        ...route,
      });
    } catch (err) {
      sendJson(res, 400, {
        ok: false,
        error: err instanceof Error ? err.message : 'Could not calculate route ETA',
      });
    }
    return;
  }

  // Action 2: Send Customer Live-ETA / Confirmed Dispatch Email
  const email = String(body.email || '').trim();
  const reference = String(body.reference || '').trim();
  if (!reference || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    sendJson(res, 400, { error: 'Valid booking reference and customer email are required' });
    return;
  }

  const dispatchPayload = {
    reference,
    serviceName: String(body.serviceName || 'Heating & Plumbing'),
    customerName: String(body.customerName || 'Customer'),
    postcode: String(body.postcode || '').toUpperCase(),
    status: body.status === 'confirmed' ? 'confirmed' : 'dispatched',
    etaMinutes: Math.min(360, Math.max(5, Number(body.etaMinutes) || 30)),
    etaWindow: String(body.etaWindow || 'En route'),
    etaDistanceText: String(body.etaDistanceText || ''),
    engineerNote: String(body.engineerNote || ''),
  };

  try {
    const emailContent = buildDispatchEtaEmail(dispatchPayload);
    const result = await sendBrandedEmail({
      to: email,
      replyTo: process.env.ENGINEER_NOTIFY_EMAIL || 'aventtur26@gmail.com',
      subject: emailContent.subject,
      html: emailContent.html,
      text: emailContent.text,
    });

    sendJson(res, 200, {
      ok: true,
      reference,
      dispatchedBy: authResult.user.email,
      notification: result,
    });
  } catch (err) {
    sendJson(res, 500, {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to send dispatch ETA email',
    });
  }
}

/**
 * Pure native-ESM server utilities shared across /api/*.mjs (Vercel Serverless) and /serverApp.ts (local Express).
 * CRITICAL: Does NOT import .ts files, express, dotenv/config, or firebase-admin.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..', '..');

const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

const DEFAULT_ENGINEER_EMAILS = [
  'cosmoliveng@gmail.com',
  'wkheatingandplumbing@gmail.com',
  'aventtur26@gmail.com',
];

const LUTON_BASE = {
  lat: 51.8787,
  lng: -0.42,
  label: 'Luton Base (LU1)',
};

/** Built-in local Bedfordshire & Hertfordshire fallback coordinates for zero-latency/offline resilience */
const LOCAL_COORDINATE_LOOKUP = {
  lu1: { lat: 51.8787, lng: -0.42, label: 'Luton Town (LU1)' },
  lu2: { lat: 51.8895, lng: -0.391, label: 'Luton East / Stopsley (LU2)' },
  lu3: { lat: 51.9082, lng: -0.436, label: 'Luton North / Bramingham (LU3)' },
  lu4: { lat: 51.894, lng: -0.467, label: 'Luton West / Leagrave (LU4)' },
  lu5: { lat: 51.896, lng: -0.521, label: 'Dunstable / Houghton Regis (LU5)' },
  lu6: { lat: 51.882, lng: -0.528, label: 'Dunstable South (LU6)' },
  lu7: { lat: 51.9165, lng: -0.6617, label: 'Leighton Buzzard (LU7)' },
  al5: { lat: 51.8167, lng: -0.3547, label: 'Harpenden (AL5)' },
  al3: { lat: 51.787, lng: -0.399, label: 'Redbourn / St Albans (AL3)' },
  al1: { lat: 51.752, lng: -0.336, label: 'St Albans (AL1)' },
  sg4: { lat: 51.9465, lng: -0.2785, label: 'Hitchin (SG4)' },
  sg5: { lat: 51.949, lng: -0.285, label: 'Hitchin West (SG5)' },
  mk45: { lat: 52.004, lng: -0.494, label: 'Flitwick / Ampthill (MK45)' },
  mk1: { lat: 52.006, lng: -0.732, label: 'Milton Keynes (MK1)' },
  mk9: { lat: 52.0406, lng: -0.7594, label: 'Central Milton Keynes (MK9)' },
  hp1: { lat: 51.7526, lng: -0.4718, label: 'Hemel Hempstead (HP1)' },
  hp2: { lat: 51.763, lng: -0.453, label: 'Hemel Hempstead East (HP2)' },
  luton: { lat: 51.8787, lng: -0.42, label: 'Luton' },
  dunstable: { lat: 51.886, lng: -0.521, label: 'Dunstable' },
  'houghton regis': { lat: 51.9035, lng: -0.5245, label: 'Houghton Regis' },
  'leighton buzzard': { lat: 51.9165, lng: -0.6617, label: 'Leighton Buzzard' },
  'milton keynes': { lat: 52.0406, lng: -0.7594, label: 'Milton Keynes' },
  'hemel hempstead': { lat: 51.7526, lng: -0.4718, label: 'Hemel Hempstead' },
  harpenden: { lat: 51.8167, lng: -0.3547, label: 'Harpenden' },
  'st albans': { lat: 51.752, lng: -0.336, label: 'St Albans' },
  hitchin: { lat: 51.9465, lng: -0.2785, label: 'Hitchin' },
  redbourn: { lat: 51.796, lng: -0.399, label: 'Redbourn' },
  redbourne: { lat: 51.796, lng: -0.399, label: 'Redbourn' },
  'barton-le-clay': { lat: 51.9668, lng: -0.4227, label: 'Barton-le-Clay' },
  flitwick: { lat: 52.004, lng: -0.496, label: 'Flitwick' },
  ampthill: { lat: 52.0279, lng: -0.491, label: 'Ampthill' },
  toddington: { lat: 51.9478, lng: -0.5313, label: 'Toddington' },
};

let certCache = { certs: null, expiresAt: 0 };

/**
 * Resolves the Firebase Project ID from env or firebase-applet-config.json.
 * @returns {string}
 */
export function getFirebaseProjectId() {
  if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_PROJECT_ID.trim()) {
    return process.env.FIREBASE_PROJECT_ID.trim();
  }
  const candidates = [
    path.join(ROOT_DIR, 'firebase-applet-config.json'),
    path.join(process.cwd(), 'firebase-applet-config.json'),
  ];
  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) {
        const parsed = JSON.parse(fs.readFileSync(candidate, 'utf8'));
        if (parsed && typeof parsed.projectId === 'string' && parsed.projectId.trim()) {
          return parsed.projectId.trim();
        }
      }
    } catch {
      // ignore read errors and check next candidate
    }
  }
  return '';
}

/**
 * Returns the lowercase Set of authorised engineer email addresses.
 * @returns {Set<string>}
 */
export function getAuthorisedEngineerEmails() {
  const emails = new Set(DEFAULT_ENGINEER_EMAILS.map((e) => e.toLowerCase()));
  const extra = process.env.ENGINEER_EMAILS || '';
  for (const part of extra.split(',')) {
    const cleaned = part.trim().toLowerCase();
    if (cleaned) emails.add(cleaned);
  }
  return emails;
}

/**
 * Returns the configured Google Maps API key (server-side only).
 * @returns {string}
 */
export function getGoogleMapsApiKey() {
  return (process.env.GOOGLE_MAPS_API_KEY || process.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();
}

const DEFAULT_SMTP_HOST = 'smtp.gmail.com';
const DEFAULT_SMTP_PORT = 465;
const DEFAULT_SMTP_USER = 'aventtur26@gmail.com';

/**
 * Strips whitespace and accidental wrapping single/double quotes from env/secret values.
 * @param {string | undefined} val
 * @returns {string}
 */
function cleanEnvValue(val) {
  if (typeof val !== 'string') return '';
  let s = val.trim();
  if (
    (s.startsWith('"') && s.endsWith('"') && s.length >= 2) ||
    (s.startsWith("'") && s.endsWith("'") && s.length >= 2)
  ) {
    s = s.slice(1, -1).trim();
  }
  return s;
}

/**
 * Resolves the engineer notification recipient address (defaults to SMTP user / aventtur26@gmail.com).
 * @returns {string}
 */
export function getEngineerNotifyEmail() {
  const configured = cleanEnvValue(process.env.ENGINEER_NOTIFY_EMAIL);
  if (configured) return configured;
  const smtpUser = cleanEnvValue(process.env.SMTP_USER);
  return smtpUser || DEFAULT_SMTP_USER;
}

/**
 * Resolves server-side SMTP configuration with Gmail defaults prefilled for testing.
 * Only SMTP_PASS (16-character Google App Password) needs to be configured in Secrets;
 * all fields can be overridden via environment variables when switching accounts.
 */
export function getSmtpConfig() {
  const host = cleanEnvValue(process.env.SMTP_HOST) || DEFAULT_SMTP_HOST;
  const rawPort = cleanEnvValue(process.env.SMTP_PORT);
  const parsedPort = Number(rawPort || DEFAULT_SMTP_PORT);
  const port = Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : DEFAULT_SMTP_PORT;
  const rawSecure = cleanEnvValue(process.env.SMTP_SECURE);
  const secure = rawSecure !== '' ? rawSecure.toLowerCase() === 'true' : port === 465;
  const user = cleanEnvValue(process.env.SMTP_USER) || DEFAULT_SMTP_USER;
  const pass = cleanEnvValue(process.env.SMTP_PASS).replace(/\s+/g, '');
  const from = cleanEnvValue(process.env.SMTP_FROM) || `WK Heating & Plumbing <${user}>`;
  return { host, port, secure, user, pass, from };
}

/**
 * Checks if SMTP credentials are configured.
 */
export function isSmtpConfigured() {
  const { host, user, pass } = getSmtpConfig();
  return Boolean(host && user && pass);
}

/**
 * Sends JSON responses cleanly across Vercel Serverless, Express, and raw Node http.
 */
export function sendJson(res, statusCode, payload) {
  if (typeof res.status === 'function') {
    const chained = res.status(statusCode);
    if (chained && typeof chained.json === 'function') {
      chained.json(payload);
      return;
    }
  }
  res.statusCode = statusCode;
  if (typeof res.setHeader === 'function') {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
  }
  res.end(JSON.stringify(payload));
}

/**
 * Safely parses JSON request body from either pre-parsed req.body or raw Node stream (capped at 64KB).
 */
export async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body;
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    return JSON.parse(req.body);
  }
  const chunks = [];
  let totalBytes = 0;
  const MAX_BYTES = 64 * 1024;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.length;
    if (totalBytes > MAX_BYTES) {
      throw new Error('Request payload too large');
    }
    chunks.push(buf);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

/**
 * Decodes a base64url JWT segment to a UTF-8 JSON object.
 */
function decodeBase64UrlJson(segment) {
  const padded = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const jsonStr = Buffer.from(padded + '='.repeat(padLen), 'base64').toString('utf8');
  return JSON.parse(jsonStr);
}

/**
 * Fetches and caches Google's official Firebase SecureToken public X.509 certificates.
 */
async function getGooglePublicCerts() {
  const now = Date.now();
  if (certCache.certs && now < certCache.expiresAt) {
    return certCache.certs;
  }
  const res = await fetch(GOOGLE_CERTS_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch Firebase public certificates (${res.status})`);
  }
  const certs = await res.json();
  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeSec = maxAgeMatch ? Math.max(60, Number(maxAgeMatch[1])) : 3600;
  certCache = {
    certs,
    expiresAt: now + maxAgeSec * 1000,
  };
  return certs;
}

/**
 * Verifies a Firebase Bearer ID token using Node's built-in node:crypto RS256 verification.
 * Validates alg, kid, X.509 signature, aud, iss, sub, exp, iat, auth_time, email_verified, and engineer allowlist.
 * @returns {Promise<{ ok: true; user: { uid: string; email: string } } | { ok: false; status: number; error: string }>}
 */
export async function verifyEngineerBearerToken(req) {
  const authHeader =
    (req.headers && (req.headers.authorization || req.headers.Authorization)) || '';
  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    return { ok: false, status: 401, error: 'Missing Authorization Bearer token' };
  }
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 3) {
    return { ok: false, status: 401, error: 'Malformed Firebase ID token' };
  }

  let header;
  let payload;
  try {
    header = decodeBase64UrlJson(parts[0]);
    payload = decodeBase64UrlJson(parts[1]);
  } catch {
    return { ok: false, status: 401, error: 'Unparseable Firebase ID token' };
  }

  if (header.alg !== 'RS256' || typeof header.kid !== 'string' || !header.kid) {
    return { ok: false, status: 401, error: 'Invalid token algorithm or key ID' };
  }

  const projectId = getFirebaseProjectId();
  if (!projectId) {
    return { ok: false, status: 500, error: 'Firebase project ID is not configured on server' };
  }

  let certs;
  try {
    certs = await getGooglePublicCerts();
  } catch (err) {
    return { ok: false, status: 503, error: err instanceof Error ? err.message : 'Unable to verify token' };
  }

  const certPem = certs[header.kid];
  if (!certPem) {
    return { ok: false, status: 401, error: 'Unknown signing key ID' };
  }

  const signingInput = `${parts[0]}.${parts[1]}`;
  const sigPadded = parts[2].replace(/-/g, '+').replace(/_/g, '/');
  const sigBuf = Buffer.from(sigPadded + '='.repeat((4 - (sigPadded.length % 4)) % 4), 'base64');

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(signingInput);
  verifier.end();
  const signatureValid = verifier.verify(certPem, sigBuf);
  if (!signatureValid) {
    return { ok: false, status: 401, error: 'Invalid Firebase ID token signature' };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const expectedIssuer = `https://securetoken.google.com/${projectId}`;

  if (payload.aud !== projectId) {
    return { ok: false, status: 401, error: 'Token audience mismatch' };
  }
  if (payload.iss !== expectedIssuer) {
    return { ok: false, status: 401, error: 'Token issuer mismatch' };
  }
  if (typeof payload.sub !== 'string' || !payload.sub) {
    return { ok: false, status: 401, error: 'Invalid token subject' };
  }
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) {
    return { ok: false, status: 401, error: 'Firebase ID token has expired' };
  }
  if (typeof payload.iat !== 'number' || payload.iat > nowSec + 300) {
    return { ok: false, status: 401, error: 'Invalid token issued-at timestamp' };
  }
  if (typeof payload.auth_time === 'number' && payload.auth_time > nowSec + 300) {
    return { ok: false, status: 401, error: 'Invalid token auth_time' };
  }
  if (payload.email_verified !== true || typeof payload.email !== 'string') {
    return { ok: false, status: 403, error: 'Verified Google email required for Engineer Portal' };
  }

  const normalizedEmail = payload.email.trim().toLowerCase();
  const allowlist = getAuthorisedEngineerEmails();
  if (!allowlist.has(normalizedEmail)) {
    return {
      ok: false,
      status: 403,
      error: `Account ${normalizedEmail} is not authorised for WK Engineer Dispatch`,
    };
  }

  return {
    ok: true,
    user: {
      uid: payload.sub,
      email: normalizedEmail,
    },
  };
}

/**
 * Sends a branded HTML email via SMTP (nodemailer) when configured, or returns a clean dry-run status.
 */
export async function sendBrandedEmail({ to, subject, html, text, replyTo }) {
  if (!to || typeof to !== 'string') {
    return { sent: false, mode: 'skipped', reason: 'Missing recipient' };
  }
  if (!isSmtpConfigured()) {
    return {
      sent: false,
      mode: 'dry-run',
      reason: 'SMTP environment variables not configured yet',
    };
  }

  const nodemailerMod = await import('nodemailer');
  const nodemailer = nodemailerMod.default || nodemailerMod;
  const smtp = getSmtpConfig();

  const transporter = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: {
      user: smtp.user,
      pass: smtp.pass,
    },
  });

  try {
    const info = await transporter.sendMail({
      from: smtp.from,
      to,
      replyTo: replyTo || getEngineerNotifyEmail(),
      subject,
      html,
      text,
    });

    return {
      sent: true,
      mode: 'smtp',
      messageId: info.messageId || null,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('535') || msg.includes('BadCredentials') || msg.includes('EAUTH')) {
      throw new Error(
        `Gmail SMTP rejected login for ${smtp.user}. Please generate a fresh 16-character Google App Password for ${smtp.user} and update SMTP_PASS in Secrets.`
      );
    }
    throw err;
  }
}

/**
 * Resolves a UK postcode, outcode (e.g. LU2), or town/place name (e.g. Dunstable)
 * using zero-key https://api.postcodes.io with local Bedfordshire/Herts fallback.
 */
export async function resolveUkLocation(rawQuery) {
  const cleaned = String(rawQuery || '').trim();
  if (cleaned.length < 2) {
    throw new Error('Please enter a valid UK postcode or town (e.g. LU1 2AA, LU2, or Dunstable).');
  }

  const lower = cleaned.toLowerCase().replace(/\s+/g, ' ');
  const compact = cleaned.toUpperCase().replace(/\s+/g, '');

  // 1. Try full postcode lookup on postcodes.io
  if (/^[A-Z]{1,2}\d[A-Z\d]?\d[A-Z]{2}$/.test(compact)) {
    try {
      const res = await fetch(`https://api.postcodes.io/postcodes/${encodeURIComponent(compact)}`);
      if (res.ok) {
        const json = await res.json();
        if (json?.result?.latitude && json?.result?.longitude) {
          return {
            lat: json.result.latitude,
            lng: json.result.longitude,
            label: `${json.result.postcode}${json.result.admin_district ? ` (${json.result.admin_district})` : ''}`,
          };
        }
      }
    } catch {
      // fall through to outcode / local fallback
    }
  }

  // 2. Try UK outcode lookup (e.g. LU1, LU2, MK45, AL5, SG4, HP1)
  const outcodeMatch = compact.match(/^([A-Z]{1,2}\d[A-Z\d]?)/);
  if (outcodeMatch && compact.length <= 4) {
    try {
      const res = await fetch(
        `https://api.postcodes.io/outcodes/${encodeURIComponent(outcodeMatch[1])}`
      );
      if (res.ok) {
        const json = await res.json();
        if (json?.result?.latitude && json?.result?.longitude) {
          return {
            lat: json.result.latitude,
            lng: json.result.longitude,
            label: `${json.result.outcode}${json.result.admin_district?.[0] ? ` (${json.result.admin_district[0]})` : ''}`,
          };
        }
      }
    } catch {
      // fall through
    }
  }

  // 3. Local Bedfordshire & Herts exact match (fast & reliable for towns and outcodes)
  if (LOCAL_COORDINATE_LOOKUP[lower]) {
    return LOCAL_COORDINATE_LOOKUP[lower];
  }
  if (outcodeMatch && LOCAL_COORDINATE_LOOKUP[outcodeMatch[1].toLowerCase()]) {
    return {
      ...LOCAL_COORDINATE_LOOKUP[outcodeMatch[1].toLowerCase()],
      label: `${cleaned.toUpperCase()} (${LOCAL_COORDINATE_LOOKUP[outcodeMatch[1].toLowerCase()].label})`,
    };
  }

  // 4. Try postcodes.io places search for any UK town/village name
  try {
    const res = await fetch(
      `https://api.postcodes.io/places?q=${encodeURIComponent(cleaned)}&limit=1`
    );
    if (res.ok) {
      const json = await res.json();
      const first = json?.result?.[0];
      if (first?.latitude && first?.longitude) {
        return {
          lat: first.latitude,
          lng: first.longitude,
          label: `${first.name_1}${first.county_unitary ? `, ${first.county_unitary}` : ''}`,
        };
      }
    }
  } catch {
    // fall through
  }

  throw new Error(
    `Could not locate "${cleaned}". Enter a full UK postcode (e.g. LU2 7AB), outcode (LU5), or nearby town (Dunstable).`
  );
}

/**
 * Haversine great-circle distance in miles.
 */
function haversineMiles(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 3958.7613; // Earth radius in statute miles
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

/**
 * Computes driving route distance and live ETA using Google Maps Routes API when configured,
 * with automatic fallback to zero-key postcodes.io + Haversine UK road-factor estimate.
 */
export async function computeRouteEta({
  originType = 'base',
  originLat,
  originLng,
  originPostcode,
  destinationPostcode,
}) {
  let origin;
  if (originType === 'gps') {
    const lat = Number(originLat);
    const lng = Number(originLng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      throw new Error('Van GPS coordinates are unavailable. Please retry GPS or use Van Postcode.');
    }
    origin = {
      lat,
      lng,
      label: `Van GPS (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
    };
  } else if (originType === 'postcode') {
    origin = await resolveUkLocation(originPostcode);
  } else {
    origin = LUTON_BASE;
  }

  const destination = await resolveUkLocation(destinationPostcode);

  // Attempt Google Maps Routes API (TRAFFIC_AWARE) when key is configured
  const mapsApiKey = getGoogleMapsApiKey();
  if (mapsApiKey) {
    try {
      const routeRes = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': mapsApiKey,
          'X-Goog-FieldMask': 'routes.duration,routes.distanceMeters',
        },
        body: JSON.stringify({
          origin: {
            location: {
              latLng: { latitude: origin.lat, longitude: origin.lng },
            },
          },
          destination: {
            location: {
              latLng: { latitude: destination.lat, longitude: destination.lng },
            },
          },
          travelMode: 'DRIVE',
          routingPreference: 'TRAFFIC_AWARE',
          units: 'IMPERIAL',
        }),
      });

      if (routeRes.ok) {
        const routeJson = await routeRes.json();
        const bestRoute = routeJson?.routes?.[0];
        if (bestRoute && bestRoute.duration) {
          const durationSec = Number(String(bestRoute.duration).replace('s', '')) || 900;
          const etaMinutes = Math.max(10, Math.round(durationSec / 60) + 5);
          const miles = Number(bestRoute.distanceMeters || 0) / 1609.344;
          const roundedMiles = Math.max(0.5, Math.round(miles * 10) / 10);
          return {
            etaMinutes,
            distanceMiles: roundedMiles,
            distanceText: `${roundedMiles.toFixed(1)} mi`,
            durationText: `${etaMinutes} mins (live traffic + 5m prep)`,
            originLabel: origin.label,
            destinationLabel: destination.label,
            source: 'google-routes-api',
          };
        }
      }
    } catch {
      // Automatically fall back to postcodes.io + Haversine road-factor estimate
    }
  }

  // Zero-key UK postcode fallback (postcodes.io + Haversine × 1.32 road factor)
  const straightMiles = haversineMiles(origin.lat, origin.lng, destination.lat, destination.lng);
  const roadMiles = Math.max(0.8, straightMiles * 1.32);
  const avgMph = roadMiles < 4 ? 20 : roadMiles < 12 ? 27 : 36;
  const driveMinutes = Math.round((roadMiles / avgMph) * 60);
  const etaMinutes = Math.max(15, driveMinutes + 5);
  const roundedMiles = Math.round(roadMiles * 10) / 10;

  return {
    etaMinutes,
    distanceMiles: roundedMiles,
    distanceText: `~${roundedMiles.toFixed(1)} mi`,
    durationText: `~${etaMinutes} mins (UK postcode road estimate)`,
    originLabel: origin.label,
    destinationLabel: destination.label,
    source: 'postcodes-io-haversine',
  };
}

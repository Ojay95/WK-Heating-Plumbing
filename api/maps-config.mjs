/**
 * Returns Google Maps Platform configuration for the interactive Luton & Bedfordshire coverage map.
 * Gracefully reports configured: false when GOOGLE_MAPS_API_KEY is not yet set.
 */

import { getGoogleMapsApiKey, sendJson } from './_lib/utils.mjs';

export default function handler(req, res) {
  if (req.method && req.method !== 'GET' && req.method !== 'HEAD') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  const apiKey = getGoogleMapsApiKey();
  sendJson(res, 200, {
    configured: Boolean(apiKey),
    apiKey: apiKey || null,
    mapId: 'DEMO_MAP_ID',
    center: {
      lat: 51.8787,
      lng: -0.42,
    },
    zoom: 11,
  });
}

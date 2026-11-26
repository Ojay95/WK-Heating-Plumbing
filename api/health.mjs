/**
 * Health check endpoint — ZERO third-party imports for guaranteed cold-start reliability on Vercel.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function resolveProjectId() {
  if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_PROJECT_ID.trim()) {
    return process.env.FIREBASE_PROJECT_ID.trim();
  }
  const paths = [
    path.join(ROOT_DIR, 'firebase-applet-config.json'),
    path.join(process.cwd(), 'firebase-applet-config.json'),
  ];
  for (const filePath of paths) {
    try {
      if (fs.existsSync(filePath)) {
        const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        if (parsed?.projectId) return String(parsed.projectId);
      }
    } catch {
      // ignore
    }
  }
  return null;
}

export default function handler(req, res) {
  const payload = {
    ok: true,
    smtpConfigured: Boolean((process.env.SMTP_PASS || '').replace(/\s+/g, '')),
    mapsConfigured: Boolean(
      (process.env.GOOGLE_MAPS_API_KEY || process.env.VITE_GOOGLE_MAPS_API_KEY || '').trim()
    ),
    firebaseProjectId: resolveProjectId(),
    runtime: process.env.VERCEL ? 'vercel-serverless' : 'node-express',
  };

  if (typeof res.status === 'function') {
    const chained = res.status(200);
    if (chained && typeof chained.json === 'function') {
      chained.json(payload);
      return;
    }
  }
  res.statusCode = 200;
  if (typeof res.setHeader === 'function') {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
  }
  res.end(JSON.stringify(payload));
}

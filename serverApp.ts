import express, { type Express } from 'express';
import healthHandler from './api/health.mjs';
import mapsConfigHandler from './api/maps-config.mjs';
import bookingNotifyHandler from './api/bookings/notify.mjs';
import dispatchNotifyHandler from './api/bookings/dispatch-notify.mjs';

/**
 * Creates the Express API application sharing the exact same native-ESM handlers
 * deployed on Vercel Serverless (/api/*.mjs), ensuring identical behaviour in dev and prod.
 */
export function createApiApp(): Express {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (req, res) => {
    healthHandler(req, res);
  });

  app.get('/api/maps-config', (req, res) => {
    mapsConfigHandler(req, res);
  });

  app.post('/api/bookings/notify', async (req, res) => {
    await bookingNotifyHandler(req, res);
  });

  app.post('/api/bookings/dispatch-notify', async (req, res) => {
    await dispatchNotifyHandler(req, res);
  });

  return app;
}

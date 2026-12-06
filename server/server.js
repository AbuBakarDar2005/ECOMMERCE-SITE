import app, { ensureAppReady } from './app.js';

const PORT = process.env.PORT || 5000;

async function start() {
  await ensureAppReady();
  app.listen(PORT, () => {
    console.log(`[Server] Lumen Optics API running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('[Server] Fatal startup error:', err);
  process.exit(1);
});

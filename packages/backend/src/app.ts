import { join } from 'node:path';
import { mkdir } from 'node:fs/promises';
import { serve } from 'srvx';
import { seedDb } from './util/db.ts';
import { isDev } from './util/logger.ts';
import { invoices_folder, seed_folder } from './util/index.ts';
import { registerDynamicModules } from './util/dynamic-modules.ts';
import registerWorkers from './workers/index.ts';
import { router } from './router.ts';

if (isDev) {
  await import('dotenv/config');
}

/**
 * == DATA FOLDER CREATION ==
 * This folder will contains all the artifacts produced during operation:
 * - The SQLite database
 * - The invoices
 */
await mkdir(invoices_folder, { recursive: true });

/**
 * == SEED FOLDER ==
 * This folder contains the items.json file that will be used to seed the database
 * and the header image for the invoices
 */
await seedDb(join(seed_folder, 'items.json'));
await registerWorkers({
  invoicing: [invoices_folder, seed_folder]
});

/**
 * Registers the routes, processors and hooks
 */
await registerDynamicModules(import.meta.dirname);

const server = serve({
  fetch: request => router.fetch(request),
  gracefulShutdown: false
});

/**
 * Exit on termination signals, as listhen did. The app registers its own SIGINT/SIGTERM
 * listeners (database cleanup), and its worker threads keep the event loop alive, so
 * without this the process would never exit (e.g. on `docker stop`).
 * In-flight requests get up to 5 seconds to finish.
 */
async function shutdown() {
  const timeout = new Promise<void>((resolve) => {
    setTimeout(resolve, 5000).unref();
  });

  try {
    await Promise.race([server.close(), timeout]);
  } finally {
    process.exit(0);
  }
}

for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP'] as const) {
  process.once(signal, () => void shutdown());
}

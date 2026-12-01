import { join } from 'node:path';
import { mkdir } from 'node:fs/promises';
import { serve } from 'srvx';
import { closeDb, seedDb } from './util/db.ts';
import { logger } from './util/logger.ts';
import { invoices_folder, seed_folder } from './util/index.ts';
import { registerDynamicModules } from './util/dynamic-modules.ts';
import registerWorkers from './workers/index.ts';
import { router } from './router.ts';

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
 * Single exit path for every shutdown Node can control: termination signals (e.g. `docker stop`)
 * and unexpected errors. In-flight requests and the database cleanup get up to 5 seconds
 * in total. The worker threads keep the event loop alive, so the exit must be explicit.
 */
async function shutdown(code: number) {
  const timeout = new Promise<void>((resolve) => {
    setTimeout(resolve, 5000).unref();
  });

  const cleanup = async () => {
    await server.close();
    await closeDb();
  };

  try {
    await Promise.race([cleanup(), timeout]);
  } finally {
    process.exit(code);
  }
}

for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP'] as const) {
  process.once(signal, () => void shutdown(0));
}

for (const event of ['uncaughtException', 'unhandledRejection'] as const) {
  process.once(event, (error) => {
    logger.error(`${event}, shutting down:`, error);
    void shutdown(1);
  });
}

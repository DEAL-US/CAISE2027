import { join } from 'node:path';

/**
 * Folder with all the artifacts produced during operation (SQLite database, invoices)
 */
export const data_folder = join(import.meta.dirname, '..', '..', 'data');
export const invoices_folder = join(data_folder, 'invoices');
/**
 * SQLite database. Used both by the runtime client (driver adapter) and by the
 * Prisma CLI (prisma.config.ts), so it's defined once here.
 */
export const db_path = join(data_folder, 'db.sqlite3');
/**
 * Folder with the items.json file used to seed the database and the header image for the invoices
 */
export const seed_folder = join(import.meta.dirname, '..', '..', 'seeds');

/***
 * Gets the invoice path for a given target path, email and order_id
 * We can't default the targetPath to the global variable because it's not
 * accessible to the Node's worker scope.
 */
export const getInvoicePath = (targetPath: string, email: string, order_id: string) =>
  `${targetPath}/${email.replaceAll('.', '_')}-${order_id}.pdf`;

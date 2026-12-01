import { defineConfig } from 'prisma/config';
import { db_path } from './src/util/index.ts';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations'
  },
  datasource: {
    url: `file:${db_path}`
  }
});

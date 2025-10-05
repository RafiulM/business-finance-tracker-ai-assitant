import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as auth from './schema/auth';
import * as business from './schema/business';
import * as expenses from './schema/expenses';
import * as incomes from './schema/incomes';
import * as assets from './schema/assets';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const schema = {
  ...auth,
  ...business,
  ...expenses,
  ...incomes,
  ...assets,
};

export const db = drizzle(pool, { schema });
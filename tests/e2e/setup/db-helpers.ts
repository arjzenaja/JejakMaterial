/**
 * Database helpers for E2E tests
 * Provides clean DB state management and direct queries
 */

import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from '@/lib/db/schema';
import { organizations, memberships, user, session, materials, facilities, productionRuns, materialFlowEntries } from '@/lib/db/schema';
import { sql } from 'drizzle-orm';

// Lazy load DB connection (avoid error at import time)
let _db: ReturnType<typeof drizzle> | null = null;
function getDb() {
  if (!_db) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('DATABASE_URL is not set');
    }
    const pool = new Pool({ connectionString, max: 10 });
    _db = drizzle(pool, { schema });
  }
  return _db;
}

export async function cleanDatabase() {
  const db = getDb();
  // Delete in reverse dependency order
  await db.delete(materialFlowEntries);
  await db.delete(productionRuns);
  await db.delete(materials);
  await db.delete(facilities);
  await db.delete(memberships);
  await db.delete(organizations);
  await db.delete(session);
  await db.delete(user);
}

export async function getUserByEmail(email: string) {
  const db = getDb();
  const [u] = await db.select().from(user).where(sql`${user.email} = ${email}`).limit(1);
  return u ?? null;
}

export async function getOrgByName(name: string) {
  const db = getDb();
  const [org] = await db.select().from(organizations).where(sql`${organizations.name} = ${name}`).limit(1);
  return org ?? null;
}

export async function getMembershipByUserId(userId: string) {
  const db = getDb();
  const [m] = await db.select().from(memberships).where(sql`${memberships.userId} = ${userId}`).limit(1);
  return m ?? null;
}

// Export db getter for test files
export { getDb as db };

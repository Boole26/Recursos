import { eq } from 'drizzle-orm';
import type { Executor } from '../../db/client';
import { businesses } from '../../db/schema';

export type BusinessRow = typeof businesses.$inferSelect;
type NewBusiness = typeof businesses.$inferInsert;
type BusinessPatch = Partial<Pick<NewBusiness, 'name' | 'language' | 'timezone'>>;

export async function insertBusiness(db: Executor, values: NewBusiness) {
  const [row] = await db.insert(businesses).values(values).returning();
  return row!;
}

/** El id ya viene validado por requireBusiness (la persona pertenece a ese negocio). */
export async function findBusiness(db: Executor, businessId: string) {
  const [row] = await db.select().from(businesses).where(eq(businesses.id, businessId)).limit(1);
  return row ?? null;
}

export async function updateBusiness(db: Executor, businessId: string, patch: BusinessPatch) {
  const [row] = await db
    .update(businesses)
    .set(patch)
    .where(eq(businesses.id, businessId))
    .returning();
  return row ?? null;
}

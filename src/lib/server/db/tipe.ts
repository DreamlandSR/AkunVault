import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import type * as skema from './skema.ts';

/** Database dari driver mana pun: Neon di aplikasi, PGlite di test. */
export type DbUmum = PgDatabase<PgQueryResultHKT, typeof skema>;

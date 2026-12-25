import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as skema from './skema.ts';

/** Koneksi HTTP untuk Worker: satu permintaan per kueri, tanpa koneksi yang harus ditutup. */
export function buatDb(url: string) {
	return drizzle(neon(url), { schema: skema });
}

export type Db = ReturnType<typeof buatDb>;
export { skema };

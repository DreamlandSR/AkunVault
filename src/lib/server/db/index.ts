import { neon, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { buatAmbilUlang } from './ambil-ulang.ts';
import * as skema from './skema.ts';

neonConfig.fetchFunction = buatAmbilUlang((url, isi) => fetch(url, isi));

/** Koneksi HTTP untuk Worker: satu permintaan per kueri, tanpa koneksi yang harus ditutup. */
export function buatDb(url: string) {
	return drizzle(neon(url), { schema: skema });
}

export type Db = ReturnType<typeof buatDb>;
export { skema };

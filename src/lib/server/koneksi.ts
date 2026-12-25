import { DATABASE_URL } from '$app/env/private';
import { buatDb } from './db/index.ts';

/** Dibuat per permintaan; driver HTTP tidak menyimpan koneksi. */
export const ambilDb = () => buatDb(DATABASE_URL);

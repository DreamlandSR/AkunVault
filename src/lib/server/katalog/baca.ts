import { env } from 'cloudflare:workers';
import type { AkunDetail, Ringkasan, TokoPublik } from '../../katalog/tipe.ts';
import { KUNCI_RINGKASAN, KUNCI_TOKO, kunciAkun } from './susun.ts';

// Null berarti belum pernah disebarkan, misalnya di lingkungan yang baru dibuat.
export const bacaRingkasan = () => env.KV.get<Ringkasan>(KUNCI_RINGKASAN, 'json');
export const bacaToko = () => env.KV.get<TokoPublik>(KUNCI_TOKO, 'json');
export const bacaAkun = (kode: string) => env.KV.get<AkunDetail>(kunciAkun(kode), 'json');

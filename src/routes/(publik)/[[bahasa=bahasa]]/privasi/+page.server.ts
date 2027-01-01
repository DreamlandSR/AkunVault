import { bacaToko } from '#lib/server/katalog/baca.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => ({ tambahan: (await bacaToko())?.privasi ?? '' });

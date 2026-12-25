import type { DbUmum } from './tipe.ts';

type Kueri = PromiseLike<unknown>;

/**
 * Menjalankan beberapa kueri sebagai satu transaksi. Driver HTTP Neon tidak punya transaksi
 * interaktif, jadi di sana dikirim sebagai satu batch; driver lain memakai transaksi biasa.
 */
export async function atomik(db: DbUmum, susun: (d: DbUmum) => Kueri[]): Promise<void> {
	if ('batch' in db) {
		await (db as unknown as { batch(k: Kueri[]): Promise<unknown> }).batch(susun(db));
		return;
	}
	await db.transaction(async (tx) => {
		for (const kueri of susun(tx)) await kueri;
	});
}

/** Benar bila galat database adalah pelanggaran nilai unik. */
export function galatUnik(e: unknown): boolean {
	const sebab = e instanceof Error ? (e.cause ?? e) : e;
	return (sebab as { code?: unknown } | null)?.code === '23505';
}

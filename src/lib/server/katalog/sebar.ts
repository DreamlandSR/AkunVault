import { sha256 } from '../auth/kripto.ts';
import { versiData } from '../db/skema.ts';
import type { DbUmum } from '../db/tipe.ts';
import { KUNCI_RINGKASAN, susunSnapshot } from './susun.ts';

export type Sumber = {
	db: DbUmum;
	d1: Pick<D1Database, 'prepare' | 'batch'>;
	kv: { put(kunci: string, isi: string): Promise<void>; delete(kunci: string): Promise<void> };
	/** KV menerima paling banyak satu tulisan per detik untuk kunci yang sama. */
	jedaUlangMs?: number;
};

const MAKS_COBA = 3;
const MAKS_PUTARAN = 3;

async function versiSekarang(db: DbUmum): Promise<number> {
	const [v] = await db.select({ versi: versiData.versi }).from(versiData);
	if (!v) throw new Error('versi_data kosong. Jalankan npm run db:migrasi.');
	return v.versi;
}

async function versiTersebar(d1: Sumber['d1']): Promise<number> {
	const s = await d1
		.prepare('SELECT selesai FROM snapshot_status WHERE id = 1')
		.first<{ selesai: number }>();
	return s?.selesai ?? 0;
}

/** Benar bila ada perubahan yang belum sampai ke pembeli. */
export async function adaYangTertinggal({ db, d1 }: Pick<Sumber, 'db' | 'd1'>): Promise<boolean> {
	const [kini, selesai] = await Promise.all([versiSekarang(db), versiTersebar(d1)]);
	return kini > selesai;
}

async function cobaUlang(kerja: () => Promise<void>, jeda: number): Promise<void> {
	for (let i = 1; ; i++) {
		try {
			return await kerja();
		} catch (e) {
			if (i === MAKS_COBA) throw e;
			await new Promise((r) => setTimeout(r, jeda));
		}
	}
}

/**
 * Menyalin data terbaru ke KV bila ada perubahan, dan hanya menulis kunci yang isinya berbeda
 * karena paket gratis membatasi 1.000 tulisan per hari. Galat apa pun membuat versinya tetap
 * tertinggal, sehingga peringatan muncul dan penyebaran berikutnya mengulang.
 */
export async function sebarkan(sumber: Sumber): Promise<void> {
	const { db, d1, kv, jedaUlangMs = 1100 } = sumber;
	for (let putaran = 0; putaran < MAKS_PUTARAN; putaran++) {
		// Versi dibaca sebelum datanya, jadi datanya pasti sebaru versi itu atau lebih baru.
		const versi = await versiSekarang(db);
		if (versi <= (await versiTersebar(d1))) return;

		const [baru, { results }] = await Promise.all([
			susunSnapshot(db),
			d1.prepare('SELECT kunci, sidik FROM snapshot_kunci').all<{ kunci: string; sidik: string }>()
		]);
		const lama = new Map(results.map((r) => [r.kunci, r.sidik]));
		const sidik = new Map(
			await Promise.all([...baru].map(async ([k, isi]) => [k, await sha256(isi)] as const))
		);
		const berubah = [...baru.keys()].filter((k) => lama.get(k) !== sidik.get(k));
		const hilang = [...lama.keys()].filter((k) => !baru.has(k));

		// Ditandai dulu: bila terputus di tengah jalan, kunci ini pasti ditulis ulang nanti.
		if (berubah.length + hilang.length) {
			await simpanSidik(d1, Object.fromEntries([...berubah, ...hilang].map((k) => [k, '']))).run();
		}
		const tulis = (k: string) => cobaUlang(() => kv.put(k, baru.get(k)!), jedaUlangMs);
		await Promise.all(berubah.filter((k) => k !== KUNCI_RINGKASAN).map(tulis));
		if (berubah.includes(KUNCI_RINGKASAN)) await tulis(KUNCI_RINGKASAN);
		await Promise.all(hilang.map((k) => cobaUlang(() => kv.delete(k), jedaUlangMs)));

		await d1.batch([
			simpanSidik(d1, Object.fromEntries(berubah.map((k) => [k, sidik.get(k)!]))),
			d1
				.prepare('DELETE FROM snapshot_kunci WHERE kunci IN (SELECT value FROM json_each(?1))')
				.bind(JSON.stringify(hilang)),
			d1.prepare('UPDATE snapshot_status SET selesai = max(selesai, ?1) WHERE id = 1').bind(versi)
		]);
		// Putaran berikutnya menangkap perubahan yang masuk selama penulisan tadi.
	}
}

function simpanSidik(d1: Sumber['d1'], sidik: Record<string, string>) {
	return d1
		.prepare(
			`INSERT INTO snapshot_kunci (kunci, sidik) SELECT key, value FROM json_each(?1) WHERE true
			 ON CONFLICT (kunci) DO UPDATE SET sidik = excluded.sidik`
		)
		.bind(JSON.stringify(sidik));
}

/** Membuat penyebaran berikutnya menulis ulang semua kunci, walau isinya dianggap sama. */
export async function lupakanSebaran(d1: Sumber['d1']): Promise<void> {
	await d1.batch([
		d1.prepare(`UPDATE snapshot_kunci SET sidik = ''`),
		d1.prepare('UPDATE snapshot_status SET selesai = 0 WHERE id = 1')
	]);
}

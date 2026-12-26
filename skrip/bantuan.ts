import { UKURAN_PUBLIK } from '../src/lib/foto/tutup.ts';

export function wajibEnv<K extends string>(...nama: K[]): Record<K, string> {
	const kurang = nama.filter((n) => !process.env[n]);
	if (kurang.length) {
		console.error(`Belum diisi di berkas env: ${kurang.join(', ')}`);
		process.exit(1);
	}
	return Object.fromEntries(nama.map((n) => [n, process.env[n]!])) as Record<K, string>;
}

/** Nama berkas dari database dipakai sebagai alamat di komputer, jadi bentuknya diperiksa. */
export const KUNCI_ASLI_SAH = /^asli\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.webp$/;

/** Empat versi publik satu foto: nama di cadangan, alamat di situs, dan kunci KV-nya. */
export function berkasPublik(kunci: string | null) {
	if (!kunci) return [];
	if (!/^[0-9a-f]{32}$/.test(kunci)) throw new Error('Kunci foto publik tidak dikenali.');
	return [...UKURAN_PUBLIK, 'og' as const].map((u) => ({
		nama: `publik/${kunci}/${u}.${u === 'og' ? 'jpg' : 'webp'}`,
		jalur: `/foto/${kunci}/${u}`,
		kv: u === 'og' ? `og:${kunci}` : `foto:${kunci}:${u}`
	}));
}

/** Inti galat tanpa alamat server. Koneksi Neon yang putus tidak membawa pesan apa pun. */
export function pesanGalat(e: unknown): string {
	const sebab = e instanceof Error ? (e.cause ?? e) : e;
	return sebab instanceof Error && sebab.message
		? sebab.message
		: 'tidak bisa terhubung ke Neon. Periksa internet, lalu jalankan lagi';
}

/** Menjalankan beberapa pekerjaan sekaligus. Yang gagal tidak menghentikan yang lain. */
export async function serentak(kerja: (() => Promise<void>)[], jumlah: number): Promise<string[]> {
	const gagal: string[] = [];
	const antrean = kerja.values();
	await Promise.all(
		Array.from({ length: jumlah }, async () => {
			for (const k of antrean) await k().catch((e: unknown) => gagal.push(pesanGalat(e)));
		})
	);
	return gagal;
}

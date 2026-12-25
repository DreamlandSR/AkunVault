/** Batas tiap percobaan (ms). Yang terakhir lebih longgar untuk Neon yang baru bangun. */
const BATAS_MS = [2500, 4000, 10_000];

type Ambil = (url: string, isi: RequestInit) => Promise<Response>;

/** Hanya satu SELECT yang aman diulang; menulis dua kali bisa menggandakan data. */
function bolehDiulang(badan: unknown): boolean {
	if (typeof badan !== 'string') return false;
	const { query } = JSON.parse(badan) as { query?: unknown };
	return typeof query === 'string' && /^\s*select\b/i.test(query);
}

/**
 * Fetch untuk driver Neon. Pembacaan yang macet atau putus dicoba lagi, karena gangguan DNS dan
 * jaringan biasanya hilang pada percobaan berikutnya. Jawaban galat dari Neon tidak diulang.
 */
export function buatAmbilUlang(ambil: Ambil, batas = BATAS_MS): Ambil {
	return async (url, isi) => {
		if (!bolehDiulang(isi.body)) return ambil(url, isi);
		for (let i = 0; ; i++) {
			try {
				return await ambil(url, { ...isi, signal: AbortSignal.timeout(batas[i]) });
			} catch (e) {
				if (i === batas.length - 1) throw e;
			}
		}
	};
}

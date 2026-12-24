import { DAFTAR_STATUS, type AkunPublik, type Snapshot } from './tipe.ts';

/** Data karangan untuk test dan pengukuran. Tidak pernah dipakai di produksi. */
export function buatSnapshotContoh(jumlahAkun: number, fotoPerAkun: number): Snapshot {
	const rank = ['Epic', 'Legend', 'Mythic'];
	const akun = Array.from({ length: jumlahAkun }, (_, i): AkunPublik => {
		const ml = i % 2 === 0;
		const kode = `${ml ? 'ML' : 'NTE'}-${String(Math.floor(i / 2) + 1).padStart(4, '0')}`;
		const waktu = new Date(Date.UTC(2026, 0, 1 + i)).toISOString();
		return {
			kode,
			slug: `${kode.toLowerCase()}-akun-contoh-nomor-${i + 1}`,
			nama: `Akun contoh nomor ${i + 1}`,
			game: ml ? 'mobile-legends' : 'neverness-to-everness',
			rank: ml ? rank[(i / 2) % rank.length] : null,
			harga: 100_000 + ((i * 37) % 100) * 25_000,
			status: DAFTAR_STATUS[i % 10 === 9 ? 2 : i % 10 === 8 ? 1 : 0],
			unggulan: i < 5,
			keunggulan: ['Keunggulan contoh satu', 'Keunggulan contoh dua', 'Keunggulan contoh tiga'],
			itemLangka: Array.from({ length: 8 }, (_, j) => `Item langka contoh ${i}-${j}`),
			jenisLogin: ['Google'],
			atribut: Array.from({ length: 6 }, (_, j) => ({ label: `Atribut ${j}`, nilai: `${i * j}` })),
			foto: Array.from({ length: fotoPerAkun }, (_, j) => ({
				kunci: (i * 1000 + j).toString(16).padStart(32, '0'),
				alt: `Foto contoh ${j + 1} dari akun ${kode}`,
				lebar: 1920,
				tinggi: 1080
			})),
			dibuatPada: waktu,
			diperbaruiPada: waktu
		};
	});
	return {
		versi: 1,
		game: [
			{ slug: 'mobile-legends', nama: 'Mobile Legends', rank },
			{ slug: 'neverness-to-everness', nama: 'Neverness To Everness', rank: [] }
		],
		akun
	};
}

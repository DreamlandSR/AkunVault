import { DAFTAR_STATUS, type AkunDetail, type AkunRingkas, type Ringkasan } from './tipe.ts';

/** Data karangan untuk test dan pengukuran. Tidak pernah dipakai di produksi. */
export function buatRingkasanContoh(jumlahAkun: number): Ringkasan {
	const rank = ['Epic', 'Legend', 'Mythic'];
	const akun = Array.from({ length: jumlahAkun }, (_, i): AkunRingkas => {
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
			sampul: {
				kunci: i.toString(16).padStart(32, '0'),
				alt: `Foto contoh dari akun ${kode}`,
				lebar: 1920,
				tinggi: 1080
			},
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

/** Detail untuk satu akun dari buatRingkasanContoh. */
export function buatDetailContoh({ sampul, ...a }: AkunRingkas, jumlahFoto: number): AkunDetail {
	const ml = a.game === 'mobile-legends';
	return {
		...a,
		namaGame: ml ? 'Mobile Legends' : 'Neverness To Everness',
		adaRank: ml,
		catatan: 'Catatan contoh baris satu.\nCatatan contoh baris dua.',
		jenisLogin: ml ? ['Google', 'Moonton'] : [],
		atribut: [
			{ label: 'Skin', nilai: '1.142' },
			{ label: 'Hero', nilai: null }
		],
		foto: Array.from({ length: jumlahFoto }, (_, i) => ({
			...sampul,
			kunci: (i ? String(i) : '') + sampul.kunci.slice(i ? 1 : 0),
			alt: i ? '' : sampul.alt
		}))
	};
}

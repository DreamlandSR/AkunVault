import { and, asc, desc, eq, isNotNull, isNull } from 'drizzle-orm';
import type { AkunDetail, FotoPublik, Ringkasan, TokoPublik } from '../../katalog/tipe.ts';
import { ribuan } from '../../rupiah.ts';
import {
	akun,
	akunAtribut,
	akunJenisLogin,
	foto,
	game,
	gameAtribut,
	gameJenisLogin,
	gameRank,
	pengaturan
} from '../db/skema.ts';
import type { DbUmum } from '../db/tipe.ts';

export const KUNCI_RINGKASAN = 'ringkasan:v1';
export const KUNCI_TOKO = 'toko:v1';
export const kunciAkun = (kode: string) => `akun:v1:${kode}`;

function kelompokkan<T extends { akunId: string }>(baris: T[]): Map<string, T[]> {
	const peta = new Map<string, T[]>();
	for (const b of baris) {
		const isi = peta.get(b.akunId);
		if (isi) isi.push(b);
		else peta.set(b.akunId, [b]);
	}
	return peta;
}

/**
 * Menyusun semua data untuk pembeli: kunci KV beserta isinya. Yang masuk hanya akun terbit, tidak
 * diarsipkan, dari game aktif, dan punya foto yang sudah diperiksa. Setiap kolom disebut satu per
 * satu supaya kolom baru, termasuk kunci foto asli, tidak pernah ikut tanpa sengaja.
 */
export async function susunSnapshot(db: DbUmum): Promise<Map<string, string>> {
	const tampil = and(eq(akun.terbit, true), isNull(akun.diarsipkanPada));
	const [daftar, daftarFoto, daftarAtribut, daftarLogin, daftarGame, daftarRank, [toko]] =
		await Promise.all([
			db
				.select({
					id: akun.id,
					kode: akun.kode,
					slug: akun.slug,
					nama: akun.nama,
					game: game.slug,
					gameId: akun.gameId,
					namaGame: game.nama,
					rank: gameRank.nama,
					harga: akun.harga,
					status: akun.status,
					unggulan: akun.unggulan,
					keunggulan: akun.keunggulan,
					itemLangka: akun.itemLangka,
					catatan: akun.catatan,
					dibuatPada: akun.dibuatPada,
					diperbaruiPada: akun.diperbaruiPada
				})
				.from(akun)
				.innerJoin(game, and(eq(game.id, akun.gameId), eq(game.aktif, true)))
				.leftJoin(gameRank, eq(gameRank.id, akun.rankId))
				.where(tampil)
				.orderBy(desc(akun.dibuatPada), asc(akun.kode)),
			db
				.select({
					akunId: foto.akunId,
					kunci: foto.kunciPublik,
					alt: foto.teksAlt,
					lebar: foto.lebar,
					tinggi: foto.tinggi
				})
				.from(foto)
				.innerJoin(akun, eq(akun.id, foto.akunId))
				.where(and(tampil, isNotNull(foto.diperiksaPada), isNotNull(foto.kunciPublik)))
				.orderBy(desc(foto.sampul), asc(foto.urutan), asc(foto.id)),
			db
				.select({
					akunId: akun.id,
					label: gameAtribut.label,
					tipe: gameAtribut.tipe,
					nilai: akunAtribut.nilai
				})
				.from(akun)
				.innerJoin(gameAtribut, eq(gameAtribut.gameId, akun.gameId))
				// Yang belum diisi tetap ikut, supaya pembeli tahu informasinya belum dicantumkan.
				.leftJoin(
					akunAtribut,
					and(eq(akunAtribut.akunId, akun.id), eq(akunAtribut.atributId, gameAtribut.id))
				)
				.where(tampil)
				.orderBy(asc(gameAtribut.urutan), asc(gameAtribut.label)),
			db
				.select({ akunId: akunJenisLogin.akunId, nama: gameJenisLogin.nama })
				.from(akunJenisLogin)
				.innerJoin(akun, eq(akun.id, akunJenisLogin.akunId))
				.innerJoin(gameJenisLogin, eq(gameJenisLogin.id, akunJenisLogin.jenisLoginId))
				.where(tampil)
				.orderBy(asc(gameJenisLogin.nama)),
			db
				.select({ id: game.id, slug: game.slug, nama: game.nama })
				.from(game)
				.where(eq(game.aktif, true))
				.orderBy(asc(game.urutan), asc(game.nama)),
			db
				.select({ gameId: gameRank.gameId, nama: gameRank.nama })
				.from(gameRank)
				.orderBy(asc(gameRank.urutan)),
			db
				.select({
					nomorWa: pengaturan.nomorWa,
					jamBuka: pengaturan.jamBuka,
					jamTutup: pengaturan.jamTutup,
					caraLangsung: pengaturan.caraLangsung,
					caraRekber: pengaturan.caraRekber,
					garansi: pengaturan.garansi,
					privasi: pengaturan.privasi,
					caraLangsungEn: pengaturan.caraLangsungEn,
					caraRekberEn: pengaturan.caraRekberEn,
					garansiEn: pengaturan.garansiEn,
					privasiEn: pengaturan.privasiEn
				})
				.from(pengaturan)
		]);
	if (!toko) throw new Error('Baris pengaturan belum ada. Jalankan npm run db:migrasi.');

	const fotoAkun = kelompokkan(daftarFoto);
	const atributAkun = kelompokkan(daftarAtribut);
	const loginAkun = kelompokkan(daftarLogin);

	const hasil = new Map<string, string>();
	const ringkasan: Ringkasan = { versi: 1, game: [], akun: [] };
	for (const { id, gameId, namaGame, catatan, dibuatPada, diperbaruiPada, ...a } of daftar) {
		const fotoPublik = (fotoAkun.get(id) ?? []).flatMap(({ kunci, alt, lebar, tinggi }) =>
			kunci ? [{ kunci, alt, lebar, tinggi } satisfies FotoPublik] : []
		);
		if (!fotoPublik.length) continue;
		const umum = {
			...a,
			dibuatPada: dibuatPada.toISOString(),
			diperbaruiPada: diperbaruiPada.toISOString()
		};
		ringkasan.akun.push({ ...umum, sampul: fotoPublik[0] });
		const detail: AkunDetail = {
			...umum,
			namaGame,
			adaRank: daftarRank.some((r) => r.gameId === gameId),
			catatan,
			jenisLogin: (loginAkun.get(id) ?? []).map((l) => l.nama),
			atribut: (atributAkun.get(id) ?? []).map(({ label, tipe, nilai }) => ({
				label,
				nilai: nilai !== null && tipe === 'angka' ? ribuan(Number(nilai)) : nilai
			})),
			foto: fotoPublik
		};
		hasil.set(kunciAkun(a.kode), JSON.stringify(detail));
	}
	const adaAkun = new Set(ringkasan.akun.map((a) => a.game));
	ringkasan.game = daftarGame
		.filter((g) => adaAkun.has(g.slug))
		.map(({ id, slug, nama }) => ({
			slug,
			nama,
			rank: daftarRank.filter((r) => r.gameId === id).map((r) => r.nama)
		}));

	hasil.set(KUNCI_TOKO, JSON.stringify(toko satisfies TokoPublik));
	// Terakhir, supaya katalog tidak menunjuk ke detail yang belum tertulis.
	hasil.set(KUNCI_RINGKASAN, JSON.stringify(ringkasan));
	return hasil;
}

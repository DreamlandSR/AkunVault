import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import * as skema from './skema.ts';

const GAME_AWAL = [
	{
		nama: 'Mobile Legends',
		slug: 'mobile-legends',
		awalanKode: 'ML',
		rank: [
			'Warrior',
			'Elite',
			'Master',
			'Grandmaster',
			'Epic',
			'Legend',
			'Mythic',
			'Mythical Honor',
			'Mythical Glory',
			'Mythical Immortal'
		],
		atribut: ['Skin', 'Hero'],
		jenisLogin: ['Moonton', 'Google', 'Facebook', 'Apple', 'TikTok']
	},
	{
		// Jenis login sengaja kosong: dilengkapi admin sesuai game sebenarnya.
		nama: 'Neverness To Everness',
		slug: 'neverness-to-everness',
		awalanKode: 'NTE',
		rank: [],
		atribut: ['Karakter', 'Level'],
		jenisLogin: []
	}
];

/**
 * Mengisi dua game bawaan dan baris pengaturan. Aman dijalankan berulang:
 * game yang sudah ada tidak disentuh, sehingga perubahan admin tidak tertimpa.
 */
export async function isiDataAwal<H extends PgQueryResultHKT>(
	db: PgDatabase<H, typeof skema>
): Promise<string[]> {
	return db.transaction(async (tx) => {
		await tx.insert(skema.pengaturan).values({ id: 1 }).onConflictDoNothing();
		const ditambahkan: string[] = [];
		for (const [urutan, g] of GAME_AWAL.entries()) {
			const [baru] = await tx
				.insert(skema.game)
				.values({ nama: g.nama, slug: g.slug, awalanKode: g.awalanKode, urutan })
				.onConflictDoNothing()
				.returning({ id: skema.game.id });
			if (!baru) continue;
			ditambahkan.push(g.nama);
			const gameId = baru.id;
			if (g.rank.length)
				await tx
					.insert(skema.gameRank)
					.values(g.rank.map((nama, i) => ({ gameId, nama, urutan: i })));
			await tx
				.insert(skema.gameAtribut)
				.values(
					g.atribut.map((label, i) => ({ gameId, label, tipe: 'angka' as const, urutan: i }))
				);
			if (g.jenisLogin.length)
				await tx
					.insert(skema.gameJenisLogin)
					.values(g.jenisLogin.map((nama) => ({ gameId, nama })));
		}
		return ditambahkan;
	});
}

import * as v from 'valibot';
import { rapikanNomorWa } from '../../nomor-wa.ts';
import { pengaturan } from '../db/skema.ts';
import type { DbUmum } from '../db/tipe.ts';

export const MAKS_TEKS = 5000;

const jam = v.pipe(v.string(), v.regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Isi jam, misalnya 07:00.'));
const teks = v.pipe(
	v.string(),
	v.transform((t) => t.replace(/\r\n?/g, '\n').trim()),
	v.maxLength(MAKS_TEKS, `Maksimal ${MAKS_TEKS} karakter.`)
);

export const IsianPengaturan = v.pipe(
	v.object({
		nomorWa: v.pipe(
			v.string(),
			v.transform(rapikanNomorWa),
			v.string('Isi nomor HP Indonesia yang aktif di WhatsApp, misalnya 0812 0000 0000.')
		),
		jamBuka: jam,
		jamTutup: jam,
		caraLangsung: teks,
		caraRekber: teks,
		garansi: teks,
		privasi: teks,
		caraLangsungEn: teks,
		caraRekberEn: teks,
		garansiEn: teks,
		privasiEn: teks
	}),
	v.forward(
		v.partialCheck(
			[['jamBuka'], ['jamTutup']],
			(i) => i.jamBuka !== i.jamTutup,
			'Jam tutup harus berbeda dari jam buka.'
		),
		['jamTutup']
	)
);

export async function bacaPengaturan(db: DbUmum) {
	const [isi] = await db.select().from(pengaturan);
	if (!isi) throw new Error('Baris pengaturan belum ada. Jalankan npm run db:migrasi.');
	return isi;
}

export async function simpanPengaturan(
	db: DbUmum,
	isian: v.InferOutput<typeof IsianPengaturan>
): Promise<void> {
	await db
		.insert(pengaturan)
		.values({ id: 1, ...isian })
		.onConflictDoUpdate({ target: pengaturan.id, set: isian });
}

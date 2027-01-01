import { fail } from '@sveltejs/kit';
import * as v from 'valibot';
import { nomorWaLokal } from '#lib/nomor-wa.ts';
import { wajibAdmin } from '#lib/server/auth/penjaga.ts';
import {
	bacaPengaturan,
	IsianPengaturan,
	MAKS_TEKS,
	simpanPengaturan
} from '#lib/server/kelola/pengaturan.ts';
import { ambilDb } from '#lib/server/koneksi.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	wajibAdmin(locals);
	const isi = await bacaPengaturan(ambilDb());
	return {
		maksTeks: MAKS_TEKS,
		isi: { ...isi, nomorWa: isi.nomorWa ? nomorWaLokal(isi.nomorWa) : '' }
	};
};

type Kolom = keyof v.InferInput<typeof IsianPengaturan>;

export const actions: Actions = {
	default: async ({ request, locals }) => {
		wajibAdmin(locals);
		const data = await request.formData();
		const teks = (n: Kolom) => {
			const nilai = data.get(n);
			return typeof nilai === 'string' ? nilai : '';
		};
		const mentah = {
			nomorWa: teks('nomorWa'),
			jamBuka: teks('jamBuka'),
			jamTutup: teks('jamTutup'),
			caraLangsung: teks('caraLangsung'),
			caraRekber: teks('caraRekber'),
			garansi: teks('garansi'),
			privasi: teks('privasi'),
			caraLangsungEn: teks('caraLangsungEn'),
			caraRekberEn: teks('caraRekberEn'),
			garansiEn: teks('garansiEn'),
			privasiEn: teks('privasiEn')
		};
		const isian = v.safeParse(IsianPengaturan, mentah);
		if (!isian.success) {
			const nested = v.flatten<typeof IsianPengaturan>(isian.issues).nested ?? {};
			const galat: Partial<Record<Kolom, string>> = {};
			for (const k of Object.keys(mentah) as Kolom[]) if (nested[k]) galat[k] = nested[k][0];
			return fail(400, { galat, isi: mentah });
		}
		await simpanPengaturan(ambilDb(), isian.output);
		return { sukses: true };
	}
};

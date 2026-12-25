import { error } from '@sveltejs/kit';
import * as v from 'valibot';

export const Id = v.pipe(v.string(), v.uuid());

/** Huruf besar dan kecil dianggap sama oleh database, jadi disamakan juga di kunci berkas. */
export function periksaIdFoto(params: { id: string; fotoId: string }) {
	if (!v.is(Id, params.id) || !v.is(Id, params.fotoId)) error(404, 'Foto tidak ditemukan.');
	return { id: params.id.toLowerCase(), fotoId: params.fotoId.toLowerCase() };
}

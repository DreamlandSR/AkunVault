import { expect, it } from 'vitest';
import { kodeDariSlug } from './alamat.ts';

it.each([
	['ml-0012-nama-akun', 'ML-0012'],
	['ml-0012', 'ML-0012'],
	['ML-0012-Nama', 'ML-0012'],
	['nte-12345-2-akun', 'NTE-12345'],
	['ml-0012nama', null],
	['nama-akun', null],
	['akun:v1:ML-0012', null],
	['', null]
])('kodeDariSlug(%j)', (slug, kode) => {
	expect(kodeDariSlug(slug)).toBe(kode);
});

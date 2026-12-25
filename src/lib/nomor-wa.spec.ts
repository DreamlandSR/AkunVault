import { describe, expect, it } from 'vitest';
import { nomorWaLokal, rapikanNomorWa } from './nomor-wa.ts';

describe('nomor WhatsApp', () => {
	it.each([
		'081200000000',
		'0812-0000-0000',
		'+62 812 0000 0000',
		'6281200000000',
		'+62 (0)812-0000-0000',
		' 81200000000 '
	])('menyimpan %s sebagai 628…', (isian) => {
		expect(rapikanNomorWa(isian)).toBe('6281200000000');
	});

	it.each(['', '0812', '021 555 0000', '+1 812 0000 0000', '08120000000000000', '0812abc00000'])(
		'menolak "%s"',
		(isian) => {
			expect(rapikanNomorWa(isian)).toBeNull();
		}
	);

	it('ditampilkan kembali dengan awalan 0', () => {
		expect(nomorWaLokal('6281200000000')).toBe('081200000000');
	});
});

import { describe, expect, it } from 'vitest';
import { dalamJamBalas, tautanWa } from './whatsapp.ts';

describe('tautanWa', () => {
	const isi = {
		nomor: '6280000000000',
		kode: 'ML-0012',
		nama: 'Sultan & Kagura #1 + 100% "asli"',
		cara: 'Rekber',
		tautan: 'https://contoh.test/akun/ml-0012-sultan'
	} as const;

	it('memuat kode, nama, cara transaksi, dan tautan secara utuh', () => {
		const url = new URL(tautanWa(isi));
		expect(url.origin + url.pathname).toBe('https://wa.me/6280000000000');
		expect([...url.searchParams.keys()]).toEqual(['text']);
		expect(url.searchParams.get('text')).toBe(
			'Halo, saya mau tanya akun ML-0012 (Sultan & Kagura #1 + 100% "asli"). Cara transaksi: Rekber. https://contoh.test/akun/ml-0012-sultan'
		);
	});
});

describe('dalamJamBalas', () => {
	const wib = (jam: string) => new Date(`2026-01-01T${jam}:00+07:00`);

	it.each([
		['06:59', false],
		['07:00', true],
		['21:59', true],
		['22:00', false],
		['00:00', false]
	])('07:00 sampai 22:00, pukul %s', (jam, hasil) => {
		expect(dalamJamBalas('07:00', '22:00', wib(jam))).toBe(hasil);
	});

	it.each([
		['19:59', false],
		['20:00', true],
		['00:00', true],
		['02:00', false]
	])('20:00 sampai 02:00, pukul %s', (jam, hasil) => {
		expect(dalamJamBalas('20:00', '02:00', wib(jam))).toBe(hasil);
	});
});

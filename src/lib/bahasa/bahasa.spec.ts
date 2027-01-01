import { describe, expect, it } from 'vitest';
import { bacaHarga, bacaSaringan, sebutSaringan } from '../katalog/saring.ts';
import { tulisTanggalPanjang } from '../katalog/label.ts';
import { rupiah, tulisAngka } from '../rupiah.ts';
import { tautanWa } from '../whatsapp.ts';
import { alihBahasa, bahasaDari } from './bahasa.ts';

describe('alamat', () => {
	it.each([
		['/', 'id'],
		['/en', 'en'],
		['/en/katalog', 'en'],
		['/enak', 'id'],
		['/akun/en', 'id'],
		['/admin', 'id']
	])('%s berbahasa %s', (jalur, bahasa) => expect(bahasaDari(jalur)).toBe(bahasa));

	it.each([
		['/', '/en'],
		['/katalog', '/en/katalog'],
		['/?a=1', '/en?a=1'],
		['/katalog?game=ml&hal=2', '/en/katalog?game=ml&hal=2']
	])('%s berpasangan dengan %s', (indonesia, inggris) => {
		for (const jalur of [indonesia, inggris]) {
			expect(alihBahasa(jalur, 'en')).toBe(inggris);
			expect(alihBahasa(jalur, 'id')).toBe(indonesia);
		}
	});
});

describe('isi versi Inggris', () => {
	it('menulis harga, angka, dan tanggal cara Inggris', () => {
		expect(rupiah(1_250_000, 'en')).toBe('Rp\u00a01,250,000');
		expect(tulisAngka('1.142', 'en')).toBe('1,142');
		expect(tulisAngka('1.142', 'id')).toBe('1.142');
		expect(tulisAngka('Versi 1.2', 'en')).toBe('Versi 1.2');
		expect(tulisTanggalPanjang('2026-12-26T00:00:00Z', 'en')).toBe('26 December 2026');
	});

	it('membaca harga dengan kedua pemisah, tetapi tidak menebak yang meragukan', () => {
		expect(bacaHarga('1,500,000')).toBe(1_500_000);
		expect(bacaHarga('Rp 1,500,000')).toBe(1_500_000);
		expect(bacaHarga('1.500.000')).toBe(1_500_000);
		expect(bacaHarga('1,5')).toBeNull();
		expect(bacaHarga('1,500.50')).toBeNull();
	});

	it('menyebut saringan dan pesan WhatsApp', () => {
		const s = bacaSaringan(new URLSearchParams('min=500000&status=terjual'));
		expect(sebutSaringan(s, undefined, 'en')).toEqual([
			'Price from Rp\u00a0500,000',
			'Status Sold'
		]);
		const url = new URL(
			tautanWa({
				nomor: '6280000000000',
				kode: 'ML-0012',
				nama: 'Sultan',
				cara: 'Rekber',
				tautan: 'https://contoh.test/en/akun/ml-0012',
				bahasa: 'en'
			})
		);
		expect(url.searchParams.get('text')).toBe(
			'Hi, I would like to ask about account ML-0012 (Sultan). Payment: Middleman. https://contoh.test/en/akun/ml-0012'
		);
	});
});

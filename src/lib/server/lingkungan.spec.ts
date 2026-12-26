import { expect, it } from 'vitest';
import { adalahStaging, alamatUtama } from './lingkungan.ts';

it.each([
	['akunvault-staging.contoh.workers.dev', true],
	['abc123-akunvault-staging.contoh.workers.dev', true],
	['akunvault.contoh.workers.dev', false],
	['akunvault.com', false],
	['localhost', false]
])('adalahStaging(%s)', (host, hasil) => {
	expect(adalahStaging(host)).toBe(hasil);
});

it.each([
	['https://akunvault.shop/katalog', null],
	['http://akunvault.shop/katalog?q=a', 'https://akunvault.shop/katalog?q=a'],
	['https://www.akunvault.shop/', 'https://akunvault.shop/'],
	['http://www.akunvault.shop//situs-lain.test', 'https://akunvault.shop//situs-lain.test'],
	['http://localhost:5173/', null],
	['https://akunvault-staging.contoh.workers.dev/', null],
	['https://akunvault.shop.situs-lain.test/', null]
])('alamatUtama(%s)', (alamat, hasil) => {
	expect(alamatUtama(new URL(alamat))).toBe(hasil);
});

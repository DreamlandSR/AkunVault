import { expect, test } from '@playwright/test';
import { alamat } from './keadaan.ts';
import { pantau } from './periksa.ts';

pantau();

const TOKO = alamat('unggulan');

test('kunjungan dan klik dikirim sekali, hanya berisi kode dan jenisnya', async ({
	page,
	context
}) => {
	const kiriman: { isi: string | null; status?: number }[] = [];
	page.on('requestfinished', async (r) => {
		if (!r.url().endsWith('/api/hitung')) return;
		kiriman.push({ isi: r.postData(), status: (await r.response())?.status() });
	});
	await context.route('https://wa.me/**', (r) => r.fulfill({ body: 'WhatsApp' }));

	await page.goto(`${TOKO}/katalog`);
	await page.goto(`${TOKO}/akun/nte-0014`);
	await expect
		.poll(() => kiriman)
		.toEqual([{ isi: '{"kode":"NTE-0014","jenis":"kunjungan"}', status: 204 }]);
	// Membuka foto dan mengganti pilihan bukan kunjungan baru.
	await page.getByLabel('Rekber').check();
	await page.getByRole('link', { name: /^Perbesar foto 1/ }).click();
	await page.getByRole('button', { name: 'Tutup' }).click();
	await page.locator('.tombol:visible').click();
	await expect
		.poll(() => kiriman)
		.toEqual([
			{ isi: '{"kode":"NTE-0014","jenis":"kunjungan"}', status: 204 },
			{ isi: '{"kode":"NTE-0014","jenis":"klik_wa"}', status: 204 }
		]);
});

test('kiriman yang tidak sah ditolak', async ({ request }) => {
	const kirim = async (data: unknown, origin = TOKO) =>
		(await request.post(`${TOKO}/api/hitung`, { data, headers: { origin } })).status();
	const sah = { kode: 'NTE-0014', jenis: 'kunjungan' };
	expect(await kirim(sah)).toBe(204);
	expect(await kirim(sah, 'https://situs-lain.test')).toBe(403);
	expect(await kirim({ ...sah, jenis: 'lain' })).toBe(400);
	expect(await kirim({ ...sah, kode: "x' OR 1" })).toBe(400);
	expect(await kirim({ ...sah, isi: 'x'.repeat(300) })).toBe(400);
});

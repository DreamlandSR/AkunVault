import { expect, test } from '@playwright/test';
import { alamat } from './keadaan.ts';
import { pantau, periksaTampilan } from './periksa.ts';

pantau();

const TOKO = alamat('unggulan');
const AKUN = '/akun/nte-0014-akun-contoh-nomor-28';
/** Kata yang hanya ada di teks situs versi Indonesia, bukan di tulisan penjual contoh. */
const INDONESIA =
	/\b(yang|dan|atau|untuk|dengan|lewat|belum|semua|lihat|tanya|harga|cara|penjual|foto|saring|urutkan|terbaru|tersedia|dipesan|terjual|halaman|kembali|bagikan|diperbarui)\b/i;

for (const k of ['unggulan', 'kosong'] as const)
	for (const jalur of ['/en', '/en/katalog', '/en/cara-beli', '/en/privasi', `/en${AKUN}`]) {
		if (k === 'kosong' && jalur.includes('/akun/')) continue;
		test(`${jalur} (${k}): Inggris seluruhnya, lolos axe`, async ({ page }) => {
			await page.goto(alamat(k) + jalur);
			await expect(page.locator('html')).toHaveAttribute('lang', 'en');
			await periksaTampilan(page);
			const teks = await page.evaluate(() => {
				// Tulisan penjual dan tautan ke versi Indonesia ditandai lang="id".
				document.querySelectorAll('[lang=id]').forEach((e) => e.remove());
				const atribut = [...document.querySelectorAll('[aria-label], [placeholder]')].map(
					(e) => `${e.getAttribute('aria-label') ?? ''} ${e.getAttribute('placeholder') ?? ''}`
				);
				return [document.title, document.body.innerText, ...atribut].join('\n');
			});
			expect(
				teks.replace(/Foto contoh dari akun|dengan na\S*/g, '').match(INDONESIA)?.[0]
			).toBeUndefined();
		});
	}

test('pengalih membuka halaman yang sama beserta saringannya, bolak-balik', async ({ page }) => {
	await page.goto(`${TOKO}/katalog?game=mobile-legends&urut=termurah`);
	await page.getByRole('link', { name: 'EN, English version' }).click();
	await expect(page).toHaveURL(`${TOKO}/en/katalog?game=mobile-legends&urut=termurah`);
	await expect(page.locator('html')).toHaveAttribute('lang', 'en');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Catalog');
	await expect(page.getByText('Game Mobile Legends.')).toBeVisible();
	await page.getByRole('link', { name: 'ID, versi bahasa Indonesia' }).click();
	await expect(page).toHaveURL(`${TOKO}/katalog?game=mobile-legends&urut=termurah`);
	await expect(page.locator('html')).toHaveAttribute('lang', 'id');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Katalog');
});

test('bahasa bertahan dari beranda sampai WhatsApp', async ({ page }) => {
	await page.goto(`${TOKO}/en`);
	await page.getByRole('searchbox').fill('nte-0014');
	await page.getByRole('searchbox').press('Enter');
	await expect(page).toHaveURL(`${TOKO}/en/katalog?q=nte-0014`);
	await page.getByRole('link', { name: 'Akun contoh nomor 28' }).click();
	await expect(page).toHaveURL(`${TOKO}/en${AKUN}`);
	await expect(page.locator('.label .harga')).toHaveText(/125,000,000/);
	await expect(page.locator('.fakta')).toContainText('28 January 2026');
	await expect(page.locator('.beli')).toContainText('07:00–22:00 WIB (GMT+7)');
	const wa = new URL((await page.locator('.tombol:visible').getAttribute('href'))!);
	expect(wa.searchParams.get('text')).toBe(
		`Hi, I would like to ask about account NTE-0014 (Akun contoh nomor 28). Payment: Direct. ${TOKO}/en${AKUN}`
	);
	// Tombolnya satu baris, juga di bilah bawah HP.
	const tombol = page.locator('.tombol:visible');
	await expect(tombol).toHaveText(/Ask the seller/);
	expect((await tombol.boundingBox())!.height).toBeLessThanOrEqual(46);
	await page.getByRole('link', { name: 'Back to catalog' }).click();
	await expect(page).toHaveURL(`${TOKO}/en/katalog?q=nte-0014`);
});

test('galeri layar penuh berbahasa Inggris', async ({ page }) => {
	await page.goto(`${TOKO}/en/akun/ml-0002-akun-contoh-nomor-3`);
	await page.getByRole('link', { name: /^Enlarge photo 1/ }).click();
	const galeri = page.getByRole('dialog', { name: 'Photos of account ML-0002' });
	await expect(galeri).toContainText('1 of 4');
	await galeri.getByRole('button', { name: 'Close' }).click();
	await expect(galeri).toHaveCount(0);
});

test('tautan lama dialihkan tanpa mengganti bahasa, dan alamat salah dijelaskan', async ({
	request
}) => {
	const lama = await request.get(`${TOKO}/en/akun/nte-0014`, { maxRedirects: 0 });
	expect(lama.status()).toBe(307);
	expect(new URL(lama.headers().location, `${TOKO}/en/akun/nte-0014`).href).toBe(
		`${TOKO}/en${AKUN}`
	);
	const salah = await request.get(`${TOKO}/en/tidak-ada`);
	expect(salah.status()).toBe(404);
	const html = await salah.text();
	expect(html).toContain('<html lang="en">');
	expect(html).toContain('Page not found');
	expect(await (await request.get(`${TOKO}/tidak-ada`)).text()).toContain(
		'Halaman tidak ditemukan'
	);
});

test('mesin pencari menemukan pasangan bahasanya', async ({ request }) => {
	for (const jalur of [AKUN, `/en${AKUN}`]) {
		const html = await (await request.get(TOKO + jalur)).text();
		expect(html).toContain(`<link rel="canonical" href="${TOKO}${jalur}"`);
		expect(html).toContain(`hreflang="en" href="${TOKO}/en${AKUN}"`);
		expect(html).toContain(`hreflang="id" href="${TOKO}${AKUN}"`);
	}
	expect(await (await request.get(`${TOKO}/sitemap.xml`)).text()).toContain(
		`<loc>${TOKO}/en${AKUN}</loc>`
	);
});

test('tulisan penjual memakai versi Inggris bila ada, selain itu Indonesia', async ({ page }) => {
	await page.goto(`${TOKO}/en/cara-beli`);
	const langkah = page.locator('.dokumen ol');
	await expect(langkah.nth(0).locator('li')).toHaveText(['Direct step one', 'Direct step two']);
	await expect(langkah.nth(0)).toHaveAttribute('lang', 'en');
	await expect(langkah.nth(1)).toHaveText('Langkah rekber satu');
	await expect(langkah.nth(1)).toHaveAttribute('lang', 'id');
	await expect(page.getByText('Sample warranty.')).toBeVisible();
	await expect(page.getByText('only available in Indonesian')).toBeVisible();
	await page.goto(`${TOKO}/en`);
	await expect(page.locator('#cara-beli')).toContainText('Warranty: Sample warranty.');
	await page.goto(`${TOKO}/en/privasi`);
	await expect(page.getByText('Tambahan privasi contoh.')).toHaveAttribute('lang', 'id');
	await page.goto(`${TOKO}/cara-beli`);
	await expect(page.getByText('Garansi contoh baris satu.')).toBeVisible();
	await expect(page.getByText('Sample warranty.')).toHaveCount(0);
});

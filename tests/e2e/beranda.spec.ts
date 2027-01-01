import { expect, test, type Page } from '@playwright/test';
import { alamat, KEADAAN, type Keadaan } from './keadaan.ts';
import { pantau, periksaTampilan } from './periksa.ts';

pantau();

const buka = (page: Page, k: Keadaan) => page.goto(alamat(k));
const nama = (page: Page) => page.locator('article :is(h2, h3)').allInnerTexts();

for (const k of Object.keys(KEADAAN) as Keadaan[]) {
	test(`${k}: lolos axe dan tidak melebar`, async ({ page }) => {
		await buka(page, k);
		await periksaTampilan(page);
	});
}

test('unggulan tampil lebih dulu, lengkap dengan harga dan status', async ({ page }) => {
	await buka(page, 'unggulan');
	const kartu = page.locator('article');
	await expect(kartu).toHaveCount(5);
	await expect(kartu.nth(0)).toContainText('ML-0002');
	await expect(kartu.nth(0)).toContainText('Rp 1.000.000.000');
	await expect(kartu.nth(0)).toContainText('Tersedia');
	await expect(kartu.nth(1)).toContainText('ML-0001');
	await expect(kartu.nth(2)).toContainText('NTE-0001');
	await expect(kartu.nth(2)).toContainText('Dipesan');
	await expect(page.getByText('Terjual')).toHaveCount(0);
	await expect(page.locator('footer')).toContainText('pukul 07.00–22.00 WIB');
	await expect(page.locator('#cara-beli')).toContainText('Garansi contoh baris satu.');
});

test('foto utama dan harganya terlihat tanpa menggulir', async ({ page }) => {
	await buka(page, 'unggulan');
	const utama = page.locator('article').first();
	await expect(utama.locator('img')).toBeInViewport({ ratio: 1 });
	await expect(utama.locator('.harga')).toBeInViewport({ ratio: 1 });
	// Tidak dipotong: foto tegak pun tetap dalam bingkai 2:1.
	const kotak = (await utama.locator('img').boundingBox())!;
	expect(kotak.width / kotak.height).toBeCloseTo(2, 1);
});

test('tanpa unggulan: akun terbaru yang tersedia', async ({ page }) => {
	await buka(page, 'tanpa-unggulan');
	expect(await nama(page)).toEqual([12, 11, 8, 7, 6].map((n) => `Akun contoh nomor ${n}`));
	await expect(page.locator('footer')).not.toContainText('pukul');
	await expect(page.locator('#cara-beli')).toContainText('belum diisi oleh penjual');
});

test('kosong: menyebut keadaannya dan memberi satu aksi', async ({ page }) => {
	await buka(page, 'kosong');
	await expect(page.getByRole('heading', { name: 'Belum ada akun yang dijual' })).toBeVisible();
	await expect(page.getByRole('navigation', { name: 'Pilih game' })).toHaveCount(0);
	await page.getByRole('link', { name: 'Baca cara beli', exact: true }).click();
	await expect(page).toHaveURL(/\/cara-beli$/);
});

test('pencarian, pilihan game, dan kartu menuju alamat yang benar', async ({ page }) => {
	const kembali = async () => {
		await page.goBack();
		// Alamat berganti sebelum isinya, dan katalog juga berisi daftar akun: tunggu judul beranda.
		await expect(page).toHaveURL(`${alamat('unggulan')}/`);
		await expect(page.getByRole('heading', { level: 1 })).toHaveText('Akun game yang dijual');
	};
	await buka(page, 'unggulan');
	await page.getByRole('link', { name: 'Mobile Legends' }).click();
	await expect(page).toHaveURL(/\/katalog\?game=mobile-legends$/);
	await kembali();
	await page.getByRole('searchbox', { name: 'Cari akun' }).fill('item langka');
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/\/katalog\?q=item\+langka$/);
	await kembali();
	await page.locator('article img').first().click();
	await expect(page).toHaveURL(/\/akun\/ml-0002-/);
	await kembali();
	// Seluruh kotak bisa ditekan, bukan hanya namanya.
	await page
		.locator('article')
		.nth(1)
		.click({ position: { x: 20, y: 20 } });
	await expect(page).toHaveURL(/\/akun\/ml-0001-/);
});

test('keyboard: tautan lewati, lalu tiap kartu hanya sekali per tujuan', async ({ page }) => {
	await buka(page, 'unggulan');
	await page.keyboard.press('Tab');
	const lewati = page.getByRole('link', { name: 'Langsung ke isi' });
	await expect(lewati).toBeFocused();
	await expect(lewati).toBeInViewport();
	await page.keyboard.press('Enter');
	await expect(page.locator('main')).toBeFocused();
	await page.keyboard.press('Tab');
	await expect(page.getByRole('link', { name: 'Semua', exact: true })).toBeFocused();
	for (let i = 0; i < 3; i++) await page.keyboard.press('Tab');
	await expect(page.locator('article h2 a').first()).toBeFocused();
});

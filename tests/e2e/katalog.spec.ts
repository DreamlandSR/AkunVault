import { expect, test, type Page } from '@playwright/test';
import { alamat } from './keadaan.ts';
import { pantau, periksaTampilan } from './periksa.ts';

pantau();

const KATALOG = `${alamat('unggulan')}/katalog`;
const diHp = () => test.info().project.name === 'hp';
/** Tabel di desktop, daftar ringkas di HP; hanya satu yang tampil. */
const baris = (page: Page) => page.locator('.banding tbody tr:visible, .baris:visible');
const jumlah = (page: Page) => page.getByRole('status');

async function buka(page: Page, query = '') {
	await page.goto(KATALOG + query);
	const tombol = page.getByRole('button', { name: /^Saring dan urutkan/ });
	if (diHp()) await tombol.click();
	else await expect(tombol).toBeHidden();
}

for (const [nama, query] of [
	['bawaan', ''],
	['semua status', '?status=semua'],
	['tanpa hasil', '?q=tidakadayangsepertiini&maks=salah']
]) {
	test(`${nama}: lolos axe dan tidak melebar`, async ({ page }) => {
		await buka(page, query);
		await periksaTampilan(page);
	});
}

test('saringan masuk ke URL, bisa digabung, dan tombol kembali berfungsi', async ({ page }) => {
	await buka(page);
	await expect(jumlah(page)).toHaveText('27 akun');
	await expect(page.getByLabel('Rank')).toBeDisabled();

	await page.getByLabel('Game').focus();
	await page.getByLabel('Game').selectOption('Mobile Legends');
	await expect(page).toHaveURL(/\/katalog\?game=mobile-legends$/);
	await expect(page.getByLabel('Game')).toBeFocused();
	await page.getByLabel('Rank').selectOption('Mythic');
	await expect(page).toHaveURL(/game=mobile-legends&rank=Mythic$/);
	await expect(jumlah(page)).toHaveText('5 akun');
	await page.getByLabel('Harga sampai').fill('1.500.000');
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/game=mobile-legends&maks=1500000&rank=Mythic$/);
	await page.getByLabel('Urutkan', { exact: true }).selectOption('Harga terendah');
	await expect(page).toHaveURL(/&urut=termurah$/);

	await page.reload();
	await expect(page.getByText('Game Mobile Legends, Harga sampai Rp 1.500.000')).toBeVisible();
	await page.goBack();
	await page.goBack();
	await expect(page).toHaveURL(/game=mobile-legends&rank=Mythic$/);
	await expect(jumlah(page)).toHaveText('5 akun');
	await page.goBack();
	await expect(page).toHaveURL(/\?game=mobile-legends$/);
	if (!(await page.getByLabel('Rank').isVisible()))
		await page.getByRole('button', { name: /^Saring/ }).click();
	await expect(page.getByLabel('Rank')).toHaveValue('');
});

test('mengganti game menghapus rank, pencarian tetap dipakai', async ({ page }) => {
	await buka(page, '?q=contoh&game=mobile-legends&rank=Epic');
	await expect(page.getByRole('searchbox')).toHaveValue('contoh');
	await page.getByLabel('Game').selectOption('Neverness To Everness');
	await expect(page).toHaveURL(/\?q=contoh&game=neverness-to-everness$/);
	await expect(page.getByLabel('Rank')).toBeDisabled();
});

test('akun terjual hanya muncul lewat saringan status', async ({ page }) => {
	await buka(page);
	await expect(baris(page).filter({ hasText: 'Terjual' })).toHaveCount(0);
	await page.getByLabel('Status').selectOption('Terjual');
	await expect(page).toHaveURL(/\?status=terjual$/);
	await expect(baris(page)).toHaveCount(3);
	await expect(baris(page).locator('img.foto-terjual')).toHaveCount(3);
});

test('hasil kosong menyebut saringan dan bisa dihapus', async ({ page }) => {
	await buka(page, '?q=naga&game=mobile-legends&min=5');
	const kosong = page.locator('.kosong');
	await expect(kosong).toContainText('Tidak ada akun yang cocok');
	await expect(kosong).toContainText('Pencarian "naga", Game Mobile Legends, Harga mulai Rp 5');
	await kosong.getByRole('link', { name: 'Hapus semua saringan' }).click();
	await expect(page).toHaveURL(/\/katalog$/);
	await expect(jumlah(page)).toHaveText('27 akun');
	await expect(page.getByRole('searchbox')).toHaveValue('');
});

test('harga yang tidak terbaca diberi tahu, tidak diabaikan diam-diam', async ({ page }) => {
	await buka(page);
	await page.getByLabel('Harga dari').fill('1,5jt');
	await page.keyboard.press('Tab');
	await expect(page.getByText('Tulis angka saja, misalnya 500000.')).toBeVisible();
	await expect(page.getByLabel('Harga dari')).toHaveValue('1,5jt');
	await page.getByLabel('Harga dari').fill('');
	await page.keyboard.press('Tab');
	await expect(page).toHaveURL(/\/katalog\??$/);
	await expect(page.getByText('Tulis angka saja')).toHaveCount(0);
});

test('halaman berikutnya membawa saringan', async ({ page }) => {
	await buka(page, '?status=semua');
	await expect(baris(page)).toHaveCount(24);
	await page.getByRole('link', { name: 'Berikutnya' }).click();
	await expect(page).toHaveURL(/\?status=semua&hal=2$/);
	await expect(baris(page)).toHaveCount(6);
	await expect(page.getByText('Halaman 2 dari 2')).toBeVisible();
	await expect(page.getByRole('link', { name: 'Berikutnya' })).toHaveCount(0);
});

test('memilih akun: panel di desktop, langsung ke detail di HP', async ({ page }) => {
	await buka(page);
	const kedua = baris(page).nth(1);
	if (diHp()) {
		await kedua.click();
		await expect(page).toHaveURL(/\/akun\/nte-0014-/);
		return;
	}
	const panel = page.getByRole('complementary', { name: 'Akun terpilih' });
	await expect(panel).toContainText('ML-0015');
	// Seluruh baris bisa diklik, bukan hanya namanya.
	// "force" karena area klik tombolnya memang menutupi sel itu.
	await kedua.locator('td').last().click({ force: true });
	await expect(panel).toContainText('NTE-0014');
	await expect(kedua.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
	await panel.getByRole('link', { name: 'Lihat isi akun' }).click();
	await expect(page).toHaveURL(/\/akun\/nte-0014-/);
});

test('toko kosong', async ({ page }) => {
	await page.goto(`${alamat('kosong')}/katalog`);
	await expect(page.getByRole('heading', { name: 'Belum ada akun yang dijual' })).toBeVisible();
	await periksaTampilan(page);
});

test.describe('tanpa JavaScript', () => {
	test.use({ javaScriptEnabled: false });
	test('saringan dan semua tautan tetap bisa dipakai', async ({ page }) => {
		await page.goto(KATALOG);
		await expect(page.locator('.baris').first()).toBeVisible();
		await page.getByLabel('Status').selectOption('Terjual');
		await page.getByRole('button', { name: 'Terapkan' }).click();
		await expect(page).toHaveURL(/status=terjual/);
		await expect(page.locator('.baris')).toHaveCount(3);
	});
});

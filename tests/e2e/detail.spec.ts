import { expect, test, type Page } from '@playwright/test';
import { alamat } from './keadaan.ts';
import { pantau, periksaTampilan } from './periksa.ts';

pantau();

const TOKO = alamat('unggulan');
const TERSEDIA = '/akun/nte-0014-akun-contoh-nomor-28';
const DIPESAN = '/akun/nte-0001-akun-contoh-nomor-2';
const TERJUAL = '/akun/nte-0015-akun-contoh-nomor-30';
/** Nama terpanjang, harga terbesar, foto tegak. */
const EKSTREM = '/akun/ml-0002-akun-contoh-nomor-3';

const diHp = () => test.info().project.name === 'hp';
/** Di HP tombolnya ada di bilah bawah, di desktop di samping foto. */
const tanya = (page: Page) => page.locator('.tombol:visible');
const pesan = async (page: Page) =>
	new URL((await tanya(page).getAttribute('href'))!).searchParams.get('text');
const galeri = (page: Page) => page.getByRole('dialog', { name: /^Foto akun/ });
const lebarFoto = (page: Page) =>
	galeri(page)
		.locator('[aria-hidden="false"] img.pswp__img:not(.pswp__img--placeholder)')
		.evaluate((g) => g.getBoundingClientRect().width);

for (const [nama, jalur] of [
	['tersedia', TERSEDIA],
	['dipesan', DIPESAN],
	['terjual', TERJUAL],
	['isi terpanjang', EKSTREM]
]) {
	test(`${nama}: lolos axe dan tidak melebar`, async ({ page }) => {
		await page.goto(TOKO + jalur);
		await expect(page.getByRole('button', { name: 'Bagikan' })).toBeVisible();
		await periksaTampilan(page);
	});
}

test('layar pertama memuat harga, status, keunggulan, dan tombol', async ({ page }) => {
	if (diHp()) await page.setViewportSize({ width: 360, height: 640 });
	await page.goto(TOKO + TERSEDIA);
	const label = page.locator('.label');
	await expect(label.locator('.status')).toBeInViewport({ ratio: 1 });
	await expect(label.locator('.harga')).toBeInViewport({ ratio: 1 });
	await expect(tanya(page)).toBeInViewport({ ratio: 1 });
	const akhir = (await label.locator('li').last().boundingBox())!;
	const bilah = diHp() ? (await page.locator('.bilah').boundingBox())!.y : 900;
	expect(akhir.y + akhir.height).toBeLessThanOrEqual(bilah);
});

test('bilah di HP tidak menutupi akhir halaman', async ({ page }) => {
	test.skip(!diHp());
	await page.goto(TOKO + TERSEDIA);
	const akhir = page.getByRole('link', { name: 'Kebijakan privasi' });
	await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
	const a = (await akhir.boundingBox())!;
	expect(a.y + a.height).toBeLessThanOrEqual((await page.locator('.bilah').boundingBox())!.y);
});

test('isi akun lengkap, dan yang belum diisi disebut', async ({ page }) => {
	await page.goto(TOKO + TERSEDIA);
	const baris = page.locator('.fakta > div');
	await expect(baris).toHaveText([
		/^Game\s*Neverness To Everness$/,
		/^Skin\s*1\.142$/,
		/^Hero\s*Belum dicantumkan$/,
		/^Jenis login\s*Belum dicantumkan$/,
		/^Diperbarui\s*28 Januari 2026$/
	]);
	await expect(page.getByRole('heading', { name: 'Deskripsi' })).toBeVisible();
	await expect(page.locator('.item > li').first()).toHaveText('Item langka contoh 27-0');
	await page.goto(TOKO + EKSTREM);
	await expect(baris.nth(1)).toHaveText(/^Rank\s*Legend$/);
});

test('pesan WhatsApp mengikuti cara transaksi', async ({ page }) => {
	await page.goto(TOKO + TERSEDIA);
	await expect(tanya(page)).toHaveText(/Tanya akun ini/);
	await expect(tanya(page)).toHaveAttribute('href', /^https:\/\/wa\.me\/6280000000000\?text=/);
	const isi = (cara: string) =>
		`Halo, saya mau tanya akun NTE-0014 (Akun contoh nomor 28). Cara transaksi: ${cara}. ${TOKO}${TERSEDIA}`;
	expect(await pesan(page)).toBe(isi('Langsung'));
	await page.getByLabel('Rekber').check();
	expect(await pesan(page)).toBe(isi('Rekber'));
	await page.goto(TOKO + DIPESAN);
	await expect(tanya(page)).toHaveText(/Tanya ketersediaan/);
	if (diHp()) {
		// Tombol terpanjang tetap sebaris dengan harga.
		const harga = (await page.locator('.bilah .harga').boundingBox())!;
		const t = (await tanya(page).boundingBox())!;
		expect(t.x).toBeGreaterThan(harga.x + harga.width);
		expect(t.y).toBeLessThan(harga.y + harga.height);
	}
});

for (const [jam, diLuar] of [
	['12:00', false],
	['23:00', true]
] as const) {
	test(`keterangan jam balas pukul ${jam} WIB`, async ({ page }) => {
		await page.clock.setFixedTime(new Date(`2026-01-05T${jam}:00+07:00`));
		await page.goto(TOKO + TERSEDIA);
		const teks = page.locator(diHp() ? '.jam' : '.beli');
		await expect(teks).toContainText(
			diHp()
				? diLuar
					? 'balasan menyusul'
					: 'dibalas 07.00–22.00'
				: 'Dibalas pukul 07.00–22.00 WIB'
		);
		await expect(page.getByText(/di luar jam balas/i)).toHaveCount(diLuar ? 1 : 0);
		await expect(tanya(page)).toHaveAttribute('href', /wa\.me/);
	});
}

test('akun terjual tidak bisa ditanyakan', async ({ page }) => {
	await page.goto(TOKO + TERJUAL);
	await expect(page.locator('.label .status')).toHaveText('Terjual');
	await expect(page.locator('a[href*="wa.me"]')).toHaveCount(0);
	await expect(page.getByText('Cara transaksi')).toHaveCount(0);
	await tanya(page).click();
	await expect(page).toHaveURL(/\/katalog\?game=neverness-to-everness&status=tersedia$/);
});

test('tanpa nomor WhatsApp, tidak ada tombol yang buntu', async ({ page }) => {
	await page.goto(`${alamat('tanpa-unggulan')}/akun/ml-0001`);
	await expect(page.getByText('Penjual belum mencantumkan nomor WhatsApp.')).toBeVisible();
	await expect(tanya(page)).toHaveCount(0);
	await periksaTampilan(page);
});

test('galeri: perbesar, geser, pindah, dan tutup dengan keyboard', async ({ page }) => {
	await page.goto(TOKO + TERSEDIA);
	await expect(page.getByRole('button', { name: 'Bagikan' })).toBeVisible();
	await page.getByRole('link', { name: /^Perbesar foto 1/ }).focus();
	await page.keyboard.press('Enter');
	await expect(galeri(page)).toBeVisible();
	await expect(galeri(page)).toContainText('1 dari 4');
	await expect(page.getByRole('button', { name: 'Perbesar', exact: true })).toBeVisible();
	const semula = await lebarFoto(page);
	expect(semula).toBeLessThanOrEqual(page.viewportSize()!.width);

	await page.keyboard.press('z');
	await expect.poll(() => lebarFoto(page)).toBeGreaterThan(semula * 1.9);
	await expect(page.getByRole('button', { name: 'Paskan layar' })).toBeVisible();
	const kiri = () =>
		galeri(page)
			.locator('[aria-hidden="false"] img.pswp__img')
			.last()
			.evaluate((g) => g.getBoundingClientRect().x);
	const x = await kiri();
	await page.keyboard.press('ArrowRight');
	await expect.poll(kiri).toBeCloseTo(x - 80, 0);
	await expect(galeri(page)).toContainText('1 dari 4');

	await page.keyboard.press('z');
	await expect.poll(() => lebarFoto(page)).toBeCloseTo(semula, 0);
	await page.keyboard.press('ArrowRight');
	await expect(galeri(page)).toContainText('2 dari 4');
	await page.keyboard.press('Escape');
	await expect(galeri(page)).toHaveCount(0);
	await expect(page).toHaveURL(TOKO + TERSEDIA);
	await expect(page.getByText('Foto 2 dari 4.')).toBeVisible();
	await expect(page.getByRole('link', { name: /^Perbesar foto 2/ })).toBeFocused();
});

test('galeri: tombol kembali menutup foto, lalu meninggalkan halaman', async ({ page }) => {
	await page.goto(`${TOKO}/katalog?game=neverness-to-everness`);
	await page.locator('a[href*="nte-0014"]:visible').first().click();
	await expect(page).toHaveURL(TOKO + TERSEDIA);
	await expect(page.getByRole('link', { name: 'Kembali ke katalog' })).toHaveAttribute(
		'href',
		'/katalog?game=neverness-to-everness'
	);
	await page.getByRole('link', { name: /^Perbesar foto 1/ }).click();
	await expect(galeri(page)).toBeVisible();
	await page.goBack();
	await expect(galeri(page)).toHaveCount(0);
	await expect(page).toHaveURL(TOKO + TERSEDIA);

	await page.getByRole('link', { name: /^Perbesar foto 1/ }).click();
	await page.getByRole('button', { name: 'Tutup' }).click();
	await expect(galeri(page)).toHaveCount(0);
	await page.goBack();
	await expect(page).toHaveURL(/\/katalog\?game=neverness-to-everness$/);
});

test('galeri: tampil utuh dan lolos axe', async ({ page }) => {
	await page.goto(TOKO + EKSTREM);
	await expect(page.getByRole('button', { name: 'Bagikan' })).toBeVisible();
	await page.getByRole('link', { name: /^Perbesar foto 1/ }).click();
	await expect(galeri(page)).toBeVisible();
	await expect.poll(() => lebarFoto(page)).toBeGreaterThan(100);
	const foto = galeri(page).locator('[aria-hidden="false"] img.pswp__img').last();
	const k = (await foto.boundingBox())!;
	expect(k.y).toBeGreaterThanOrEqual(72);
	expect(k.y + k.height).toBeLessThanOrEqual(page.viewportSize()!.height + 1);
	expect(k.width / k.height).toBeCloseTo(9 / 16, 1);
	await page.waitForTimeout(500);
	await periksaTampilan(page);
});

test('galeri: cubit memperbesar dan usapan memindahkan foto', async ({ page, context }) => {
	test.skip(!diHp());
	await page.goto(TOKO + TERSEDIA);
	await expect(page.getByRole('button', { name: 'Bagikan' })).toBeVisible();
	await page.getByRole('link', { name: /^Perbesar foto 1/ }).tap();
	await expect(galeri(page)).toBeVisible();
	const semula = await lebarFoto(page);
	const cdp = await context.newCDPSession(page);
	/** Titik x tiap jari, dari awal sampai akhir. */
	const sentuh = async (jalur: number[][]) => {
		for (const [i, x] of jalur.entries())
			await cdp.send('Input.dispatchTouchEvent', {
				type: i ? 'touchMove' : 'touchStart',
				touchPoints: x.map((n, id) => ({ x: n, y: 370, id }))
			});
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
	};

	await sentuh([[300], [240], [180], [120], [60]]);
	await expect(galeri(page)).toContainText('2 dari 4');
	await page.waitForTimeout(500);
	await sentuh([
		[160, 200],
		[130, 230],
		[100, 260],
		[70, 290]
	]);
	await expect.poll(() => lebarFoto(page)).toBeGreaterThan(semula * 1.5);
});

test('foto bisa digeser di halaman', async ({ page }) => {
	await page.goto(TOKO + TERSEDIA);
	await expect(page.getByText('Foto 1 dari 4.')).toBeVisible();
	if (diHp()) await page.locator('.geser').evaluate((g) => g.scrollTo({ left: g.clientWidth * 2 }));
	else await page.getByRole('button', { name: 'Tampilkan foto 3' }).click();
	await expect(page.getByText('Foto 3 dari 4.')).toBeVisible();
});

test('bagikan menyalin alamat bila perangkat tidak punya menu berbagi', async ({
	page,
	context
}) => {
	await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: TOKO });
	await page.addInitScript(() => {
		delete (Navigator.prototype as { share?: unknown }).share;
	});
	await page.goto(TOKO + TERSEDIA);
	await page.getByRole('button', { name: 'Bagikan' }).click();
	await expect(page.getByText('Tautan disalin.')).toBeVisible();
	expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(TOKO + TERSEDIA);
});

test('slug lama dialihkan, akun yang tidak ada menjawab 404', async ({ page }) => {
	await page.goto(`${TOKO}/akun/nte-0014-nama-lama`);
	await expect(page).toHaveURL(TOKO + TERSEDIA);
	for (const slug of ['ml-9999-tidak-ada', 'nama-saja'])
		expect((await page.request.get(`${TOKO}/akun/${slug}`)).status()).toBe(404);
});

test.describe('tanpa JavaScript', () => {
	test.use({ javaScriptEnabled: false });
	test('isi, foto, dan tombol tanya tetap bisa dipakai', async ({ page }) => {
		await page.goto(TOKO + TERSEDIA);
		expect(await pesan(page)).toContain(`${TOKO}${TERSEDIA}`);
		await expect(page.getByRole('link', { name: /^Perbesar foto 1/ })).toHaveAttribute(
			'href',
			/\/foto\/[0-9a-f]{32}\/1920$/
		);
	});
});

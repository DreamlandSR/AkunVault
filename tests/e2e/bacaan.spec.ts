import { expect, test } from '@playwright/test';
import { alamat } from './keadaan.ts';
import { pantau, periksaTampilan } from './periksa.ts';

pantau();

const TOKO = alamat('unggulan');

for (const jalur of ['/cara-beli', '/privasi'])
	for (const k of ['unggulan', 'kosong'] as const)
		test(`${jalur} (${k}): lolos axe dan tidak melebar`, async ({ page }) => {
			await page.goto(alamat(k) + jalur);
			await periksaTampilan(page);
		});

test('cara beli memisahkan langsung dan rekber, serta memuat garansi dan risiko', async ({
	page
}) => {
	await page.goto(TOKO);
	const menu = page.getByRole('navigation', { name: 'Utama' });
	await menu.getByRole('link', { name: 'Cara beli' }).click();
	await expect(page).toHaveURL(`${TOKO}/cara-beli`);
	await expect(menu.locator('[aria-current=page]')).toHaveText(/Cara beli/);
	await expect(page.locator('.dokumen ol').nth(0).locator('li')).toHaveText([
		'Langkah langsung satu',
		'Langkah langsung dua'
	]);
	await expect(page.locator('.dokumen ol').nth(1)).toHaveText('Langkah rekber satu');
	await expect(page.getByText('Garansi contoh baris satu.')).toBeVisible();
	await expect(page.getByText('dapat melarang jual beli akun')).toBeVisible();
});

test('yang belum diisi penjual disebut apa adanya', async ({ page }) => {
	await page.goto(`${alamat('kosong')}/cara-beli`);
	await expect(page.getByText(/belum diisi oleh penjual/)).toHaveCount(3);
});

test('privasi memuat tambahan penjual, dan pembeli tidak menerima cookie', async ({
	page,
	context
}) => {
	for (const jalur of ['/', '/katalog', '/akun/nte-0014', '/privasi'])
		await page.goto(TOKO + jalur);
	await expect(page.getByText('Tambahan privasi contoh.')).toBeVisible();
	expect(await context.cookies()).toEqual([]);
});

// Aplikasi pesan membaca HTML mentah tanpa menjalankan JavaScript.
test('pratinjau tautan lengkap di HTML mentah', async ({ request }) => {
	const html = await (await request.get(`${TOKO}/akun/nte-0014`)).text();
	const meta = Object.fromEntries(
		[...html.matchAll(/<meta (?:property|name)="([^"]+)" content="([^"]*)"/g)].map((m) => [
			m[1],
			m[2].replaceAll('\u00a0', ' ')
		])
	);
	expect(meta).toMatchObject({
		'og:title': 'Akun contoh nomor 28 (NTE-0014)',
		'og:description':
			'Neverness To Everness · Rp 125.000.000 · Tersedia. Lihat foto dan isi akunnya.',
		'og:url': `${TOKO}/akun/nte-0014-akun-contoh-nomor-28`,
		'og:image:width': '1200',
		'twitter:card': 'summary_large_image'
	});
	expect(meta['og:image']).toMatch(new RegExp(`^${TOKO}/foto/[0-9a-f]{32}/og$`));
	expect(html).toContain(`<link rel="canonical" href="${meta['og:url']}"`);
});

test('sitemap dan robots', async ({ request }) => {
	const peta = await request.get(`${TOKO}/sitemap.xml`);
	expect(peta.headers()['content-type']).toContain('application/xml');
	const isi = await peta.text();
	expect(isi.match(/<loc>/g)).toHaveLength(34);
	expect(isi).toContain(`<loc>${TOKO}/akun/nte-0014-akun-contoh-nomor-28</loc>`);
	expect(isi).not.toContain('admin');
	expect(await (await request.get(`${alamat('kosong')}/sitemap.xml`)).text()).toContain(
		'/cara-beli'
	);
	const robots = await (await request.get(`${TOKO}/robots.txt`)).text();
	expect(robots).toContain(`Sitemap: ${TOKO}/sitemap.xml`);
	expect(robots).not.toContain('admin');
});

test('admin tidak diindeks, halaman pembeli boleh', async ({ request }) => {
	const cek = async (jalur: string) => (await request.get(TOKO + jalur)).headers()['x-robots-tag'];
	expect(await cek('/admin/login')).toBe('noindex');
	expect(await cek('/')).toBeUndefined();
});

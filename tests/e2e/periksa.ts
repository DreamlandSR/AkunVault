import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const GAMBAR = 'docs/design/preview/foto/contoh-1.svg';

/** Mengganti foto dengan gambar contoh, dan menggagalkan test bila ada galat di konsol browser. */
export function pantau() {
	let galat: string[];
	test.beforeEach(async ({ page }) => {
		galat = [];
		page.on('console', (p) => {
			if (p.type() === 'error') galat.push(p.text());
		});
		page.on('pageerror', (e) => galat.push(e.message));
		await page.route('**/foto/**', (r) =>
			r.fulfill({ path: GAMBAR, contentType: 'image/svg+xml' })
		);
	});
	test.afterEach(() => expect(galat).toEqual([]));
}

/** Lolos axe, halaman tidak melebar, dan tidak ada harga yang terpotong. */
export async function periksaTampilan(page: Page) {
	const { violations } = await new AxeBuilder({ page })
		.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
		.analyze();
	expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
	const lebih = await page.evaluate(
		() => document.documentElement.scrollWidth - document.documentElement.clientWidth
	);
	expect(lebih).toBe(0);
	const terpotong = await page
		.locator('.harga')
		.evaluateAll((h) => h.filter((x) => x.scrollWidth > x.clientWidth).map((x) => x.textContent));
	expect(terpotong).toEqual([]);
}

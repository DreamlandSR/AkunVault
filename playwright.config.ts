import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { defineConfig, devices } from '@playwright/test';
import { alamat, KEADAAN, type Keadaan } from './tests/e2e/keadaan.ts';

// Menguji hasil build, jadi jalankan `npm run build` lebih dulu.
export default defineConfig({
	testDir: 'tests/e2e',
	forbidOnly: !!process.env.CI,
	workers: 2,
	reporter: 'list',
	use: { locale: 'id-ID', trace: 'retain-on-failure', actionTimeout: 10_000 },
	projects: [
		{
			name: 'hp',
			use: { ...devices['Pixel 7'], viewport: { width: 360, height: 740 } }
		},
		{
			name: 'desktop',
			use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } }
		}
	],
	// Kunci Vite dilewati karena tiap server memakai folder data sendiri.
	webServer: Object.entries(KEADAAN).map(([keadaan, port]) => ({
		command: `node tests/e2e/siapkan.ts ${keadaan} && npx vite preview --port ${port} --strictPort --bypass-lock`,
		url: alamat(keadaan as Keadaan),
		timeout: 90_000,
		env: {
			DATA_LOKAL: join(tmpdir(), 'akunvault-e2e', keadaan),
			// Nilai palsu: halaman pembeli tidak pernah menghubungi Neon.
			DATABASE_URL: 'postgresql://uji:uji@localhost/uji',
			RAHASIA_PASSWORD: 'x'.repeat(32),
			RAHASIA_IP: 'x'.repeat(32),
			S3_ENDPOINT: 'http://localhost:1',
			S3_REGION: 'uji',
			S3_BUCKET: 'uji',
			S3_ACCESS_KEY_ID: 'uji',
			S3_SECRET_ACCESS_KEY: 'uji'
		}
	}))
});

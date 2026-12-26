import { homedir } from 'node:os';
import { join } from 'node:path';
import { defineConfig } from 'vitest/config';
import adapter from '@sveltejs/adapter-cloudflare';
import { sveltekit } from '@sveltejs/kit/vite';

// Data simulasi lokal (KV, D1) disimpan di luar proyek: simulasi Cloudflare perlu mengunci izin
// foldernya, dan itu gagal di drive Windows (/mnt/c). Lokasinya harus sama dengan `db:lokal`.
// Uji E2E memakai folder sendiri supaya data lokal Anda tidak tersentuh.
const DATA_LOKAL = process.env.DATA_LOKAL ?? join(homedir(), '.local/state/akunvault');

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter({ persistState: { path: DATA_LOKAL } }),
			csp: {
				directives: {
					'default-src': ['self'],
					'img-src': ['self', 'data:', 'blob:'],
					// Hash ini hanya untuk gaya pengumum pindah halaman (pembaca layar) dari SvelteKit.
					'style-src': [
						'self',
						'unsafe-hashes',
						'sha256-S8qMpvofolR8Mpjy4kQvEm7m1q8clzU4dfDH0AmvZjo='
					],
					'object-src': ['none'],
					'base-uri': ['self'],
					'form-action': ['self'],
					'frame-ancestors': ['none']
				}
			}
		})
	],
	worker: { format: 'es' },
	// Pustaka ini mencari berkas WASM di sebelahnya; penggabungan otomatis saat dev merusaknya.
	optimizeDeps: { exclude: ['@jsquash/webp'] },
	test: {
		expect: { requireAssertions: true },
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}']
				}
			}
		]
	}
});

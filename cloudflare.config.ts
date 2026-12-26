import { bindings, defineConfig } from 'cf/config';
import { DOMAIN } from './src/lib/server/lingkungan.ts';

// ID ini bukan rahasia. Simulasi lokal memakai ID staging, tetapi datanya tetap di komputer.
const STAGING = {
	d1: '45f31258-754b-40ed-9cc5-139f0bb8f65b',
	kv: 'cee5d2e88828434da07bb7bc303eee0e'
};
const PRODUKSI = {
	d1: '6c508cec-7790-4bc6-a49b-fd3e17104e44',
	kv: '4ea57e7de7ca4af2936258f0958bcff7'
};

export default defineConfig((ctx) => {
	// Produksi hanya bila mode disebut jelas; selain itu selalu staging.
	const produksi = ctx.mode === 'produksi';
	const id = produksi ? PRODUKSI : STAGING;
	return {
		worker: {
			name: produksi ? 'akunvault' : 'akunvault-staging',
			// Produksi hanya lewat domainnya. www dialihkan ke alamat utama di hooks.server.ts.
			...(produksi && {
				domains: [DOMAIN, `www.${DOMAIN}`],
				workersDev: false,
				previewUrls: false
			}),
			compatibilityDate: '2026-12-01',
			// Catatan per permintaan memuat alamat IP pengunjung, jadi hanya dinyalakan di staging.
			// Isi pencarian di URL tidak pernah dicatat; galat tetap tercatat di keduanya.
			observability: {
				enabled: true,
				redactQueryString: true,
				logs: { enabled: true, invocationLogs: !produksi }
			},
			env: {
				KV: bindings.kv({ id: id.kv }),
				D1: bindings.d1({ id: id.d1 }),
				BATAS_HITUNG: bindings.rateLimit({
					namespace: produksi ? '1402' : '1401',
					simple: { limit: 60, period: 60 }
				}),
				DATABASE_URL: bindings.secret(),
				RAHASIA_PASSWORD: bindings.secret(),
				RAHASIA_IP: bindings.secret(),
				S3_ENDPOINT: bindings.secret(),
				S3_REGION: bindings.secret(),
				S3_BUCKET: bindings.secret(),
				S3_ACCESS_KEY_ID: bindings.secret(),
				S3_SECRET_ACCESS_KEY: bindings.secret()
			}
		}
	};
});

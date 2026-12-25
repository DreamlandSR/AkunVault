import { bindings, defineConfig } from 'cf/config';

// ID database bukan rahasia. Yang di bawah ini hanya untuk simulasi lokal; diganti ID asli
// setelah database staging dan produksi dibuat di Cloudflare.
const D1_STAGING = '00000000-0000-4000-8000-000000000001';
const D1_PRODUKSI = '00000000-0000-4000-8000-000000000002';

export default defineConfig((ctx) => {
	// Produksi hanya bila mode disebut jelas; selain itu selalu staging.
	const produksi = ctx.mode === 'produksi';
	return {
		worker: {
			name: produksi ? 'akunvault' : 'akunvault-staging',
			compatibilityDate: '2026-12-01',
			env: {
				KV: bindings.kv(),
				D1: bindings.d1({ id: produksi ? D1_PRODUKSI : D1_STAGING }),
				DATABASE_URL: bindings.secret(),
				RAHASIA_PASSWORD: bindings.secret(),
				RAHASIA_IP: bindings.secret()
			}
		}
	};
});

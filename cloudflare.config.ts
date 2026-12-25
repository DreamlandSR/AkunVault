import { bindings, defineConfig } from 'cf/config';

export default defineConfig((ctx) => ({
	worker: {
		// Produksi hanya bila mode disebut jelas; selain itu selalu staging.
		name: ctx.mode === 'produksi' ? 'akunvault' : 'akunvault-staging',
		compatibilityDate: '2026-12-01',
		env: { KV: bindings.kv(), D1: bindings.d1() }
	}
}));

import { expect, it } from 'vitest';
import { adalahStaging } from './lingkungan.ts';

it.each([
	['akunvault-staging.contoh.workers.dev', true],
	['abc123-akunvault-staging.contoh.workers.dev', true],
	['akunvault.contoh.workers.dev', false],
	['akunvault.com', false],
	['localhost', false]
])('adalahStaging(%s)', (host, hasil) => {
	expect(adalahStaging(host)).toBe(hasil);
});

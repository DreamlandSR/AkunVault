import { describe, expect, it } from 'vitest';
import { ISI_BERANDA, MAKS_UNGGULAN, pilihBeranda } from './beranda.ts';
import { buatRingkasanContoh } from './contoh.ts';
import type { AkunRingkas } from './tipe.ts';

const [dasar] = buatRingkasanContoh(1).akun;
const buat = (kode: string, ubah: Partial<AkunRingkas> = {}): AkunRingkas => ({
	...dasar,
	kode,
	unggulan: false,
	status: 'tersedia',
	...ubah
});
const kode = (akun: AkunRingkas[]) => pilihBeranda(akun).map((a) => a.kode);

describe('pilihBeranda', () => {
	it('mendahulukan unggulan, lalu mengisi sisanya dengan akun terbaru yang tersedia', () => {
		const akun = [
			buat('A'),
			buat('B', { status: 'dipesan' }),
			buat('C', { unggulan: true, status: 'dipesan' }),
			buat('D', { unggulan: true }),
			buat('E'),
			buat('F'),
			buat('G')
		];
		expect(kode(akun)).toEqual(['D', 'C', 'A', 'E', 'F']);
	});

	it('memakai akun terbaru yang tersedia bila tidak ada unggulan', () => {
		const akun = ['A', 'B', 'C', 'D', 'E', 'F'].map((k) => buat(k));
		expect(kode(akun)).toEqual(['A', 'B', 'C', 'D', 'E']);
		expect(ISI_BERANDA).toBe(5);
	});

	it('tidak pernah menampilkan akun terjual, termasuk yang unggulan', () => {
		expect(kode([buat('A', { unggulan: true, status: 'terjual' })])).toEqual([]);
	});

	it('membatasi jumlah unggulan', () => {
		const akun = Array.from({ length: 20 }, (_, i) => buat(`U${i}`, { unggulan: true }));
		expect(pilihBeranda(akun)).toHaveLength(MAKS_UNGGULAN);
	});
});

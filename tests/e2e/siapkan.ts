// Mengisi KV simulasi untuk satu keadaan. Dijalankan playwright.config.ts sebelum server menyala.
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { buatDetailContoh, buatRingkasanContoh } from '../../src/lib/katalog/contoh.ts';
import type { TokoPublik } from '../../src/lib/katalog/tipe.ts';

const [keadaan] = process.argv.slice(2);
const folder = process.env.DATA_LOKAL;
if (!folder?.includes('akunvault-e2e')) throw new Error('DATA_LOKAL harus folder khusus uji E2E.');
rmSync(folder, { recursive: true, force: true });

// Tabel hitungan kunjungan.
execFileSync(
	'npx',
	[
		...['cf', 'd1', 'migrations', 'apply', '45f31258-754b-40ed-9cc5-139f0bb8f65b'],
		...['--local', '--persist-to', folder, '--dir', 'migrasi/d1']
	],
	{ stdio: 'inherit' }
);

if (keadaan !== 'kosong') {
	const unggulan = keadaan === 'unggulan';
	const ringkasan = buatRingkasanContoh(unggulan ? 30 : 12);
	ringkasan.akun.forEach((a, i) => {
		a.unggulan = unggulan && i < 3;
		if (i === 1) a.status = 'dipesan';
	});
	// Foto tegak, nama terpanjang, dan harga terbesar yang mungkin diisi admin.
	Object.assign(ringkasan.akun[2], {
		nama: `Akun ${'dengan nama sangat panjang '.repeat(3)}`.trim().slice(0, 80),
		harga: 1_000_000_000,
		sampul: { ...ringkasan.akun[2].sampul, lebar: 1080, tinggi: 1920 }
	});
	ringkasan.akun.at(-3)!.harga = 125_000_000;
	ringkasan.akun.at(-4)!.harga = 9_999_999;
	ringkasan.akun.reverse();
	const toko: TokoPublik = {
		nomorWa: '6280000000000',
		jamBuka: '07:00',
		jamTutup: '22:00',
		caraLangsung: '1. Langkah langsung satu\n2. Langkah langsung dua',
		caraRekber: 'Langkah rekber satu',
		garansi: 'Garansi contoh baris satu.\nGaransi contoh baris dua.',
		privasi: 'Tambahan privasi contoh.',
		// Rekber dan privasi sengaja tanpa versi Inggris.
		caraLangsungEn: '1. Direct step one\n2. Direct step two',
		caraRekberEn: '',
		garansiEn: 'Sample warranty.'
	};
	const isi = [
		{ key: 'ringkasan:v1', value: JSON.stringify(ringkasan) },
		...ringkasan.akun.map((a, i) => ({
			key: `akun:v1:${a.kode}`,
			// Akun terbaru hanya punya satu foto.
			value: JSON.stringify(buatDetailContoh(a, i ? 4 : 1))
		}))
	];
	if (unggulan) isi.push({ key: 'toko:v1', value: JSON.stringify(toko) });
	execFileSync(
		'npx',
		[
			...['cf', 'kv', 'keys', 'bulk-put', '--local', '--persist-to', folder],
			...['--namespace-id', 'cee5d2e88828434da07bb7bc303eee0e', '--body', JSON.stringify(isi)]
		],
		{ stdio: 'inherit' }
	);
}

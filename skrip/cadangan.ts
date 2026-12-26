// Menyalin data dan foto ke komputer ini. Pakai: npm run cadangan:staging
// Foto yang sudah pernah disalin dilewati, supaya jatah unduh Neon hemat.
import { mkdir, rename, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { Pool } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import { buatBerkas } from '../src/lib/server/berkas.ts';
import * as skema from '../src/lib/server/db/skema.ts';
import { ambilData, type FotoCadangan } from '../src/lib/server/kelola/cadangan.ts';
import { berkasPublik, KUNCI_ASLI_SAH, pesanGalat, serentak, wajibEnv } from './bantuan.ts';

const e = wajibEnv(
	'DATABASE_URL',
	'S3_ENDPOINT',
	'S3_REGION',
	'S3_BUCKET',
	'S3_ACCESS_KEY_ID',
	'S3_SECRET_ACCESS_KEY',
	'ALAMAT_SITUS'
);
const situs = new URL(e.ALAMAT_SITUS);
const folder = join(
	resolve(process.env.FOLDER_CADANGAN || '../AkunVault-cadangan'),
	situs.hostname
);
console.log(`Menyimpan ke: ${folder}`);

/** Ditulis lewat berkas sementara, supaya unduhan yang terputus tidak dikira lengkap. */
async function simpan(nama: string, isi: Uint8Array | string) {
	const tujuan = join(folder, nama);
	await mkdir(dirname(tujuan), { recursive: true });
	await writeFile(`${tujuan}.sementara`, isi);
	await rename(`${tujuan}.sementara`, tujuan);
}
const ukuran = (nama: string) =>
	stat(join(folder, nama)).then(
		(s) => s.size,
		() => -1
	);

const pool = new Pool({ connectionString: e.DATABASE_URL });
const data = await ambilData(drizzle(pool, { schema: skema }), new Date())
	.catch((g: unknown) => {
		console.error(`Data gagal dibaca: ${pesanGalat(g)}.`);
		process.exit(1);
	})
	.finally(() => pool.end());
await simpan(
	`data/${data.dibuatPada.replace(/[:.]/g, '-')}.json`,
	JSON.stringify(data, null, '\t')
);

const berkas = buatBerkas({
	endpoint: e.S3_ENDPOINT,
	region: e.S3_REGION,
	bucket: e.S3_BUCKET,
	idKunci: e.S3_ACCESS_KEY_ID,
	kunciRahasia: e.S3_SECRET_ACCESS_KEY
});
const foto = data.tabel.foto as FotoCadangan[];
let baru = 0;
const kerja = foto.flatMap((f) => [
	async () => {
		if (!KUNCI_ASLI_SAH.test(f.kunci_asli)) throw new Error('nama berkas foto asli tidak dikenali');
		if ((await ukuran(f.kunci_asli)) === f.ukuran_byte) return;
		const aliran = await berkas.baca(f.kunci_asli);
		if (!aliran) throw new Error(`foto asli tidak ditemukan: ${f.kunci_asli}`);
		const isi = new Uint8Array(await new Response(aliran).arrayBuffer());
		if (isi.length !== f.ukuran_byte) throw new Error(`foto asli tidak utuh: ${f.kunci_asli}`);
		await simpan(f.kunci_asli, isi);
		baru++;
	},
	...berkasPublik(f.kunci_publik).map((p) => async () => {
		// Isi satu kunci publik tidak pernah berubah.
		if ((await ukuran(p.nama)) > 0) return;
		const r = await fetch(new URL(p.jalur, situs));
		if (!r.ok) throw new Error(`foto publik gagal diunduh (${r.status}): ${p.jalur}`);
		await simpan(p.nama, new Uint8Array(await r.arrayBuffer()));
		baru++;
	})
]);
const gagal = await serentak(kerja, 6);
console.log(
	`Data: ${data.tabel.akun.length} akun, ${foto.length} foto. Berkas foto baru: ${baru}.`
);
for (const g of gagal) console.error(`Gagal: ${g}`);
console.log(gagal.length ? 'Cadangan BELUM lengkap. Jalankan lagi.' : 'Cadangan lengkap.');
if (gagal.length) process.exitCode = 1;

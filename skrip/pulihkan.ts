// Memulihkan cadangan ke database yang belum punya akun. Langkahnya ada di README.
// Pakai: node --env-file=<berkas env tujuan> skrip/pulihkan.ts <folder cadangan>/data/<berkas>.json
import { execFile } from 'node:child_process';
import { appendFile, readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { Pool } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import { buatBerkas } from '../src/lib/server/berkas.ts';
import * as skema from '../src/lib/server/db/skema.ts';
import {
	type Cadangan,
	type FotoCadangan,
	pulihkanData
} from '../src/lib/server/kelola/cadangan.ts';
import { berkasPublik, KUNCI_ASLI_SAH, pesanGalat, serentak, wajibEnv } from './bantuan.ts';

const e = wajibEnv(
	'DATABASE_URL',
	'S3_ENDPOINT',
	'S3_REGION',
	'S3_BUCKET',
	'S3_ACCESS_KEY_ID',
	'S3_SECRET_ACCESS_KEY',
	'KV_NAMESPACE_ID'
);
const berkasData = process.argv[2];
if (!berkasData) {
	console.error(
		'Sebutkan berkas data yang dipulihkan, misalnya …/data/2026-12-27T01-00-00-000Z.json'
	);
	process.exit(1);
}
const folder = dirname(dirname(resolve(berkasData)));
const data = JSON.parse(await readFile(berkasData, 'utf8')) as Cadangan;
const foto = (data.tabel?.foto ?? []) as FotoCadangan[];
const lokal = process.env.KV_LOKAL;
console.log(`Tujuan database: ${new URL(e.DATABASE_URL).host}`);
console.log(`Tujuan foto pembeli: KV ${lokal ? `simulasi di ${lokal}` : e.KV_NAMESPACE_ID}`);

const berkas = buatBerkas({
	endpoint: e.S3_ENDPOINT,
	region: e.S3_REGION,
	bucket: e.S3_BUCKET,
	idKunci: e.S3_ACCESS_KEY_ID,
	kunciRahasia: e.S3_SECRET_ACCESS_KEY
});
// KV gratis dibatasi 1.000 tulis per hari, jadi yang sudah terkirim dicatat agar bisa dilanjutkan.
const catatan = join(folder, `terkirim-${lokal ? 'simulasi' : e.KV_NAMESPACE_ID}.txt`);
const terkirim = new Set((await readFile(catatan, 'utf8').catch(() => '')).split('\n'));
const jalankan = promisify(execFile);
async function kirimKv(kunci: string, nama: string) {
	const argumen = ['cf', 'kv', 'keys', 'put', kunci, '--namespace-id', e.KV_NAMESPACE_ID];
	argumen.push('--file', join(folder, nama), ...(lokal ? ['--local', '--persist-to', lokal] : []));
	for (let coba = 1; ; coba++) {
		try {
			await jalankan('npx', argumen, { timeout: 60_000 });
			await appendFile(catatan, `${kunci}\n`);
			return;
		} catch {
			if (coba === 3) throw new Error(`foto pembeli gagal dikirim: ${nama}`);
		}
	}
}

const pool = new Pool({ connectionString: e.DATABASE_URL });
try {
	const db = drizzle(pool, { schema: skema });
	if (await db.$count(skema.akun))
		throw new Error('Database tujuan sudah berisi akun. Pulihkan hanya ke database yang kosong.');

	// Foto lebih dulu, supaya data tidak pernah menunjuk ke foto yang belum ada.
	const asli = foto.map((f) => async () => {
		if (!KUNCI_ASLI_SAH.test(f.kunci_asli)) throw new Error('nama berkas foto asli tidak dikenali');
		const isi = new Uint8Array(await readFile(join(folder, f.kunci_asli)));
		if (isi.length !== f.ukuran_byte) throw new Error(`foto asli tidak utuh: ${f.kunci_asli}`);
		await berkas.simpan(f.kunci_asli, isi);
	});
	const publik = foto
		.flatMap((f) => berkasPublik(f.kunci_publik))
		.filter((p) => !terkirim.has(p.kv))
		.map((p) => () => kirimKv(p.kv, p.nama));
	console.log(`Mengirim ${asli.length} foto asli dan ${publik.length} berkas foto pembeli…`);
	const gagal = [...(await serentak(asli, 6)), ...(await serentak(publik, lokal ? 1 : 6))];
	if (gagal.length)
		throw new Error(
			`${gagal.length} berkas gagal, misalnya ${gagal[0]}. Jalankan lagi untuk melanjutkan`
		);

	await pulihkanData(db, data);
	console.log(`Selesai: ${data.tabel.akun.length} akun, ${foto.length} foto.`);
	console.log('Berikutnya: npm run admin:buat, lalu tekan "Kirim ulang semua data" di Pantauan.');
} catch (galat) {
	console.error(`Pemulihan gagal, database tidak diubah: ${pesanGalat(galat)}`);
	process.exitCode = 1;
} finally {
	await pool.end();
}

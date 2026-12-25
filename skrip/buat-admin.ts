// Membuat admin atau mengganti password. Jalankan sendiri di terminal: npm run admin:buat
import { Pool } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import { PANJANG_PASSWORD_MIN, simpanAdmin } from '../src/lib/server/auth/password.ts';
import * as skema from '../src/lib/server/db/skema.ts';

const { DATABASE_URL, RAHASIA_PASSWORD } = process.env;
const berhenti = (pesan: string): never => {
	console.error(pesan);
	process.exit(1);
};

function tanya(label: string, sembunyi: boolean): Promise<string> {
	const { stdin, stdout } = process;
	stdout.write(label);
	stdin.setRawMode(true);
	stdin.setEncoding('utf8');
	stdin.resume();
	return new Promise((selesai) => {
		let isi = '';
		const terima = (potongan: string) => {
			for (const huruf of potongan) {
				if (huruf === '\u0003') berhenti('\nDibatalkan.');
				if (huruf === '\r' || huruf === '\n') {
					stdin.off('data', terima);
					stdin.setRawMode(false);
					stdin.pause();
					stdout.write('\n');
					selesai(isi);
					return;
				}
				if (huruf === '\u007f' || huruf === '\b') {
					if (isi && !sembunyi) stdout.write('\b \b');
					isi = [...isi].slice(0, -1).join('');
				} else if (huruf >= ' ') {
					isi += huruf;
					if (!sembunyi) stdout.write(huruf);
				}
			}
		};
		stdin.on('data', terima);
	});
}

if (!DATABASE_URL || !RAHASIA_PASSWORD) {
	berhenti('Isi DATABASE_URL dan RAHASIA_PASSWORD di .env terlebih dahulu.');
}
if (!process.stdin.isTTY) berhenti('Jalankan langsung di terminal, bukan lewat pipa.');

console.log('Password tidak ditampilkan saat diketik.');
const nama = (await tanya('Nama pengguna: ', false)).trim();
if (!/^[a-zA-Z0-9._-]{3,64}$/.test(nama)) {
	berhenti('Nama pengguna 3-64 karakter: huruf, angka, titik, garis bawah, atau strip.');
}
const password = await tanya(`Password (minimal ${PANJANG_PASSWORD_MIN} karakter): `, true);
if (password.length < PANJANG_PASSWORD_MIN || password.length > 256) {
	berhenti(`Password harus ${PANJANG_PASSWORD_MIN} sampai 256 karakter.`);
}
if ((await tanya('Ulangi password: ', true)) !== password) berhenti('Kedua password berbeda.');

const pool = new Pool({ connectionString: DATABASE_URL });
try {
	const hasil = await simpanAdmin(
		drizzle(pool, { schema: skema }),
		RAHASIA_PASSWORD!,
		nama,
		password
	);
	console.log(
		hasil === 'dibuat'
			? 'Admin dibuat. Silakan masuk di /admin/login.'
			: 'Nama dan password admin diganti. Semua sesi lama sudah berakhir.'
	);
} finally {
	await pool.end();
}

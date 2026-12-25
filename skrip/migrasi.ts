// Menerapkan migrasi Neon lalu mengisi data awal. Pakai: npm run db:migrasi
import { Pool } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import { migrate } from 'drizzle-orm/neon-serverless/migrator';
import { isiDataAwal } from '../src/lib/server/db/data-awal.ts';
import * as skema from '../src/lib/server/db/skema.ts';

const url = process.env.DATABASE_URL;
if (!url) {
	console.error('DATABASE_URL belum diisi. Salin .env.example menjadi .env, lalu isi nilainya.');
	process.exit(1);
}

// Hanya host yang ditampilkan, supaya password tidak pernah tercetak.
console.log(`Tujuan: ${new URL(url).host}`);
const pool = new Pool({ connectionString: url });
try {
	const db = drizzle(pool, { schema: skema });
	await migrate(db, { migrationsFolder: './migrasi/neon' });
	console.log('Migrasi selesai.');
	const baru = await isiDataAwal(db);
	console.log(baru.length ? `Game ditambahkan: ${baru.join(', ')}` : 'Data awal sudah ada.');
} finally {
	await pool.end();
}

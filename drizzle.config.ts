import { defineConfig } from 'drizzle-kit';

// Hanya untuk membuat berkas migrasi. Penerapannya lewat `npm run db:migrasi`.
export default defineConfig({
	dialect: 'postgresql',
	schema: './src/lib/server/db/skema.ts',
	out: './migrasi/neon'
});

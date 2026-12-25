import type { AdminMasuk } from '#lib/server/auth/sesi.ts';

declare global {
	namespace App {
		interface Locals {
			admin: AdminMasuk | null;
		}
	}
}

export {};

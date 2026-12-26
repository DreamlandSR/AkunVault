import type { AdminMasuk } from '#lib/server/auth/sesi.ts';

declare global {
	namespace App {
		interface Locals {
			admin: AdminMasuk | null;
		}
		interface PageState {
			/** Foto sedang dibuka layar penuh. */
			galeri?: boolean;
		}
	}
}

export {};

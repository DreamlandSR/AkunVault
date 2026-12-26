/** Isi toko yang diuji. Tiap keadaan punya server dan data simulasi sendiri. */
export const KEADAAN = {
	unggulan: 4201,
	'tanpa-unggulan': 4202,
	kosong: 4203
} as const;
export type Keadaan = keyof typeof KEADAAN;

export const alamat = (k: Keadaan) => `http://localhost:${KEADAAN[k]}`;

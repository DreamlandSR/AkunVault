/** Mengubah 08…, 8…, 62…, atau +62… menjadi 628…. Null bila bukan nomor HP Indonesia. */
export function rapikanNomorWa(isian: string): string | null {
	if (!/^\+?[\d\s().-]+$/.test(isian.trim())) return null;
	const angka = isian.replace(/\D/g, '').replace(/^(?:620?|0)(?=8)/, '');
	return /^8\d{7,12}$/.test(angka) ? `62${angka}` : null;
}

/** 628… menjadi 08… untuk ditampilkan. */
export const nomorWaLokal = (nomor: string) => nomor.replace(/^62/, '0');

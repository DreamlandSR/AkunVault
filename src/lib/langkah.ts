/** Memecah teks pengaturan menjadi langkah. Nomor atau tanda di awal baris dibuang. */
export const bacaLangkah = (teks: string): string[] =>
	teks
		.split('\n')
		.map((b) => b.replace(/^\s*(?:\d{1,2}[.)]\s+|[-*•]\s+)?/, '').trim())
		.filter(Boolean);

export type KelompokItem = { nama: string; isi: string[] };

const BUTIR = /^[-–•*]\s*/;

/**
 * Menyusun item langka seperti maksud penulisnya. Baris yang berakhir titik dua, misalnya
 * "Kendaraan limit:", menjadi judul bagi baris di bawahnya. Bila baris di bawahnya diawali tanda
 * hubung, kelompoknya berakhir di baris pertama yang tidak bertanda.
 */
export function kelompokkanItem(baris: string[]): KelompokItem[] {
	const hasil: KelompokItem[] = [];
	let judul: KelompokItem | null = null;
	let bertanda = false;
	for (const teks of baris) {
		const butir = BUTIR.test(teks);
		const isi = teks.replace(BUTIR, '');
		if (!butir && /\S\s*:$/.test(teks)) {
			judul = { nama: teks.replace(/\s*:$/, ''), isi: [] };
			hasil.push(judul);
			continue;
		}
		if (judul && !judul.isi.length) bertanda = butir;
		if (judul && bertanda && !butir) judul = null;
		if (judul) judul.isi.push(isi);
		else hasil.push({ nama: isi, isi: [] });
	}
	return hasil;
}

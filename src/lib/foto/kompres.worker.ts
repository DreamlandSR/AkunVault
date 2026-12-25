// Berjalan di luar halaman supaya HP tidak macet. Worker punya aturan CSP sendiri, sehingga halaman
// admin tidak perlu mengizinkan WASM.
import encode from '@jsquash/webp/encode.js';
import { jenisFoto, MAKS_BYTE_ASLI, MAKS_SISI_ASLI, ukuranMuat } from './batas.ts';

/** `tetap` berarti berkasnya sendiri yang bermasalah, jadi percuma dicoba lagi. */
export type HasilKompres = { data: ArrayBuffer } | { galat: string; tetap?: true };

async function kompres(berkas: Blob): Promise<HasilKompres> {
	if (!jenisFoto(new Uint8Array(await berkas.slice(0, 16).arrayBuffer())))
		return { galat: 'Bukan foto JPEG, PNG, atau WebP.', tetap: true };
	if (typeof OffscreenCanvas === 'undefined')
		return { galat: 'Browser ini terlalu lama. Perbarui browser, lalu coba lagi.', tetap: true };

	let sumber: ImageBitmap;
	try {
		sumber = await createImageBitmap(berkas);
	} catch {
		return { galat: 'Foto tidak bisa dibuka. Berkasnya mungkin rusak.', tetap: true };
	}
	const { lebar, tinggi } = ukuranMuat(sumber.width, sumber.height, MAKS_SISI_ASLI);
	const c = new OffscreenCanvas(lebar, tinggi).getContext('2d', { alpha: false });
	if (!c) return { galat: 'Memori perangkat tidak cukup. Tutup aplikasi lain, lalu coba lagi.' };
	c.imageSmoothingQuality = 'high';
	c.drawImage(sumber, 0, 0, lebar, tinggi);
	sumber.close();
	// Hanya titik warnanya yang diambil, jadi metadata seperti lokasi tidak pernah ikut.
	const titik = c.getImageData(0, 0, lebar, tinggi);
	for (const quality of [88, 75, 60, 45]) {
		const data = await encode(titik, { quality });
		if (data.byteLength <= MAKS_BYTE_ASLI) return { data };
	}
	return { galat: 'Foto terlalu rumit untuk dikecilkan di bawah 2 MB.', tetap: true };
}

addEventListener('message', (e: MessageEvent<Blob>) => {
	void kompres(e.data)
		.catch((): HasilKompres => ({
			galat: 'Foto gagal diproses. Tutup aplikasi lain, lalu coba lagi.'
		}))
		.then((hasil) => {
			postMessage(hasil, { transfer: 'data' in hasil ? [hasil.data] : [] });
		});
});

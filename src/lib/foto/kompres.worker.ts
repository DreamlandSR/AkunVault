// Berjalan di luar halaman supaya HP tidak macet. Worker punya aturan CSP sendiri, sehingga halaman
// admin tidak perlu mengizinkan WASM.
import encode from '@jsquash/webp/encode.js';
import { bersihkanJpeg } from './jpeg.ts';
import {
	type AreaBlur,
	letakOg,
	MAKS_BYTE_PUBLIK,
	tutup,
	UKURAN_OG,
	UKURAN_PUBLIK,
	type UkuranPublik,
	ukuranVersi
} from './tutup.ts';
import { jenisFoto, MAKS_BYTE_ASLI, MAKS_SISI_ASLI, ukuranMuat } from './batas.ts';

/** `tetap` berarti berkasnya sendiri yang bermasalah, jadi percuma dicoba lagi. */
export type Galat = { galat: string; tetap?: true };
export type HasilKompres = { data: ArrayBuffer } | Galat;
export type VersiPublik = Record<UkuranPublik | 'og', ArrayBuffer>;
export type HasilPublik = { versi: VersiPublik } | Galat;
export type Tugas = { berkas: Blob; area?: AreaBlur[] };

const MEMORI: Galat = {
	galat: 'Memori perangkat tidak cukup. Tutup aplikasi lain, lalu coba lagi.'
};
const WARNA_LATAR = '#eef1f0';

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
	if (!c) return MEMORI;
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

/** Menurunkan mutu sampai muat di jatahnya. */
async function sampaiMuat(maks: number, buat: (mutu: number) => Promise<ArrayBuffer>) {
	for (const mutu of [80, 70, 60, 50, 40, 30, 20, 10]) {
		const data = await buat(mutu);
		if (data.byteLength <= maks) return data;
	}
	return null;
}

/** Area ditutup pada ukuran penuh lebih dulu, baru dikecilkan; piksel aslinya tidak pernah ikut. */
async function buatPublik(berkas: Blob, area: AreaBlur[]): Promise<HasilPublik> {
	const sumber = await createImageBitmap(berkas);
	const foto = { lebar: sumber.width, tinggi: sumber.height };
	const penuh = new OffscreenCanvas(foto.lebar, foto.tinggi);
	const p = penuh.getContext('2d', { alpha: false });
	if (!p) return MEMORI;
	p.drawImage(sumber, 0, 0);
	sumber.close();
	tutup(p, area, foto.lebar, foto.tinggi);

	const versi: Partial<VersiPublik> = {};
	for (const ukuran of UKURAN_PUBLIK) {
		const { lebar, tinggi } = ukuranVersi(foto, ukuran);
		const c = new OffscreenCanvas(lebar, tinggi).getContext('2d', { alpha: false });
		if (!c) return MEMORI;
		c.imageSmoothingQuality = 'high';
		c.drawImage(penuh, 0, 0, lebar, tinggi);
		const titik = c.getImageData(0, 0, lebar, tinggi);
		const data = await sampaiMuat(MAKS_BYTE_PUBLIK[ukuran], (quality) =>
			encode(titik, { quality })
		);
		if (!data) return { galat: 'Foto terlalu rumit untuk dikecilkan.', tetap: true };
		versi[ukuran] = data;
	}

	const og = new OffscreenCanvas(UKURAN_OG.lebar, UKURAN_OG.tinggi);
	const c = og.getContext('2d', { alpha: false });
	if (!c) return MEMORI;
	c.fillStyle = WARNA_LATAR;
	c.fillRect(0, 0, UKURAN_OG.lebar, UKURAN_OG.tinggi);
	const l = letakOg(foto.lebar, foto.tinggi);
	c.imageSmoothingQuality = 'high';
	c.drawImage(penuh, l.x, l.y, l.lebar, l.tinggi);
	const jpeg = await sampaiMuat(MAKS_BYTE_PUBLIK.og, async (mutu) => {
		const b = await og.convertToBlob({ type: 'image/jpeg', quality: mutu / 100 });
		return bersihkanJpeg(new Uint8Array(await b.arrayBuffer())).buffer;
	});
	if (!jpeg) return { galat: 'Foto terlalu rumit untuk dikecilkan.', tetap: true };
	return { versi: { ...(versi as VersiPublik), og: jpeg } };
}

addEventListener('message', ({ data: { berkas, area } }: MessageEvent<Tugas>) => {
	void (area ? buatPublik(berkas, area) : kompres(berkas))
		.catch((): Galat => ({ galat: 'Foto gagal diproses. Tutup aplikasi lain, lalu coba lagi.' }))
		.then((hasil) => {
			const pindah =
				'data' in hasil ? [hasil.data] : 'versi' in hasil ? Object.values(hasil.versi) : [];
			postMessage(hasil, { transfer: pindah });
		});
});

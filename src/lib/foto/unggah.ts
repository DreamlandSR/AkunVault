import type { Galat, Tugas, VersiPublik } from './kompres.worker.ts';
import type { AreaBlur } from './tutup.ts';

/** Berkasnya sendiri yang bermasalah; mengulang tidak akan membantu. */
export class GalatBerkas extends Error {}

export const buatPekerja = () =>
	new Worker(new URL('./kompres.worker.ts', import.meta.url), { type: 'module' });

/** Satu tugas pada satu waktu; pekerja yang sama dipakai bergantian. */
function jalankan<T extends object>(pekerja: Worker, tugas: Tugas): Promise<T> {
	return new Promise((selesai, gagal) => {
		pekerja.onmessage = ({ data }: MessageEvent<T | Galat>) => {
			if (!('galat' in data)) selesai(data);
			else gagal(data.tetap ? new GalatBerkas(data.galat) : new Error(data.galat));
		};
		pekerja.onerror = () => {
			gagal(new Error('Pengolah foto gagal dimuat. Periksa internet, lalu coba lagi.'));
		};
		pekerja.postMessage(tugas);
	});
}

export const kompresFoto = async (pekerja: Worker, berkas: Blob): Promise<ArrayBuffer> =>
	(await jalankan<{ data: ArrayBuffer }>(pekerja, { berkas })).data;

export const buatVersiPublik = async (
	pekerja: Worker,
	berkas: Blob,
	area: AreaBlur[]
): Promise<VersiPublik> =>
	(await jalankan<{ versi: VersiPublik }>(pekerja, { berkas, area })).versi;

/** Mengirim versi publik beserta area dan keterangannya. */
export async function kirimPublik(
	alamat: string,
	versi: VersiPublik,
	area: AreaBlur[],
	teksAlt: string
): Promise<void> {
	const data = new FormData();
	data.set('area', JSON.stringify(area));
	data.set('teksAlt', teksAlt);
	for (const [nama, isi] of Object.entries(versi)) data.set(nama, new Blob([isi]), nama);
	let r: Response;
	try {
		r = await fetch(alamat, {
			method: 'POST',
			body: data,
			headers: { accept: 'application/json' },
			signal: AbortSignal.timeout(90_000)
		});
	} catch {
		throw new Error('Koneksi terputus. Periksa internet, lalu coba lagi.');
	}
	if (!r.ok) throw new Error(pesanGalat(r.status, await r.text()));
}

/** Memakai XMLHttpRequest karena fetch tidak melaporkan kemajuan unggahan. */
export function kirimFoto(
	alamat: string,
	isi: ArrayBuffer,
	kemajuan: (persen: number) => void
): Promise<void> {
	return new Promise((selesai, gagal) => {
		const x = new XMLHttpRequest();
		x.open('PUT', alamat);
		x.setRequestHeader('content-type', 'image/webp');
		x.setRequestHeader('accept', 'application/json');
		x.timeout = 90_000;
		x.upload.onprogress = (e) => {
			if (e.lengthComputable) kemajuan(Math.round((e.loaded / e.total) * 100));
		};
		x.onload = () => {
			if (x.status >= 200 && x.status < 300) selesai();
			else gagal(new Error(pesanGalat(x.status, x.responseText)));
		};
		x.onerror = () => {
			gagal(new Error('Koneksi terputus. Periksa internet, lalu coba lagi.'));
		};
		x.ontimeout = () => {
			gagal(new Error('Terlalu lama. Periksa internet, lalu coba lagi.'));
		};
		x.send(isi);
	});
}

function pesanGalat(status: number, isi: string): string {
	if (status === 401) return 'Sesi berakhir. Masuk lagi untuk melanjutkan.';
	try {
		const { message } = JSON.parse(isi) as { message?: unknown };
		if (typeof message === 'string') return message;
	} catch {
		// Jawaban bukan dari aplikasi, misalnya halaman galat Cloudflare.
	}
	return 'Server sedang terganggu. Tunggu sebentar, lalu coba lagi.';
}

import type { HasilKompres } from './kompres.worker.ts';

/** Berkasnya sendiri yang bermasalah; mengulang tidak akan membantu. */
export class GalatBerkas extends Error {}

export const buatPekerja = () =>
	new Worker(new URL('./kompres.worker.ts', import.meta.url), { type: 'module' });

/** Satu foto pada satu waktu; pekerja yang sama dipakai bergantian. */
export function kompresFoto(pekerja: Worker, berkas: Blob): Promise<ArrayBuffer> {
	return new Promise((selesai, gagal) => {
		pekerja.onmessage = ({ data }: MessageEvent<HasilKompres>) => {
			if ('galat' in data) gagal(data.tetap ? new GalatBerkas(data.galat) : new Error(data.galat));
			else selesai(data.data);
		};
		pekerja.onerror = () => {
			gagal(new Error('Pengolah foto gagal dimuat. Periksa internet, lalu coba lagi.'));
		};
		pekerja.postMessage(berkas);
	});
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
			else gagal(new Error(pesanGalat(x)));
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

function pesanGalat(x: XMLHttpRequest): string {
	if (x.status === 401) return 'Sesi berakhir. Masuk lagi untuk melanjutkan.';
	try {
		const { message } = JSON.parse(x.responseText) as { message?: unknown };
		if (typeof message === 'string') return message;
	} catch {
		// Jawaban bukan dari aplikasi, misalnya halaman galat Cloudflare.
	}
	return 'Server sedang terganggu. Tunggu sebentar, lalu coba lagi.';
}

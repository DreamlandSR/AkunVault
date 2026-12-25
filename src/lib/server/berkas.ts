import { AwsClient } from 'aws4fetch';

/** Penyimpanan privat untuk foto asli. */
export type Berkas = {
	simpan(kunci: string, isi: Uint8Array<ArrayBuffer>): Promise<void>;
	/** null bila berkasnya tidak ada. */
	baca(kunci: string): Promise<ReadableStream | null>;
	/** Tidak gagal bila berkasnya memang sudah tidak ada. */
	hapus(kunci: string): Promise<void>;
};

type Pengaturan = {
	endpoint: string;
	region: string;
	bucket: string;
	idKunci: string;
	kunciRahasia: string;
	ambil?: typeof fetch;
};

/** Pesan galat tidak pernah memuat alamat berkas, karena galat masuk ke log. */
async function tolak(r: Response): Promise<never> {
	const kode = /<Code>(\w+)<\/Code>/.exec(await r.text())?.[1] ?? 'tanpa kode';
	throw new Error(`Penyimpanan foto menolak: ${r.status} ${kode}`);
}

export function buatBerkas(p: Pengaturan): Berkas {
	const aws = new AwsClient({
		accessKeyId: p.idKunci,
		secretAccessKey: p.kunciRahasia,
		service: 's3',
		region: p.region
	});
	const kirim = async (method: string, kunci: string, isi?: Uint8Array<ArrayBuffer>) => {
		const alamat = `${p.endpoint.replace(/\/+$/, '')}/${p.bucket}/${kunci}`;
		for (let coba = 1; ; coba++) {
			const permintaan = await aws.sign(alamat, {
				method,
				body: isi,
				headers: isi ? { 'content-type': 'image/webp' } : undefined
			});
			// Semua operasi di sini aman diulang: hasilnya sama walau dijalankan dua kali.
			const r = await (p.ambil ?? fetch)(permintaan);
			if (r.status < 500 || coba === 3) return r;
			await r.body?.cancel();
			await new Promise((s) => setTimeout(s, 200 * coba));
		}
	};
	return {
		async simpan(kunci, isi) {
			const r = await kirim('PUT', kunci, isi);
			if (!r.ok) await tolak(r);
			await r.body?.cancel();
		},
		async baca(kunci) {
			const r = await kirim('GET', kunci);
			if (r.status === 404) {
				await r.body?.cancel();
				return null;
			}
			if (!r.ok) await tolak(r);
			return r.body;
		},
		async hapus(kunci) {
			const r = await kirim('DELETE', kunci);
			if (!r.ok && r.status !== 404) await tolak(r);
			await r.body?.cancel();
		}
	};
}

import { describe, expect, it } from 'vitest';
import { buatBerkas } from './berkas.ts';

function siapkan(jawaban: (n: number) => Response) {
	const diminta: Request[] = [];
	const berkas = buatBerkas({
		endpoint: 'https://gudang.contoh/',
		region: 'ap-southeast-1',
		bucket: 'foto',
		idKunci: 'id',
		kunciRahasia: 'rahasia-sekali',
		ambil: (r) => {
			diminta.push(r as Request);
			return Promise.resolve(jawaban(diminta.length));
		}
	});
	return { berkas, diminta };
}
const isi = new Uint8Array([1, 2, 3]);

describe('buatBerkas', () => {
	it('menandatangani permintaan dengan alamat bergaya path', async () => {
		const { berkas, diminta } = siapkan(() => new Response(null, { status: 200 }));
		await berkas.simpan('asli/a/b.webp', isi);
		const [r] = diminta;
		expect(r.method).toBe('PUT');
		expect(r.url).toBe('https://gudang.contoh/foto/asli/a/b.webp');
		expect(r.headers.get('authorization')).toMatch(/^AWS4-HMAC-SHA256 .*ap-southeast-1\/s3\//);
		expect(r.headers.get('authorization')).not.toContain('rahasia-sekali');
		expect(new Uint8Array(await r.arrayBuffer())).toEqual(isi);
	});

	it('mencoba ulang gangguan server, tetapi tidak penolakan', async () => {
		const pulih = siapkan((n) => new Response(null, { status: n < 3 ? 503 : 200 }));
		await pulih.berkas.simpan('k', isi);
		expect(pulih.diminta).toHaveLength(3);

		const ditolak = siapkan(
			() =>
				new Response('<Error><Code>InvalidAccessKeyId</Code><Key>k-rahasia</Key></Error>', {
					status: 403
				})
		);
		const galat = await ditolak.berkas.simpan('k-rahasia', isi).catch((e: unknown) => String(e));
		expect(galat).toBe('Error: Penyimpanan foto menolak: 403 InvalidAccessKeyId');
		expect(ditolak.diminta).toHaveLength(1);
	});

	it('menganggap berkas yang sudah tidak ada sebagai terhapus', async () => {
		const { berkas } = siapkan(() => new Response(null, { status: 404 }));
		await expect(berkas.hapus('k')).resolves.toBeUndefined();
		expect(await berkas.baca('k')).toBeNull();
	});
});

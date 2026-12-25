import { describe, expect, it, vi } from 'vitest';
import { buatAmbilUlang } from './ambil-ulang.ts';

const BATAS = [20, 20, 20];
const baca = { body: JSON.stringify({ query: 'select 1', params: [] }) };
const macet = (_: string, isi: RequestInit) =>
	new Promise<Response>((_, tolak) => {
		isi.signal?.addEventListener('abort', () => tolak(new Error('macet')));
	});

describe('coba ulang koneksi Neon', () => {
	it('mengulang pembacaan yang macet atau putus', async () => {
		const ambil = vi
			.fn(macet)
			.mockImplementationOnce(macet)
			.mockRejectedValueOnce(new Error('putus'))
			.mockResolvedValueOnce(new Response('ok'));
		expect(await (await buatAmbilUlang(ambil, BATAS)('x', baca)).text()).toBe('ok');
		expect(ambil).toHaveBeenCalledTimes(3);
	});

	it('menyerah setelah tiga kali', async () => {
		const ambil = vi.fn(macet);
		await expect(buatAmbilUlang(ambil, BATAS)('x', baca)).rejects.toThrow('macet');
		expect(ambil).toHaveBeenCalledTimes(3);
	});

	it.each([
		{ query: 'insert into sesi values ($1)', params: ['a'] },
		{ query: 'update game set nama = $1', params: ['select'] },
		{ queries: [{ query: 'select 1', params: [] }] }
	])('tidak mengulang penulisan: %j', async (badan) => {
		const ambil = vi.fn(macet).mockRejectedValue(new Error('putus'));
		await expect(
			buatAmbilUlang(ambil, BATAS)('x', { body: JSON.stringify(badan) })
		).rejects.toThrow('putus');
		expect(ambil).toHaveBeenCalledTimes(1);
	});

	it('tidak mengulang jawaban galat dari Neon', async () => {
		const ambil = vi.fn(macet).mockResolvedValue(new Response('', { status: 400 }));
		expect((await buatAmbilUlang(ambil, BATAS)('x', baca)).status).toBe(400);
		expect(ambil).toHaveBeenCalledTimes(1);
	});
});

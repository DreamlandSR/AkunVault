import { expect, it } from 'vitest';
import { kelompokkanItem } from './item.ts';

it('mengelompokkan baris di bawah judul bertitik dua', () => {
	expect(
		kelompokkanItem([
			'5 limit + sign',
			'Kendaraan limit :',
			'- 3 Porsche',
			'- Draco',
			'Title:',
			'100k crucible',
			'Rank 88'
		])
	).toEqual([
		{ nama: '5 limit + sign', isi: [] },
		{ nama: 'Kendaraan limit', isi: ['3 Porsche', 'Draco'] },
		{ nama: 'Title', isi: ['100k crucible', 'Rank 88'] }
	]);
});

it('baris tanpa tanda mengakhiri kelompok bertanda, dan daftar biasa tidak berubah', () => {
	expect(kelompokkanItem(['Senjata:', '- Pedang', 'Skin 12:30', '- Topi'])).toEqual([
		{ nama: 'Senjata', isi: ['Pedang'] },
		{ nama: 'Skin 12:30', isi: [] },
		{ nama: 'Topi', isi: [] }
	]);
	expect(kelompokkanItem([])).toEqual([]);
});

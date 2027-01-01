// Tampilan foto layar penuh. Diimpor hanya saat pembeli membuka foto, supaya halaman tetap ringan.
import PhotoSwipe from 'photoswipe';
import 'photoswipe/style.css';
import './galeri.css';
import type { KAMUS } from '../bahasa/kamus.ts';
import type { FotoPublik } from '../katalog/tipe.ts';
import { alamatFoto, sumberFoto } from './sumber.ts';
import { ukuranVersi } from './tutup.ts';

type Pilihan = {
	foto: (FotoPublik & { alt: string })[];
	mulai: number;
	judul: string;
	teks: (typeof KAMUS)['id']['foto'];
	saatPindah: (nomor: number) => void;
	saatTerbuka: () => void;
	saatTutup: () => void;
	saatSelesai: () => void;
};

/** Piksel yang digeser setiap kali tombol panah ditekan saat foto diperbesar. */
const GESER = 80;
/** Tinggi bilah tombol; sama dengan galeri.css. */
const BILAH = 72;
const ARAH: Record<string, [number, number]> = {
	ArrowLeft: [GESER, 0],
	ArrowRight: [-GESER, 0],
	ArrowUp: [0, GESER],
	ArrowDown: [0, -GESER]
};

export function bukaGaleri(p: Pilihan): PhotoSwipe {
	const galeri = new PhotoSwipe({
		dataSource: p.foto.map((f) => {
			const { lebar, tinggi } = ukuranVersi(f, 1920);
			return {
				src: alamatFoto(f.kunci, 1920),
				srcset: sumberFoto(f),
				width: lebar,
				height: tinggi,
				alt: f.alt
			};
		}),
		index: p.mulai,
		loop: false,
		bgOpacity: 1,
		// Bilah atas, serta tombol pindah di layar lebar, tidak menutupi foto.
		paddingFn: (layar) => ({
			top: BILAH,
			bottom: p.foto.length > 1 && layar.x > 1000 ? BILAH : 0,
			left: 0,
			right: 0
		}),
		// Tanpa animasi: PhotoSwipe mengabaikan tombol Tutup selama foto masih memudar masuk.
		showHideAnimationType: 'none',
		wheelToZoom: true,
		// Selalu terasa membesar, termasuk di layar lebar.
		secondaryZoomLevel: (z) => Math.max(Math.min(1, z.fit * 3), z.fit * 2),
		returnFocus: false,
		indexIndicatorSep: p.teks.pemisah,
		errorMsg: p.teks.gagal,
		// Aksi memakai kata, bukan ikon (DESAIN bagian 10). Judul kosong: kata itulah namanya.
		closeSVG: p.teks.tutup,
		closeTitle: '',
		zoomSVG: `<span class="galeri-perbesar">${p.teks.besarkan}</span><span class="galeri-paskan">${p.teks.paskan}</span>`,
		zoomTitle: '',
		arrowPrevSVG: p.teks.sebelumnya,
		arrowPrevTitle: '',
		arrowNextSVG: p.teks.berikutnya,
		arrowNextTitle: ''
	});
	galeri.on('change', () => p.saatPindah(galeri.currIndex));
	// Bawaannya panah kiri dan kanan selalu pindah foto, sehingga tepi foto yang diperbesar tidak
	// terjangkau dengan keyboard.
	galeri.on('keydown', (e) => {
		const tombol = e.originalEvent;
		const slide = galeri.currSlide;
		const arah = ARAH[tombol.key];
		if (!arah || !slide || slide.currZoomLevel <= slide.zoomLevels.fit) return;
		if (tombol.ctrlKey || tombol.metaKey || tombol.altKey || tombol.shiftKey) return;
		e.preventDefault();
		tombol.preventDefault();
		slide.panTo(slide.pan.x + arah[0], slide.pan.y + arah[1]);
	});
	galeri.on('openingAnimationEnd', p.saatTerbuka);
	galeri.on('close', p.saatTutup);
	galeri.on('destroy', p.saatSelesai);
	galeri.init();
	galeri.element?.setAttribute('aria-label', p.judul);
	galeri.element?.setAttribute('aria-modal', 'true');
	return galeri;
}

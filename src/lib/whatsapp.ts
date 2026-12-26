export const CARA_TRANSAKSI = ['Langsung', 'Rekber'] as const;
export type CaraTransaksi = (typeof CARA_TRANSAKSI)[number];

type Pertanyaan = {
	/** Berawalan 62, tanpa tanda baca. */
	nomor: string;
	kode: string;
	nama: string;
	cara: CaraTransaksi;
	/** Alamat lengkap halaman akun. */
	tautan: string;
};

/** Membuka WhatsApp dengan pertanyaan yang sudah terisi. */
export function tautanWa({ nomor, kode, nama, cara, tautan }: Pertanyaan): string {
	const pesan = `Halo, saya mau tanya akun ${kode} (${nama}). Cara transaksi: ${cara}. ${tautan}`;
	return `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}`;
}

const jamJakarta = new Intl.DateTimeFormat('en-GB', {
	timeZone: 'Asia/Jakarta',
	hour: '2-digit',
	minute: '2-digit',
	hourCycle: 'h23'
});

/** Jam ditulis "07:00". Jam tutup boleh lewat tengah malam, misalnya 20:00 sampai 02:00. */
export function dalamJamBalas(buka: string, tutup: string, waktu: Date): boolean {
	const kini = jamJakarta.format(waktu);
	return buka < tutup ? kini >= buka && kini < tutup : kini >= buka || kini < tutup;
}

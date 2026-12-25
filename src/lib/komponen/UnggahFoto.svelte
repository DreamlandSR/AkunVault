<script lang="ts">
	import { onDestroy } from 'svelte';
	import { beforeNavigate, invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { MAKS_BYTE_PILIHAN, MAKS_FOTO } from '#lib/foto/batas.ts';
	import { buatPekerja, GalatBerkas, kirimFoto, kompresFoto } from '#lib/foto/unggah.ts';

	let { akunId, jumlah }: { akunId: string; jumlah: number } = $props();

	type Item = {
		id: string;
		berkas: File;
		tahap: 'menunggu' | 'menyiapkan' | 'mengirim' | 'selesai' | 'gagal';
		persen: number;
		galat: string;
		bisaDiulang: boolean;
	};
	const LABEL = {
		menunggu: 'Menunggu',
		menyiapkan: 'Mengecilkan foto',
		mengirim: 'Mengirim',
		selesai: 'Selesai',
		gagal: 'Gagal'
	};

	let antrean = $state<Item[]>([]);
	let sibuk = $state(false);
	let catatan = $state('');
	let pekerja: Worker | undefined;

	const selesai = $derived(antrean.filter((i) => i.tahap === 'selesai').length);
	const gagal = $derived(antrean.filter((i) => i.tahap === 'gagal').length);
	const sisa = $derived(MAKS_FOTO - jumlah);

	function pilih(e: Event & { currentTarget: HTMLInputElement }) {
		const berkas = [...(e.currentTarget.files ?? [])];
		e.currentTarget.value = '';
		if (!berkas.length) return;
		const muat = berkas.slice(0, sisa);
		catatan =
			muat.length < berkas.length
				? `${berkas.length - muat.length} foto terakhir dilewati, karena satu akun maksimal ${MAKS_FOTO} foto.`
				: '';
		antrean = muat.map((b) => {
			const besar = b.size > MAKS_BYTE_PILIHAN;
			return {
				id: crypto.randomUUID(),
				berkas: b,
				tahap: besar ? 'gagal' : 'menunggu',
				persen: 0,
				galat: besar ? 'Ukurannya lebih dari 10 MB. Pilih foto yang lebih kecil.' : '',
				bisaDiulang: !besar
			};
		});
		void jalankan();
	}

	/** Satu per satu, supaya memori HP tidak penuh dan urutannya sesuai pilihan. */
	async function jalankan() {
		if (sibuk) return;
		sibuk = true;
		let berubah = false;
		let item: Item | undefined;
		while ((item = antrean.find((i) => i.tahap === 'menunggu'))) {
			try {
				item.tahap = 'menyiapkan';
				pekerja ??= buatPekerja();
				const isi = await kompresFoto(pekerja, item.berkas);
				item.tahap = 'mengirim';
				const tujuan = item;
				await kirimFoto(
					resolve('/admin/api/akun/[id]/foto/[fotoId]', { id: akunId, fotoId: item.id }),
					isi,
					(persen) => (tujuan.persen = persen)
				);
				item.tahap = 'selesai';
				berubah = true;
			} catch (e) {
				item.tahap = 'gagal';
				item.bisaDiulang = !(e instanceof GalatBerkas);
				item.galat = e instanceof Error ? e.message : 'Foto gagal diunggah.';
				// Pekerja yang galat bisa tersangkut, jadi foto berikutnya memakai yang baru.
				pekerja?.terminate();
				pekerja = undefined;
			}
		}
		if (berubah) await invalidateAll();
		sibuk = false;
	}

	function ulangi(daftar: Item[]) {
		for (const i of daftar) {
			i.tahap = 'menunggu';
			i.persen = 0;
			i.galat = '';
		}
		void jalankan();
	}
	const bisaDiulang = (i: Item) => i.tahap === 'gagal' && i.bisaDiulang;

	beforeNavigate(({ cancel, type }) => {
		if (!sibuk) return;
		if (type === 'leave' || !confirm('Foto masih diunggah. Tinggalkan halaman ini?')) cancel();
	});
	onDestroy(() => pekerja?.terminate());
</script>

<div class="pilih">
	<input
		id="pilih-foto"
		class="sr"
		type="file"
		multiple
		accept="image/jpeg,image/png,image/webp"
		disabled={sibuk || sisa <= 0}
		aria-describedby="bantuan-foto"
		onchange={pilih}
	/>
	<label for="pilih-foto" class="tombol">Tambah foto</label>
	<p class="bantuan" id="bantuan-foto">
		{#if sisa > 0}JPEG, PNG, atau WebP sampai 10 MB. Bisa pilih {sisa} foto lagi.
		{:else}Sudah {MAKS_FOTO} foto. Hapus salah satu untuk menambah yang baru.{/if}
	</p>
</div>

<div aria-live="polite">
	{#if catatan}<p class="pesan-error">{catatan}</p>{/if}
	{#if antrean.length}
		<p class="ringkas">
			<strong>
				{selesai} dari {antrean.length} foto terunggah{gagal ? `, ${gagal} gagal` : ''}.
			</strong>
			{#if sibuk}Jangan tutup halaman ini.{/if}
		</p>
	{/if}
</div>

{#if antrean.length && (sibuk || gagal)}
	<ul class="antrean">
		{#each antrean as i (i.id)}
			<li>
				<span class="nama">{i.berkas.name}</span>
				<span class={['tahap', i.tahap === 'gagal' && 'pesan-error']}>
					{i.tahap === 'gagal' ? i.galat : LABEL[i.tahap]}
				</span>
				{#if i.tahap === 'mengirim'}
					<progress max="100" value={i.persen} aria-label="Kemajuan {i.berkas.name}"></progress>
				{:else if bisaDiulang(i)}
					<button type="button" class="tautan" onclick={() => ulangi([i])}>
						Coba lagi<span class="sr"> {i.berkas.name}</span>
					</button>
				{/if}
			</li>
		{/each}
	</ul>
	{#if !sibuk && antrean.filter(bisaDiulang).length > 1}
		<button
			type="button"
			class="tombol tombol--kedua"
			onclick={() => ulangi(antrean.filter(bisaDiulang))}
		>
			Coba lagi semua yang gagal
		</button>
	{/if}
{/if}

<style>
	.pilih {
		position: relative;
		display: grid;
		justify-items: start;
		gap: var(--s-2);
	}
	input:focus-visible + label {
		outline: 3px solid var(--warna-fokus);
		outline-offset: 2px;
	}
	input:disabled + label {
		opacity: 0.5;
		cursor: not-allowed;
	}
	.ringkas {
		margin-top: var(--s-4);
	}
	.antrean {
		display: grid;
		margin: var(--s-3) 0;
		padding: 0;
		list-style: none;
	}
	.antrean li {
		display: grid;
		gap: var(--s-1);
		padding: var(--s-3) 0;
		border-top: 1px solid var(--warna-garis);
	}
	.nama {
		overflow-wrap: anywhere;
	}
	.tahap {
		font-size: var(--ukuran-1);
	}
	progress {
		width: 100%;
		accent-color: var(--warna-aksen);
	}
	.antrean .tautan {
		justify-self: start;
	}
</style>

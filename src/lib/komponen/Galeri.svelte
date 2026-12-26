<script lang="ts">
	import { onDestroy } from 'svelte';
	import { pushState } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { alamatFoto, sumberFoto } from '#lib/foto/sumber.ts';
	import type { FotoPublik } from '#lib/katalog/tipe.ts';
	import type { bukaGaleri } from '#lib/foto/galeri.ts';

	type Props = { foto: FotoPublik[]; kode: string; pudar: boolean };
	let { foto, kode, pudar }: Props = $props();

	const daftar = $derived(
		foto.map((f, i) => ({ ...f, alt: f.alt || `Foto ${i + 1} dari akun ${kode}` }))
	);

	let geser: HTMLDivElement;
	let nomor = $state(0);
	let galeri: ReturnType<typeof bukaGaleri> | undefined;
	let memuat = false;
	let selesai = false;

	const tampilkan = (i: number) => geser.scrollTo({ left: i * geser.clientWidth });

	function saatGeser() {
		nomor = Math.min(foto.length - 1, Math.round(geser.scrollLeft / geser.clientWidth));
	}

	async function perbesar(e: MouseEvent & { currentTarget: HTMLAnchorElement }, i: number) {
		if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
		e.preventDefault();
		if (galeri || memuat) return;
		const alamat = e.currentTarget.href;
		memuat = true;
		try {
			const modul = await import('#lib/foto/galeri.ts');
			if (selesai) return;
			// Tombol kembali di HP menutup foto, bukan meninggalkan halaman akun. Dicatat sebelum foto
			// dibuka, supaya foto yang langsung ditutup tidak menyisakan satu langkah di riwayat.
			await pushState('', { galeri: true });
			if (selesai || !page.state.galeri) return;
			galeri = modul.bukaGaleri({
				foto: daftar,
				mulai: i,
				judul: `Foto akun ${kode}`,
				saatPindah: tampilkan,
				saatTerbuka: () => {
					if (!page.state.galeri) galeri?.close();
				},
				saatTutup: () => {
					if (page.state.galeri) history.back();
				},
				saatSelesai: () => {
					const terakhir = galeri?.currIndex ?? i;
					galeri = undefined;
					geser?.querySelectorAll('a')[terakhir]?.focus({ preventScroll: true });
				}
			});
		} catch {
			// Galeri gagal diunduh: buka fotonya langsung.
			location.assign(alamat);
		} finally {
			memuat = false;
		}
	}

	$effect(() => {
		if (!page.state.galeri) galeri?.close();
	});
	onDestroy(() => {
		selesai = true;
		galeri?.destroy();
	});
</script>

<div class="geser" role="group" aria-label="Foto akun" bind:this={geser} onscroll={saatGeser}>
	{#each daftar as f, i (f.kunci)}
		<a
			href={resolve('/foto/[kunci]/[ukuran]', { kunci: f.kunci, ukuran: '1920' })}
			aria-label="Perbesar foto {i + 1}: {f.alt}"
			onclick={(e) => perbesar(e, i)}
		>
			<img
				src={alamatFoto(f.kunci, 960)}
				srcset={sumberFoto(f)}
				sizes="(max-width: 1000px) 100vw, (max-width: 1280px) calc(100vw - 408px), 872px"
				width={f.lebar}
				height={f.tinggi}
				alt=""
				class={{ 'foto-terjual': pudar }}
				loading={i ? 'lazy' : 'eager'}
				fetchpriority={i ? undefined : 'high'}
			/>
		</a>
	{/each}
</div>
{#if foto.length > 1}
	<div class="kecil">
		{#each daftar as f, i (f.kunci)}
			<button
				type="button"
				aria-label="Tampilkan foto {i + 1}"
				aria-pressed={i === nomor}
				onclick={() => tampilkan(i)}
			>
				<img src={alamatFoto(f.kunci, 480)} alt="" loading="lazy" />
			</button>
		{/each}
	</div>
{/if}
<p class="hitung redup">
	{#if foto.length > 1}
		<span aria-live="polite">Foto {nomor + 1} dari {foto.length}.</span>
		Geser untuk foto lain, tekan untuk memperbesar.
	{:else}Tekan foto untuk memperbesar.{/if}
</p>

<style>
	.geser {
		display: flex;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
	}
	.geser a {
		flex: 0 0 100%;
		scroll-snap-align: start;
		cursor: zoom-in;
	}
	/* Di dalam foto dan dua warna, supaya terlihat di atas gambar apa pun. */
	.geser a:focus-visible {
		position: relative;
		outline: none;
	}
	.geser a:focus-visible::after {
		content: '';
		position: absolute;
		inset: 0;
		border: 4px solid #fff;
		box-shadow: inset 0 0 0 3px var(--warna-fokus);
	}
	.kecil {
		display: grid;
		grid-template-columns: repeat(8, 1fr);
		gap: var(--s-2);
		margin-top: var(--s-2);
	}
	.kecil button {
		padding: 0;
		border: 0;
		background: none;
		cursor: pointer;
	}
	.kecil [aria-pressed='true'] {
		outline: 3px solid var(--warna-teks);
	}
	.kecil button:focus-visible {
		outline: 3px solid var(--warna-aksen);
		outline-offset: 2px;
	}
	.hitung {
		padding: var(--s-2) 0;
	}
	@media (max-width: 1000px) {
		.kecil {
			display: none;
		}
		.hitung {
			padding-inline: var(--s-4);
		}
	}
</style>

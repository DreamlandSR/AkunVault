<script lang="ts">
	import { onDestroy } from 'svelte';
	import { pushState } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { pakaiBahasa } from '#lib/bahasa/pakai.ts';
	import { alamatFoto, sumberFoto } from '#lib/foto/sumber.ts';
	import type { FotoPublik } from '#lib/katalog/tipe.ts';
	import type { bukaGaleri } from '#lib/foto/galeri.ts';

	type Props = { foto: FotoPublik[]; kode: string; pudar: boolean };
	let { foto, kode, pudar }: Props = $props();
	const { t } = $derived(pakaiBahasa());
	const daftar = $derived(foto.map((f, i) => ({ ...f, alt: f.alt || t.foto.alt(i + 1, kode) })));

	let geser: HTMLDivElement;
	let kecil = $state<HTMLDivElement>();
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
				judul: t.foto.judul(kode),
				teks: t.foto,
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

	// Foto kecil yang sedang tampil selalu terlihat di deretnya.
	$effect(() => {
		const t = kecil?.children[nomor] as HTMLElement | undefined;
		if (kecil && t)
			kecil.scrollTo({ left: t.offsetLeft - (kecil.clientWidth - t.offsetWidth) / 2 });
	});
	$effect(() => {
		if (!page.state.galeri) galeri?.close();
	});
	onDestroy(() => {
		selesai = true;
		galeri?.destroy();
	});
</script>

<div class="geser" role="group" aria-label={t.foto.daftar} bind:this={geser} onscroll={saatGeser}>
	{#each daftar as f, i (f.kunci)}
		<a
			href={resolve('/foto/[kunci]/[ukuran]', { kunci: f.kunci, ukuran: '1920' })}
			aria-label={t.foto.perbesar(i + 1, f.alt)}
			onclick={(e) => perbesar(e, i)}
		>
			<img
				src={alamatFoto(f.kunci, 960)}
				srcset={sumberFoto(f)}
				sizes="(max-width: 1000px) 100vw, (max-width: 1280px) calc(100vw - 464px), 816px"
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
	<div class="kecil" bind:this={kecil}>
		{#each daftar as f, i (f.kunci)}
			<button
				type="button"
				aria-label={t.foto.tampilkan(i + 1)}
				aria-pressed={i === nomor}
				onclick={() => tampilkan(i)}
			>
				<img src={alamatFoto(f.kunci, 480)} alt="" loading="lazy" />
			</button>
		{/each}
	</div>
{/if}
<p class="hitung">
	{#if foto.length > 1}
		<span aria-live="polite">{t.foto.hitung(nomor + 1, foto.length)}</span>
		<span class="petunjuk">{t.foto.petunjuk}</span>
	{:else}<span class="petunjuk">{t.foto.petunjukSatu}</span>{/if}
</p>

<style>
	.geser {
		display: flex;
		border-radius: var(--radius);
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
		box-shadow: 0 24px 40px -20px #000;
	}
	.geser img {
		background: #0c1d16;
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
		position: relative;
		display: grid;
		grid-template-columns: repeat(8, 1fr);
		gap: var(--s-2);
		margin-top: var(--s-3);
	}
	.kecil button {
		padding: 0;
		border: 0;
		border-radius: 5px;
		overflow: hidden;
		background: none;
		cursor: pointer;
	}
	.kecil img {
		opacity: 0.72;
	}
	.kecil button:hover img,
	.kecil [aria-pressed='true'] img {
		opacity: 1;
	}
	.kecil [aria-pressed='true'] {
		box-shadow:
			0 0 0 2px var(--warna-alas),
			0 0 0 4px var(--warna-terang);
	}
	.hitung {
		margin-top: var(--s-3);
		color: var(--warna-terang-2);
		font-size: var(--ukuran-1);
	}
	@media (max-width: 1000px) {
		/* Tali label lewat di kiri keterangan ini. */
		.hitung {
			padding-left: 58px;
		}
	}
	@media (max-width: 760px) {
		.geser {
			margin-inline: calc(-1 * var(--s-4));
			border-radius: 0;
			box-shadow: none;
		}
		.kecil {
			display: flex;
			gap: 6px;
			margin: 6px calc(-1 * var(--s-4)) 0;
			padding: 4px var(--s-4);
			overflow-x: auto;
			scrollbar-width: none;
		}
		.kecil button {
			flex: none;
			width: 74px;
		}
		/* Di baris teratas, antara "Kembali ke katalog" dan "Bagikan". */
		.hitung {
			position: absolute;
			inset: 0 68px auto 140px;
			margin: 0;
			padding: 0;
			line-height: 40px;
			text-align: center;
			pointer-events: none;
		}
		.petunjuk {
			display: none;
		}
	}
</style>

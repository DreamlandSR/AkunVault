<script lang="ts">
	import { resolve } from '$app/paths';
	import KartuAkun from '#lib/komponen/KartuAkun.svelte';
	import PilihGame from '#lib/komponen/PilihGame.svelte';
	import Pratinjau from '#lib/komponen/Pratinjau.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const utama = $derived(data.akun.at(0));
	const lain = $derived(data.akun.slice(1));
</script>

<Pratinjau
	judul="Akun game yang dijual"
	keterangan="Lihat isi akun game lewat fotonya, bandingkan harganya, lalu tanya penjualnya."
	jalur={resolve('/(publik)')}
	foto={utama && { data: utama.sampul, alt: `Foto akun ${utama.kode}` }}
/>

<h1 class="sr">Akun game yang dijual</h1>
{#if data.game.length}<PilihGame game={data.game} />{/if}

{#if utama}
	<KartuAkun
		akun={utama}
		utama
		ukuran="(max-width: 1000px) 100vw, (max-width: 1280px) calc(100vw - 398px), 882px"
	/>
	{#if lain.length}
		<section class="lain" aria-label="Akun lainnya">
			{#each lain as a, i (a.kode)}
				<KartuAkun
					akun={a}
					ukuran={i % 2
						? '(max-width: 760px) 100vw, (max-width: 1280px) 42vw, 500px'
						: '(max-width: 760px) 100vw, (max-width: 1280px) 58vw, 700px'}
				/>
			{/each}
		</section>
	{/if}
	<p class="semua">
		<a class="tombol tombol--kedua" href={resolve('/(publik)/katalog')}>Bandingkan semua akun</a>
	</p>
{:else if data.adaTerjual}
	<section class="kosong">
		<h2>Semua akun sudah terjual</h2>
		<p>Belum ada akun baru. Akun yang sudah terjual masih bisa dilihat isinya.</p>
		<a class="tombol tombol--kedua" href={resolve('/(publik)/katalog?status=terjual')}>
			Lihat akun yang terjual
		</a>
	</section>
{:else}
	<section class="kosong">
		<h2>Belum ada akun yang dijual</h2>
		<p>Akun akan tampil di sini setelah diterbitkan penjual. Sementara itu, baca cara belinya.</p>
		<a class="tombol tombol--kedua" href={resolve('/(publik)/cara-beli')}>Baca cara beli</a>
	</section>
{/if}

<section class="cara" id="cara-beli" aria-labelledby="judul-cara">
	<h2 id="judul-cara">Cara beli</h2>
	<div>
		<ol>
			<li>Pilih akun dan lihat semua fotonya.</li>
			<li>
				Pilih cara transaksi: langsung dengan penjual, atau lewat rekber yang disepakati bersama.
			</li>
			<li>Tekan "Tanya akun ini". WhatsApp terbuka dengan kode dan nama akun yang sudah terisi.</li>
		</ol>
		<p class="catatan redup">
			{data.garansi ? `Garansi: ${data.garansi}` : 'Ketentuan garansi belum diisi oleh penjual.'}
		</p>
		<p class="catatan redup">
			Penerbit game dapat melarang jual beli akun.
			<a href={resolve('/(publik)/cara-beli')}>Baca cara beli lengkap dan risikonya</a> sebelum membayar.
		</p>
	</div>
</section>

<style>
	.lain {
		display: grid;
		grid-template-columns: 7fr 5fr;
		gap: 44px var(--s-6);
		align-items: start;
		margin: 44px 0 var(--s-5);
	}
	.semua {
		margin-top: var(--s-5);
	}
	.kosong h2 {
		font-size: var(--ukuran-4);
	}
	.cara {
		display: grid;
		grid-template-columns: 4fr 8fr;
		gap: var(--s-5) var(--s-6);
		margin-top: var(--s-8);
		padding-top: var(--s-6);
		border-top: 1px solid var(--warna-garis);
	}
	.cara h2 {
		font-size: var(--ukuran-5);
	}
	.cara ol {
		counter-reset: n;
		display: grid;
		gap: var(--s-4);
		max-width: var(--lebar-baca);
	}
	.cara li {
		counter-increment: n;
		display: grid;
		grid-template-columns: 32px 1fr;
	}
	.cara li::before {
		content: counter(n) '.';
		font-weight: 800;
	}
	.catatan {
		margin-top: var(--s-4);
		max-width: var(--lebar-baca);
		white-space: pre-line;
		overflow-wrap: anywhere;
	}
	@media (min-width: 761px) {
		.kosong {
			padding-inline: 0;
		}
	}
	@media (max-width: 1000px) {
		.lain {
			grid-template-columns: 1fr 1fr;
			gap: var(--s-6) var(--s-5);
		}
	}
	@media (max-width: 760px) {
		.lain {
			display: block;
			margin: 0;
		}
		.semua {
			margin-top: 0;
			padding: 0 var(--s-4);
		}
		.semua .tombol {
			width: 100%;
		}
		.cara {
			display: block;
			margin: var(--s-7) var(--s-4) 0;
		}
		.cara h2 {
			margin-bottom: var(--s-4);
			font-size: var(--ukuran-4);
		}
	}
</style>

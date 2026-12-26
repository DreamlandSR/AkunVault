<script lang="ts">
	import { resolve } from '$app/paths';
	import EtalaseAkun from '#lib/komponen/EtalaseAkun.svelte';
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

<section class="pembuka">
	<div class="alas"></div>
	<div class="beludru">
		<div class="teks">
			<div class="judul">
				<h1>Akun game yang dijual</h1>
				<p>Lihat isinya lewat foto, lalu tanya penjualnya di WhatsApp.</p>
			</div>
			{#if data.game.length}<div class="pilih"><PilihGame game={data.game} /></div>{/if}
		</div>
		{#if utama}<div class="utama"><KartuAkun akun={utama} /></div>{/if}
	</div>
</section>

{#if utama}
	<section class="lain">
		<div class="judul-bagian">
			{#if lain.length}<h2>Akun lainnya</h2>{/if}
			<a href={resolve('/(publik)/katalog')}>Lihat semua di katalog</a>
		</div>
		{#if lain.length}<EtalaseAkun akun={lain} judul="h3" />{/if}
	</section>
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
	.pembuka {
		display: grid;
	}
	.beludru {
		position: relative;
		grid-area: 1 / 1;
		min-width: 0;
		padding-top: var(--s-4);
		color: var(--warna-terang);
	}
	.teks {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		justify-content: space-between;
		gap: var(--s-4) var(--s-6);
		margin-bottom: var(--s-5);
	}
	.pilih {
		min-width: 0;
	}
	h1 {
		font-size: var(--ukuran-6);
		font-weight: 600;
	}
	.judul p {
		margin-top: var(--s-1);
		color: var(--warna-terang-2);
		font-size: 1rem;
		text-wrap: balance;
	}
	/* Tanpa akun unggulan, keterangannya menumpang di tepi alas. */
	.pembuka:not(:has(.utama)) .beludru {
		padding-bottom: 40px;
	}
	.kosong {
		margin-top: -40px;
		box-shadow: var(--bayang-2);
	}
	.lain {
		margin-top: 80px;
	}
	.judul-bagian {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--s-2) var(--s-5);
		margin-bottom: var(--s-3);
	}
	.judul-bagian h2 {
		font-size: var(--ukuran-4);
	}
	.judul-bagian a {
		display: inline-flex;
		align-items: center;
		min-height: 40px;
		font-weight: 600;
	}
	.cara {
		display: grid;
		grid-template-columns: 4fr 8fr;
		gap: var(--s-5) var(--s-6);
		margin-top: var(--s-8);
	}
	.cara h2 {
		font-size: var(--ukuran-5);
		font-weight: 600;
	}
	.cara ol {
		counter-reset: n;
	}
	.cara li {
		counter-increment: n;
		display: grid;
		grid-template-columns: 44px 1fr;
		align-items: baseline;
		padding: var(--s-3) 0;
		border-bottom: 1px solid var(--warna-garis);
		font-size: 1rem;
	}
	.cara li:first-child {
		padding-top: 0;
	}
	.cara li::before {
		content: counter(n);
		color: var(--warna-aksen);
		font-size: var(--ukuran-5);
		font-weight: 800;
		line-height: 1;
	}
	.catatan {
		margin-top: var(--s-4);
		max-width: var(--lebar-baca);
		white-space: pre-line;
		overflow-wrap: anywhere;
	}
	@media (max-width: 1000px) {
		/* Alas berhenti di tengah label. */
		.pembuka:has(.utama) .alas {
			margin-bottom: 110px;
		}
		.lain {
			margin-top: var(--s-6);
		}
	}
	@media (max-width: 760px) {
		.beludru {
			display: flex;
			flex-direction: column;
			padding-top: 0;
		}
		.teks {
			display: contents;
		}
		.judul {
			order: 1;
			padding: var(--s-3) 0;
		}
		.utama {
			order: 2;
		}
		h1 {
			font-size: var(--ukuran-5);
			font-weight: 700;
		}
		.judul p {
			margin-top: 2px;
			font-size: var(--ukuran-1);
		}
		.judul-bagian a {
			font-size: var(--ukuran-1);
		}
		.cara {
			display: block;
		}
		.cara h2 {
			margin-bottom: 10px;
			font-weight: 700;
		}
		.cara li {
			grid-template-columns: 28px 1fr;
			padding: 9px 0;
			font-size: inherit;
		}
		.cara li::before {
			font-size: 1.125rem;
		}
		.catatan {
			margin-top: 10px;
			font-size: var(--ukuran-1);
		}
	}
</style>

<script lang="ts">
	import { resolve } from '$app/paths';
	import { pakaiBahasa } from '#lib/bahasa/pakai.ts';
	import EtalaseAkun from '#lib/komponen/EtalaseAkun.svelte';
	import KartuAkun from '#lib/komponen/KartuAkun.svelte';
	import PilihGame from '#lib/komponen/PilihGame.svelte';
	import Pratinjau from '#lib/komponen/Pratinjau.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const { t, ke } = $derived(pakaiBahasa());

	const utama = $derived(data.akun.at(0));
	const lain = $derived(data.akun.slice(1));
</script>

<Pratinjau
	judul={t.beranda.judul}
	keterangan={t.beranda.keterangan}
	jalur={resolve('/(publik)/[[bahasa=bahasa]]', ke)}
	foto={utama && { data: utama.sampul, alt: t.foto.judul(utama.kode) }}
/>

<section class="pembuka">
	<div class="alas"></div>
	<div class="beludru">
		<div class="teks">
			<div class="judul">
				<h1>{t.beranda.judul}</h1>
				<p>{t.beranda.pembuka}</p>
			</div>
			{#if data.game.length}<div class="pilih"><PilihGame game={data.game} /></div>{/if}
		</div>
		{#if utama}<div class="utama"><KartuAkun akun={utama} /></div>{/if}
	</div>
</section>

{#if utama}
	<section class="lain">
		<div class="judul-bagian">
			{#if lain.length}<h2>{t.beranda.lain}</h2>{/if}
			<a href={resolve('/(publik)/[[bahasa=bahasa]]/katalog', ke)}>{t.beranda.semua}</a>
		</div>
		{#if lain.length}<EtalaseAkun akun={lain} judul="h3" />{/if}
	</section>
{:else if data.adaTerjual}
	<section class="kosong">
		<h2>{t.kosong.terjual}</h2>
		<p>{t.kosong.isiTerjual}</p>
		<a
			class="tombol tombol--kedua"
			href={resolve('/(publik)/[[bahasa=bahasa]]/katalog?status=terjual', ke)}
		>
			{t.kosong.lihatTerjual}
		</a>
	</section>
{:else}
	<section class="kosong">
		<h2>{t.kosong.belumAda}</h2>
		<p>{t.kosong.isiBelumAda} {t.kosong.sementara}</p>
		<a class="tombol tombol--kedua" href={resolve('/(publik)/[[bahasa=bahasa]]/cara-beli', ke)}>
			{t.kosong.bacaCara}
		</a>
	</section>
{/if}

<section class="cara" id="cara-beli" aria-labelledby="judul-cara">
	<h2 id="judul-cara">{t.caraBeli}</h2>
	<div>
		<ol>
			{#each t.beranda.langkah as l (l)}<li>{l}</li>{/each}
		</ol>
		<p class="catatan redup">
			{#if data.garansi.teks}
				{t.beranda.garansi} <span lang={data.garansi.bahasa}>{data.garansi.teks}</span>
			{:else}{t.beranda.tanpaGaransi}{/if}
		</p>
		<p class="catatan redup">
			{t.beranda.larangan}
			<a href={resolve('/(publik)/[[bahasa=bahasa]]/cara-beli', ke)}>{t.beranda.bacaRisiko}</a>
			{t.beranda.sebelumBayar}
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

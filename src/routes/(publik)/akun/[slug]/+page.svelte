<script lang="ts">
	import { onMount } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { catatHitungan } from '#lib/hitungan.ts';
	import { LABEL_STATUS, tulisTanggalPanjang } from '#lib/katalog/label.ts';
	import Galeri from '#lib/komponen/Galeri.svelte';
	import Pratinjau from '#lib/komponen/Pratinjau.svelte';
	import { rupiah } from '#lib/rupiah.ts';
	import { CARA_TRANSAKSI, dalamJamBalas, tautanWa, type CaraTransaksi } from '#lib/whatsapp.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const KOSONG = 'Belum dicantumkan';
	const a = $derived(data.akun);
	const terjual = $derived(a.status === 'terjual');
	const panjang = $derived(a.harga >= 10_000_000);
	const tautan = $derived(
		new URL(resolve('/(publik)/akun/[slug]', { slug: a.slug }), page.url.href).href
	);
	const rincian = $derived([
		['Game', a.namaGame],
		...(a.rank || a.adaRank ? [['Rank', a.rank ?? KOSONG]] : []),
		...a.atribut.map((x) => [x.label, x.nilai ?? KOSONG]),
		['Jenis login', a.jenisLogin.join(', ') || KOSONG]
	]);

	let cara = $state<CaraTransaksi>('Langsung');
	const wa = $derived(
		data.kontak && !terjual
			? tautanWa({ nomor: data.kontak.nomor, kode: a.kode, nama: a.nama, cara, tautan })
			: null
	);
	const ajakan = $derived(a.status === 'dipesan' ? 'Tanya ketersediaan' : 'Tanya akun ini');

	const kode = $derived(a.kode);
	$effect(() => catatHitungan(kode, 'kunjungan'));

	// Jam dan tombol Bagikan bergantung pada perangkat pembeli, jadi baru diketahui di browser.
	let kini = $state<Date>();
	onMount(() => {
		kini = new Date();
		const jeda = setInterval(() => (kini = new Date()), 60_000);
		return () => clearInterval(jeda);
	});
	const diLuarJam = $derived(
		!!kini && !!data.kontak && !dalamJamBalas(data.kontak.jamBuka, data.kontak.jamTutup, kini)
	);

	// Kembali ke katalog dengan saringan yang tadi dipakai.
	let saringan = $state('');
	afterNavigate(({ from }) => {
		if (from?.route.id === '/(publik)/katalog') saringan = from.url.search;
	});

	let kabar = $state('');
	async function bagikan() {
		kabar = '';
		if ('share' in navigator) {
			try {
				await navigator.share({ title: `${a.nama} (${a.kode})`, url: tautan });
				return;
			} catch (e) {
				if (e instanceof DOMException && e.name === 'AbortError') return;
			}
		}
		try {
			await navigator.clipboard.writeText(tautan);
			kabar = 'Tautan disalin.';
		} catch {
			kabar = 'Tautan gagal disalin. Salin dari kolom alamat browser.';
		}
	}
</script>

<Pratinjau
	judul="{a.nama} ({a.kode})"
	keterangan="{a.namaGame} · {rupiah(a.harga)} · {LABEL_STATUS[
		a.status
	]}. Lihat foto dan isi akunnya."
	jalur={resolve('/(publik)/akun/[slug]', { slug: a.slug })}
	foto={{ data: a.foto[0], alt: `Foto akun ${a.kode}` }}
/>

{#snippet status()}
	<span class="status status--{a.status}">{LABEL_STATUS[a.status]}</span>
{/snippet}
{#snippet tombol()}
	{#if wa}
		<!-- eslint-disable svelte/no-navigation-without-resolve -- alamat WhatsApp, di luar situs -->
		<a
			class={['tombol', a.status === 'dipesan' && 'tombol--kedua']}
			href={wa}
			target="_blank"
			rel="noopener"
			onclick={() => catatHitungan(a.kode, 'klik_wa')}
		>
			{ajakan}
		</a>
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
	{:else if terjual}
		<a
			class="tombol tombol--kedua"
			href={resolve(`/(publik)/katalog?game=${a.game}&status=tersedia`)}
		>
			Lihat akun tersedia
		</a>
	{/if}
{/snippet}

<div class="atas">
	<a href={resolve(`/(publik)/katalog${saringan as `?${string}`}`)}>Kembali ke katalog</a>
	<p aria-live="polite">{kabar}</p>
	{#if kini}<button type="button" class="tautan" onclick={bagikan}>Bagikan</button>{/if}
</div>

<div class="isi">
	<div class="foto">
		{#key a.kode}<Galeri foto={a.foto} kode={a.kode} pudar={terjual} />{/key}
	</div>
	<div class="samping">
		<div class="label">
			<div class="label__atas"><span>{a.kode}</span>{@render status()}</div>
			<h1 class="label__nama">{a.nama}</h1>
			<p class={['harga', panjang && 'harga--panjang']}>{rupiah(a.harga)}</p>
			{#if a.keunggulan.length}
				<ul class="label__unggul">
					{#each a.keunggulan as k, i (i)}<li>{k}</li>{/each}
				</ul>
			{/if}
		</div>
		<div class="beli">
			{#if terjual}
				<p>Akun ini sudah terjual dan tidak bisa dipesan.</p>
				{@render tombol()}
			{:else if data.kontak}
				<fieldset class="pilihan">
					<legend>Cara transaksi</legend>
					{#each CARA_TRANSAKSI as c (c)}
						<label><input type="radio" name="cara" value={c} bind:group={cara} /> {c}</label>
					{/each}
				</fieldset>
				{@render tombol()}
				<p class="redup">
					Dibalas pukul {data.jamBalas}.
					{diLuarJam
						? 'Sekarang di luar jam balas, jadi balasan menyusul.'
						: 'Di luar jam itu, balasan menyusul.'}
				</p>
				<p class="baca">
					<a href={resolve('/(publik)/cara-beli')}>Baca cara beli dan risikonya</a>
				</p>
			{:else}
				<p>Penjual belum mencantumkan nomor WhatsApp.</p>
			{/if}
		</div>
	</div>
	<section class="rinci" aria-labelledby="judul-isi">
		<h2 id="judul-isi">Isi akun</h2>
		<dl class="atribut">
			{#each rincian as [label, nilai], i (i)}
				<div>
					<dt>{label}</dt>
					<dd>{nilai}</dd>
				</div>
			{/each}
			<div>
				<dt>Item langka</dt>
				<dd>
					{#if a.itemLangka.length}
						<ul>
							{#each a.itemLangka as item, i (i)}<li>{item}</li>{/each}
						</ul>
					{:else}{KOSONG}{/if}
				</dd>
			</div>
			<div>
				<dt>Diperbarui</dt>
				<dd>{tulisTanggalPanjang(a.diperbaruiPada)}</dd>
			</div>
		</dl>
		{#if a.catatan}
			<h2>Catatan penjual</h2>
			<p class="catatan">{a.catatan}</p>
		{/if}
	</section>
</div>

<div class="bilah">
	<div>
		{@render status()}
		<p class={['harga', panjang && 'harga--panjang']}>{rupiah(a.harga)}</p>
	</div>
	{@render tombol()}
	{#if wa}
		<p class="jam redup">
			{diLuarJam ? 'Di luar jam balas, balasan menyusul.' : `Dibalas pukul ${data.jamBalas}`}
		</p>
	{/if}
</div>

<style>
	.atas {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--s-3);
		min-height: 48px;
	}
	.atas a {
		display: flex;
		align-items: center;
		min-height: 44px;
		font-weight: 600;
	}
	/* Teksnya lurus dengan tepi halaman; jarak dalam tombol tetap untuk area sentuh. */
	.atas .tautan {
		margin-right: calc(-1 * var(--s-1));
	}
	.atas p {
		margin-left: auto;
	}
	.isi {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 360px;
		align-items: start;
	}
	.samping {
		position: sticky;
		top: var(--s-4);
		grid-row: 1 / span 2;
		grid-column: 2;
		padding-top: var(--s-6);
	}
	.label {
		padding: 24px 24px 26px 62px;
	}
	.label__nama {
		font-size: var(--ukuran-4);
		overflow-wrap: anywhere;
	}
	.label .harga {
		font-size: var(--ukuran-6);
	}
	/* Mulai Rp 10.000.000, ukuran terbesar tidak muat di label. */
	.label .harga--panjang {
		font-size: 1.75rem;
	}
	.beli {
		padding: var(--s-4) 0 0 62px;
	}
	.beli .tombol {
		width: 100%;
		margin: var(--s-2) 0;
	}
	.baca {
		margin-top: var(--s-2);
	}
	.rinci {
		max-width: 640px;
		margin-top: var(--s-5);
	}
	.rinci h2 {
		margin-bottom: var(--s-2);
		font-size: var(--ukuran-4);
	}
	.rinci dt {
		flex: none;
		max-width: 50%;
	}
	.rinci dt,
	.rinci dd {
		overflow-wrap: anywhere;
	}
	.rinci .atribut + h2 {
		margin-top: var(--s-6);
	}
	.catatan {
		white-space: pre-line;
		overflow-wrap: anywhere;
	}
	.bilah {
		display: none;
	}
	@media (max-width: 1000px) {
		.atas,
		.rinci {
			padding-inline: var(--s-4);
		}
		/* Urutan di HP: foto, label, keterangan foto, isi akun, cara transaksi. */
		.isi {
			display: flex;
			flex-direction: column;
			align-items: stretch;
		}
		.foto,
		.samping {
			display: contents;
		}
		.foto > :global(.geser) {
			order: 1;
		}
		.label {
			order: 2;
			margin-right: var(--s-4);
			padding: 18px 18px 20px 56px;
		}
		.foto > :global(.hitung) {
			order: 3;
		}
		.rinci {
			order: 4;
			width: 100%;
			margin-top: var(--s-4);
		}
		.beli {
			order: 5;
			padding: var(--s-4) var(--s-4) 0;
		}
		.label__nama {
			font-size: 1.3125rem;
		}
		.label .harga {
			font-size: 1.75rem;
		}
		.beli .tombol {
			display: none;
		}
		.bilah {
			display: grid;
			grid-template-columns: max-content minmax(0, max-content);
			position: fixed;
			z-index: 1;
			inset: auto 0 0;
			column-gap: var(--s-3);
			row-gap: var(--s-1);
		}
		.bilah .tombol {
			padding: 0 var(--s-4);
			white-space: normal;
			text-align: center;
			line-height: 1.2;
		}
		.bilah .harga--panjang {
			font-size: 1.125rem;
		}
		.jam {
			grid-column: 1 / -1;
			font-size: 0.875rem;
		}
		/* Bilah menempel di layar, jadi kaki dan fokus keyboard diberi ruang di bawahnya. */
		:global(.tema:has(.bilah) .kaki) {
			margin-top: var(--s-5);
			padding-bottom: 136px;
		}
		:global(html:has(.bilah)) {
			scroll-padding-bottom: 120px;
		}
	}
	@media (max-width: 760px) {
		/* Pencarian ada di katalog; di sini label harus terlihat tanpa menggulir. */
		:global(.tema:has(.bilah) .kepala form) {
			display: none;
		}
	}
	@media (max-width: 340px) {
		.label .harga--panjang {
			font-size: 1.5rem;
		}
	}
</style>

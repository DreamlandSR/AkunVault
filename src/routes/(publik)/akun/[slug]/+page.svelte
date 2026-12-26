<script lang="ts">
	import { onMount } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { catatHitungan } from '#lib/hitungan.ts';
	import { kelompokkanItem } from '#lib/katalog/item.ts';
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
		['Jenis login', a.jenisLogin.join(', ') || KOSONG],
		['Diperbarui', tulisTanggalPanjang(a.diperbaruiPada)]
	]);
	const item = $derived(kelompokkanItem(a.itemLangka));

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

<div class="isi">
	<div class="alas"></div>
	<div class="pajang beludru">
		<div class="atas">
			<a href={resolve(`/(publik)/katalog${saringan as `?${string}`}`)}>Kembali ke katalog</a>
			<p aria-live="polite">{kabar}</p>
			{#if kini}<button type="button" onclick={bagikan}>Bagikan</button>{/if}
		</div>
		{#key a.kode}<Galeri foto={a.foto} kode={a.kode} pudar={terjual} />{/key}
	</div>
	<div class="samping">
		<div class="label">
			<div class="label__kertas">
				<div class="label__atas"><span>{a.kode}</span>{@render status()}</div>
				<h1 class="label__nama">{a.nama}</h1>
				<p class={['harga', panjang && 'harga--panjang']}>{rupiah(a.harga)}</p>
				{#if a.keunggulan.length}
					<ul class="label__unggul">
						{#each a.keunggulan as k, i (i)}<li>{k}</li>{/each}
					</ul>
				{/if}
				<div class="beli">
					{#if terjual}
						<p>Akun ini sudah terjual dan tidak bisa dipesan.</p>
						{@render tombol()}
					{:else if data.kontak}
						<fieldset>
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
						<p><a href={resolve('/(publik)/cara-beli')}>Baca cara beli dan risikonya</a></p>
					{:else}
						<p>Penjual belum mencantumkan nomor WhatsApp.</p>
					{/if}
				</div>
			</div>
		</div>
	</div>
	<div class="rinci">
		<section class="lembar">
			<h2>Isi akun</h2>
			<dl class="fakta">
				{#each rincian as [label, nilai], i (i)}
					<div>
						<dt>{label}</dt>
						<dd class={{ belum: nilai === KOSONG }}>{nilai}</dd>
					</div>
				{/each}
			</dl>
		</section>
		<section class="lembar">
			<h2>Item langka</h2>
			{#if item.length}
				<ul class="item">
					{#each item as k, i (i)}
						<li class={{ kelompok: k.isi.length }}>
							{k.nama}
							{#if k.isi.length}
								<ul>
									{#each k.isi as x, n (n)}<li>{x}</li>{/each}
								</ul>
							{/if}
						</li>
					{/each}
				</ul>
			{:else}<p class="redup">{KOSONG}</p>{/if}
		</section>
		{#if a.catatan}
			<section class="lembar">
				<h2>Catatan penjual</h2>
				<p class="catatan">{a.catatan}</p>
			</section>
		{/if}
	</div>
</div>

<div class="bilah">
	<p class={['harga', panjang && 'harga--panjang']}>{rupiah(a.harga)}</p>
	{@render tombol()}
	<p class="jam redup">
		{LABEL_STATUS[a.status]}{#if wa && data.jamBalas}, {diLuarJam
				? 'balasan menyusul'
				: `dibalas ${data.jamBalas.replace(' WIB', '')}`}{/if}
	</p>
</div>

<style>
	.isi {
		--jarak-foto: var(--s-6);
		display: grid;
		grid-template-columns: minmax(0, 1fr) 384px;
		column-gap: var(--jarak-foto);
	}
	.pajang {
		position: relative;
		grid-area: 1 / 1;
		min-width: 0;
		padding-bottom: var(--s-5);
		color: var(--warna-terang);
	}
	.atas {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		column-gap: var(--s-4);
		min-height: 56px;
	}
	.atas a,
	.atas button {
		display: flex;
		align-items: center;
		min-height: 44px;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
	}
	.atas p {
		margin-left: auto;
	}
	.samping {
		position: sticky;
		top: var(--s-5);
		grid-area: 1 / 2 / span 2;
		align-self: start;
		padding-top: 56px;
	}
	.beli {
		display: grid;
		gap: var(--s-4);
		margin-top: var(--s-4);
		padding-top: var(--s-4);
		border-top: 1px solid var(--warna-garis);
	}
	.beli .tombol {
		width: 100%;
		min-height: 46px;
		font-size: 1rem;
	}
	.beli p {
		font-size: var(--ukuran-1);
	}
	fieldset {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--s-2);
		border: 0;
	}
	legend {
		padding: 0 0 6px;
		font-weight: 700;
	}
	fieldset label {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		min-height: var(--tinggi);
		padding: 0 var(--s-3);
		border: 1px solid var(--warna-tepi);
		border-radius: var(--radius);
		font-weight: 600;
		cursor: pointer;
	}
	fieldset label:has(:checked) {
		border-color: var(--warna-aksen);
		background: var(--warna-tersedia-latar);
		box-shadow: inset 0 0 0 1px var(--warna-aksen);
	}
	fieldset input {
		width: 17px;
		height: 17px;
		margin: 0;
		accent-color: var(--warna-aksen);
	}
	.rinci {
		grid-area: 2 / 1;
		display: grid;
		gap: var(--s-5);
		min-width: 0;
		padding-top: var(--s-6);
	}
	.lembar {
		min-width: 0;
		padding: var(--s-5) var(--s-6) var(--s-6);
		border-radius: var(--radius-besar);
		background: var(--warna-permukaan);
		box-shadow: var(--bayang-1);
		overflow-wrap: anywhere;
	}
	.lembar h2 {
		margin-bottom: var(--s-3);
		font-size: var(--ukuran-3);
	}
	.fakta {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
		gap: var(--s-4) var(--s-5);
	}
	.fakta dt {
		color: var(--warna-teks-2);
		font-size: var(--ukuran-1);
	}
	.fakta dd {
		font-size: 1rem;
		font-weight: 600;
	}
	.fakta .belum {
		color: var(--warna-teks-2);
		font-weight: 400;
	}
	.item {
		columns: 2;
		column-gap: var(--s-6);
	}
	.item li {
		position: relative;
		padding: 6px 0 6px 20px;
		break-inside: avoid;
	}
	.item li::before {
		content: '';
		position: absolute;
		left: 0;
		top: 13px;
		width: 8px;
		height: 8px;
		border-radius: 50%;
		box-shadow: inset 0 0 0 2px var(--warna-aksen);
	}
	.item .kelompok {
		font-weight: 700;
	}
	.item ul {
		font-weight: 400;
	}
	.item ul li {
		padding: 3px 0 3px 16px;
	}
	.item ul li::before {
		top: 13px;
		width: 7px;
		height: 2px;
		border-radius: 0;
		background: var(--warna-tepi);
		box-shadow: none;
	}
	.catatan {
		white-space: pre-line;
	}
	.bilah {
		display: none;
	}
	@media (max-width: 1000px) {
		.isi {
			grid-template-columns: minmax(0, 1fr);
		}
		.pajang {
			padding-bottom: 56px;
		}
		.samping {
			position: static;
			grid-area: 2 / 1;
			margin-top: -40px;
			padding: 0;
		}
		.rinci {
			grid-area: 3 / 1;
		}
		.beli .tombol {
			display: none;
		}
		.bilah {
			position: fixed;
			z-index: 2;
			inset: auto 0 0;
			display: grid;
			grid-template-columns: max-content minmax(0, max-content);
			justify-content: space-between;
			align-items: center;
			column-gap: var(--s-3);
			padding: 9px var(--s-4) calc(9px + env(safe-area-inset-bottom));
			background: var(--warna-permukaan);
			box-shadow: 0 -8px 24px -8px rgb(8 22 16 / 0.28);
		}
		.bilah .harga {
			margin: 0;
			font-size: 1.125rem;
		}
		.bilah .tombol {
			grid-area: 1 / 2 / span 2;
			padding: 0 var(--s-4);
			white-space: normal;
			text-align: center;
			line-height: 1.2;
		}
		.jam {
			font-size: 0.75rem;
		}
		/* Bilah menempel di layar, jadi kaki dan fokus keyboard diberi ruang di bawahnya. */
		:global(.tema:has(.bilah) .kaki) {
			padding-bottom: 96px;
		}
		:global(html:has(.bilah)) {
			scroll-padding-bottom: 84px;
		}
	}
	@media (max-width: 760px) {
		/* Pencarian ada di katalog; di sini label harus terlihat tanpa menggulir. */
		:global(.tema:has(.bilah) .kepala form) {
			display: none;
		}
		:global(.tema:has(.bilah) .kepala > div) {
			padding-bottom: 0;
		}
		.pajang {
			padding-bottom: 40px;
		}
		.samping {
			margin-top: -28px;
		}
		.atas {
			min-height: 40px;
			font-size: var(--ukuran-1);
		}
		.atas a,
		.atas button {
			min-height: 40px;
			text-decoration: none;
		}
		/* Kabar tautan turun ke baris sendiri; tengahnya dipakai nomor foto. */
		.atas p {
			order: 1;
			width: 100%;
		}
		.atas p:not(:empty) {
			padding-bottom: var(--s-2);
		}
		.beli {
			gap: var(--s-2);
			margin-top: var(--s-3);
			padding-top: 10px;
		}
		fieldset {
			gap: 6px;
		}
		legend {
			padding-bottom: 5px;
			font-size: var(--ukuran-1);
		}
		fieldset label {
			padding: 0 10px;
		}
		.rinci {
			gap: var(--s-3);
			padding-top: var(--s-4);
		}
		.lembar {
			padding: 14px var(--s-4) var(--s-4);
		}
		.lembar h2 {
			margin-bottom: var(--s-2);
		}
		.fakta {
			display: block;
		}
		.fakta > div {
			display: grid;
			grid-template-columns: 104px minmax(0, 1fr);
			gap: var(--s-2);
			padding: 5px 0;
		}
		.fakta dt,
		.fakta dd {
			font-size: inherit;
		}
		.item {
			columns: 1;
		}
		.item li {
			padding: 4px 0 4px 16px;
		}
		.item li::before {
			top: 11px;
			width: 7px;
			height: 7px;
		}
		.item ul li {
			padding: 2px 0 2px 14px;
		}
		.item ul li::before {
			top: 11px;
			height: 2px;
		}
	}
</style>

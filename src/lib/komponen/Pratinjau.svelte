<!-- Judul, keterangan, dan pratinjau yang muncul saat tautan halaman dibagikan. -->
<script lang="ts">
	import { page } from '$app/state';
	import { alihBahasa, type Bahasa } from '#lib/bahasa/bahasa.ts';
	import { pakaiBahasa } from '#lib/bahasa/pakai.ts';
	import { alamatFoto } from '#lib/foto/sumber.ts';
	import { UKURAN_OG } from '#lib/foto/tutup.ts';
	import type { FotoPublik } from '#lib/katalog/tipe.ts';

	type Props = {
		judul: string;
		keterangan: string;
		/** Alamat tetap halaman ini, dari resolve(). */
		jalur: string;
		/** Hanya foto publik, jadi area yang ditutup admin tidak pernah ikut terlihat. */
		foto?: { data: FotoPublik; alt: string };
	};
	let { judul, keterangan, jalur, foto }: Props = $props();
	const { bahasa } = $derived(pakaiBahasa());
	const lengkap = (alamat: string) => new URL(alamat, page.url.href).href;
	// Di server resolve() bisa menghasilkan alamat relatif, jadi dijadikan lengkap lebih dulu.
	const versi = (b: Bahasa) => {
		const { pathname, search } = new URL(jalur, page.url.href);
		return lengkap(alihBahasa(pathname + search, b));
	};
</script>

<svelte:head>
	<title>{judul} | AkunVault</title>
	<meta name="description" content={keterangan} />
	<link rel="canonical" href={lengkap(jalur)} />
	<link rel="alternate" hreflang="id" href={versi('id')} />
	<link rel="alternate" hreflang="en" href={versi('en')} />
	<link rel="alternate" hreflang="x-default" href={versi('id')} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="AkunVault" />
	<meta property="og:locale" content={bahasa === 'en' ? 'en_US' : 'id_ID'} />
	<meta property="og:title" content={judul} />
	<meta property="og:description" content={keterangan} />
	<meta property="og:url" content={lengkap(jalur)} />
	{#if foto}
		<meta property="og:image" content={lengkap(alamatFoto(foto.data.kunci, 'og'))} />
		<meta property="og:image:type" content="image/jpeg" />
		<meta property="og:image:width" content={String(UKURAN_OG.lebar)} />
		<meta property="og:image:height" content={String(UKURAN_OG.tinggi)} />
		<meta property="og:image:alt" content={foto.data.alt || foto.alt} />
	{/if}
	<meta name="twitter:card" content={foto ? 'summary_large_image' : 'summary'} />
</svelte:head>

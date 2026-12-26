<!-- Judul, keterangan, dan pratinjau yang muncul saat tautan halaman dibagikan. -->
<script lang="ts">
	import { page } from '$app/state';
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

	const lengkap = (alamat: string) => new URL(alamat, page.url.href).href;
</script>

<svelte:head>
	<title>{judul} | AkunVault</title>
	<meta name="description" content={keterangan} />
	<link rel="canonical" href={lengkap(jalur)} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="AkunVault" />
	<meta property="og:locale" content="id_ID" />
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

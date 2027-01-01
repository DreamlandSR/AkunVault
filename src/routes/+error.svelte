<script lang="ts">
	import { resolve } from '$app/paths';
	import { pakaiBahasa } from '#lib/bahasa/pakai.ts';
	import { page } from '$app/state';

	const { t, ke } = $derived(pakaiBahasa());
	const tidakAda = $derived(page.status === 404);
</script>

<svelte:head>
	<title>{tidakAda ? t.galat.tidakAda : t.galat.gangguan} | AkunVault</title>
</svelte:head>

<div class="wadah">
	<h1>{tidakAda ? t.galat.judulTidakAda : t.galat.judulGangguan}</h1>
	<p>{tidakAda ? t.galat.isiTidakAda : page.error?.message}</p>
	<!-- Memuat ulang alamat yang sama dengan GET, jadi formulir tidak terkirim dua kali. -->
	<p>
		<!-- eslint-disable svelte/no-navigation-without-resolve -- alamat halaman ini sendiri -->
		<a
			class="tombol"
			href={tidakAda ? resolve('/(publik)/[[bahasa=bahasa]]', ke) : page.url.pathname}
			data-sveltekit-reload
		>
			{tidakAda ? t.galat.keBeranda : t.galat.cobaLagi}
		</a>
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
	</p>
</div>

<style>
	.wadah {
		padding-block: var(--s-8);
	}
	h1 {
		margin-bottom: var(--s-2);
		font-size: var(--ukuran-5);
	}
	p + p {
		margin-top: var(--s-5);
	}
</style>

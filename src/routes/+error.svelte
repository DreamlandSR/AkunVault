<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';

	const tidakAda = $derived(page.status === 404);
</script>

<svelte:head><title>{tidakAda ? 'Tidak ditemukan' : 'Gangguan'} | AkunVault</title></svelte:head>

<div class="wadah">
	<h1>{tidakAda ? 'Halaman tidak ditemukan' : 'Halaman gagal dibuka'}</h1>
	<p>{tidakAda ? 'Alamatnya salah atau halamannya sudah dihapus.' : page.error?.message}</p>
	<!-- Memuat ulang alamat yang sama dengan GET, jadi formulir tidak terkirim dua kali. -->
	<p>
		<!-- eslint-disable svelte/no-navigation-without-resolve -- alamat halaman ini sendiri -->
		<a
			class="tombol"
			href={tidakAda ? resolve('/(publik)') : page.url.pathname}
			data-sveltekit-reload
		>
			{tidakAda ? 'Ke beranda' : 'Coba lagi'}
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

<script lang="ts">
	import { resolve } from '$app/paths';
	import FormulirAkun from '#lib/komponen/FormulirAkun.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head><title>Tambah akun | Admin AkunVault</title></svelte:head>

<p><a class="kembali" href={resolve('/admin/(kelola)')}>Semua akun</a></p>
<h1 class="judul-admin">Tambah akun</h1>
<p class="redup">Kode dibuat otomatis. Akun disimpan sebagai draf sampai Anda menerbitkannya.</p>

{#if data.game.length}
	<div class="isi">
		<FormulirAkun game={data.game} galat={form?.galat} aksi="" tombol="Simpan sebagai draf" />
	</div>
{:else}
	<p class="isi">
		Belum ada game aktif. <a href={resolve('/admin/(kelola)/game')}>Tambahkan game</a> terlebih dahulu.
	</p>
{/if}

<style>
	.isi {
		margin-top: var(--s-5);
	}
</style>

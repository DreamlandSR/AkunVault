<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { LABEL_STATUS, tulisTanggal } from '#lib/katalog/label.ts';
	import DaftarFoto from '#lib/komponen/DaftarFoto.svelte';
	import FormulirAkun from '#lib/komponen/FormulirAkun.svelte';
	import UnggahFoto from '#lib/komponen/UnggahFoto.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let dialog: HTMLDialogElement;

	const a = $derived(data.akun);
	const arsip = $derived(a.diarsipkanPada !== null);
	const siap = $derived(a.foto.jumlah > 0 && a.foto.diperiksa === a.foto.jumlah);
	const belum = $derived(data.foto.find((f) => !f.diperiksaPada));
	const isi = $derived(form?.bagian === 'isi' ? form : null);
	const kabarFoto = $derived(form?.bagian === 'foto' ? form : null);
	const kabarHapus = $derived(form?.bagian === 'hapus' ? form : null);
	const keadaan = $derived(form?.bagian === 'keadaan' ? form : null);
</script>

<svelte:head><title>{a.kode} | Admin AkunVault</title></svelte:head>

<p><a class="kembali" href={resolve('/admin/(kelola)')}>Semua akun</a></p>
<p class="bantuan">{a.kode} · {data.game[0].nama}</p>
<h1 class="judul-admin">{a.nama}</h1>

<section class="keadaan" aria-label="Keadaan akun">
	<p>
		<strong>{arsip ? 'Diarsipkan' : a.terbit ? 'Terbit' : 'Draf'}</strong> · {LABEL_STATUS[
			a.status
		]} · Diperbarui {tulisTanggal(a.diperbaruiPada)}
	</p>
	{#if !arsip && !a.terbit}
		<p class="bantuan">
			{#if siap}Belum terlihat pembeli.
			{:else if a.foto.jumlah}Bisa diterbitkan setelah semua fotonya diperiksa.
			{:else}Akun ini belum bisa diterbitkan karena belum punya foto.{/if}
		</p>
	{/if}
	{#if belum}
		<p>
			<a href={resolve('/admin/(kelola)/akun/[id]/foto/[fotoId]', { id: a.id, fotoId: belum.id })}>
				Periksa {a.foto.jumlah - a.foto.diperiksa} foto
			</a>
		</p>
	{/if}
	<form class="baris-tombol" method="POST" {@attach enhance()}>
		{#if arsip}
			<button class="tombol" formaction="?/pulihkan">Pulihkan</button>
		{:else}
			{#if a.terbit}
				<button class="tombol tombol--kedua" formaction="?/tarik">Tarik dari situs</button>
			{:else if siap}
				<button class="tombol" formaction="?/terbitkan">Terbitkan</button>
			{/if}
			<button class="tombol tombol--kedua" formaction="?/arsipkan">Arsipkan</button>
		{/if}
	</form>
	<div aria-live="polite">
		{#if keadaan}
			<p class={keadaan.sukses ? 'pesan-sukses' : 'pesan-error'}>{keadaan.pesan}</p>
		{/if}
	</div>
</section>

<section class="bagian foto" aria-labelledby="judul-foto">
	<h2 id="judul-foto">Foto</h2>
	{#key a.id}
		<UnggahFoto akunId={a.id} jumlah={data.foto.length} />
	{/key}
	<div aria-live="polite">
		{#if kabarFoto}
			<p class={kabarFoto.sukses ? 'pesan-sukses' : 'pesan-error'}>{kabarFoto.pesan}</p>
		{/if}
	</div>
	{#if data.foto.length}
		<DaftarFoto akunId={a.id} foto={data.foto} />
	{/if}
</section>

{#key a.id}
	<FormulirAkun
		game={data.game}
		nilai={a}
		galat={isi && 'galat' in isi ? isi.galat : undefined}
		pesan={isi && 'pesan' in isi ? isi.pesan : undefined}
		aksi="?/simpan"
		tombol="Simpan akun"
	/>
{/key}

<section class="bagian" aria-labelledby="judul-hapus">
	<h2 id="judul-hapus">Hapus permanen</h2>
	<p class="redup">Kalau hanya ingin menyembunyikannya, arsipkan saja.</p>
	<button type="button" class="tombol tombol--bahaya" onclick={() => dialog.showModal()}>
		Hapus akun
	</button>
	{#if kabarHapus}<p class="pesan-error" role="alert">{kabarHapus.pesan}</p>{/if}
</section>

<dialog class="dialog" bind:this={dialog} aria-labelledby="judul-dialog">
	<h2 id="judul-dialog">Hapus {a.kode}?</h2>
	<p>
		{a.nama} beserta semua fotonya dihapus permanen dan tidak bisa dikembalikan. Kode {a.kode} tidak dipakai
		lagi.
	</p>
	<form class="baris-tombol" method="POST" action="?/hapus">
		<button type="button" class="tombol tombol--kedua" onclick={() => dialog.close()}>Batal</button>
		<button class="tombol tombol--bahaya">Hapus akun</button>
	</form>
</dialog>

<style>
	h1 {
		overflow-wrap: anywhere;
	}
	.keadaan {
		display: grid;
		gap: var(--s-3);
		margin: var(--s-4) 0 var(--s-6);
	}
	.foto {
		margin-bottom: var(--s-6);
	}
	.bagian .tombol {
		margin-top: var(--s-4);
	}
</style>

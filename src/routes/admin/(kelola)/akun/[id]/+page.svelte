<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { LABEL_STATUS, tulisTanggal } from '#lib/katalog/label.ts';
	import FormulirAkun from '#lib/komponen/FormulirAkun.svelte';
	import UnggahFoto from '#lib/komponen/UnggahFoto.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let dialog: HTMLDialogElement;
	let dialogFoto: HTMLDialogElement;
	let fotoDipilih = $state({ id: '', nomor: 0 });

	const a = $derived(data.akun);
	const arsip = $derived(a.diarsipkanPada !== null);
	const siap = $derived(a.foto.jumlah > 0 && a.foto.diperiksa === a.foto.jumlah);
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
			{:else if a.foto.jumlah}Baru {a.foto.diperiksa} dari {a.foto.jumlah} foto yang sudah diperiksa.
			{:else}Akun ini belum bisa diterbitkan karena belum punya foto.{/if}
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
		<ol class="daftar-foto">
			{#each data.foto as f, i (f.id)}
				<li>
					<img
						src={resolve('/admin/api/akun/[id]/foto/[fotoId]', { id: a.id, fotoId: f.id })}
						alt="Foto {i + 1}"
						width={f.lebar}
						height={f.tinggi}
						loading="lazy"
						decoding="async"
					/>
					<p class="bantuan">{f.diperiksaPada ? 'Sudah diperiksa' : 'Belum diperiksa'}</p>
					<button
						type="button"
						class="tautan tautan--bahaya"
						onclick={() => {
							fotoDipilih = { id: f.id, nomor: i + 1 };
							dialogFoto.showModal();
						}}
					>
						Hapus<span class="sr"> foto {i + 1}</span>
					</button>
				</li>
			{/each}
		</ol>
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

<dialog class="dialog" bind:this={dialogFoto} aria-labelledby="judul-dialog-foto">
	<h2 id="judul-dialog-foto">Hapus foto {fotoDipilih.nomor}?</h2>
	<p>Foto dihapus permanen dan tidak bisa dikembalikan.</p>
	<form
		class="baris-tombol"
		method="POST"
		action="?/hapusFoto"
		{@attach enhance(() => {
			dialogFoto.close();
		})}
	>
		<input type="hidden" name="foto" value={fotoDipilih.id} />
		<button type="button" class="tombol tombol--kedua" onclick={() => dialogFoto.close()}>
			Batal
		</button>
		<button class="tombol tombol--bahaya">Hapus foto</button>
	</form>
</dialog>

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
	.daftar-foto {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
		gap: var(--s-4);
		margin-top: var(--s-4);
		padding: 0;
		list-style: none;
	}
	.daftar-foto img {
		width: 100%;
		height: auto;
		aspect-ratio: 16 / 9;
		object-fit: contain;
		background: var(--warna-permukaan);
		border: 1px solid var(--warna-garis);
	}
	.bagian .tombol {
		margin-top: var(--s-4);
	}
</style>

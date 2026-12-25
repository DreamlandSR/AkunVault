<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import DaftarUbah from '#lib/komponen/DaftarUbah.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let dialog: HTMLDialogElement;

	const hasil = (bagian: string) => (form?.bagian === bagian ? form : null);
</script>

<svelte:head><title>{data.game.nama} | Admin AkunVault</title></svelte:head>

<p><a class="kembali" href={resolve('/admin/(kelola)/game')}>Semua game</a></p>
<h1 class="judul-admin">{data.game.nama}</h1>

<form
	class="formulir"
	method="POST"
	action="?/info"
	{@attach enhance(
		() =>
			({ update }) =>
				update({ reset: false })
	)}
>
	<div class="isian">
		<label for="nama">Nama game</label>
		<input
			id="nama"
			name="nama"
			type="text"
			maxlength="60"
			autocomplete="off"
			required
			value={data.game.nama}
		/>
	</div>
	{#if data.game.kodeTerkunci}
		<p>
			Awalan kode: <strong>{data.game.awalanKode}</strong><br />
			<span class="bantuan">Tidak bisa diganti karena sudah dipakai di kode akun.</span>
		</p>
	{:else}
		<div class="isian">
			<label for="awalan">Awalan kode</label>
			<input
				id="awalan"
				name="awalanKode"
				type="text"
				maxlength="6"
				autocomplete="off"
				autocapitalize="characters"
				required
				aria-describedby="bantuan-awalan"
				value={data.game.awalanKode}
			/>
			<p class="bantuan" id="bantuan-awalan">
				2 sampai 6 huruf. Terkunci setelah akun pertama dibuat.
			</p>
		</div>
	{/if}
	<div>
		<label class="centang">
			<input
				type="checkbox"
				name="aktif"
				value="ya"
				checked={data.game.aktif}
				aria-describedby="bantuan-aktif"
			/>
			Aktif
		</label>
		<p class="bantuan" id="bantuan-aktif">
			Game nonaktif beserta akunnya tidak tampil di halaman pembeli.
		</p>
	</div>
	<div class="baris-tombol">
		<button class="tombol">Simpan game</button>
		<div aria-live="polite">
			{#if hasil('info')}
				<p class={form?.sukses ? 'pesan-sukses' : 'pesan-error'}>{form?.pesan}</p>
			{/if}
		</div>
	</div>
</form>

<DaftarUbah
	jenis="rank"
	judul="Rank"
	sebutan="Rank"
	bantuan="Urutkan dari terendah ke tertinggi. Boleh kosong bila game ini tidak punya rank."
	butir={data.game.rank}
	bisaUrut
	hasil={hasil('rank')}
/>
<DaftarUbah
	jenis="atribut"
	judul="Atribut"
	sebutan="Atribut"
	bantuan="Keterangan yang diisi untuk setiap akun, misalnya jumlah skin."
	butir={data.game.atribut}
	bisaUrut
	hasil={hasil('atribut')}
/>
<DaftarUbah
	jenis="login"
	judul="Jenis login"
	sebutan="Jenis login"
	bantuan="Nama metodenya saja, misalnya Google. Jangan menulis email atau password."
	butir={data.game.login}
	hasil={hasil('login')}
/>

<section class="bagian" aria-labelledby="judul-hapus">
	<h2 id="judul-hapus">Hapus game</h2>
	{#if data.game.jumlahAkun}
		<p class="redup">
			Game ini punya {data.game.jumlahAkun} akun, jadi tidak bisa dihapus. Hilangkan centang Aktif untuk
			menyembunyikannya dari pembeli.
		</p>
	{:else}
		<p class="redup">Rank, atribut, dan jenis loginnya ikut terhapus.</p>
		<button type="button" class="tombol tombol--bahaya" onclick={() => dialog.showModal()}>
			Hapus game
		</button>
	{/if}
	{#if hasil('hapus')}<p class="pesan-error" role="alert">{form?.pesan}</p>{/if}
</section>

<dialog class="dialog" bind:this={dialog} aria-labelledby="judul-dialog">
	<h2 id="judul-dialog">Hapus {data.game.nama}?</h2>
	<p>Game beserta rank, atribut, dan jenis loginnya dihapus permanen.</p>
	<form class="baris-tombol" method="POST" action="?/hapus">
		<button type="button" class="tombol tombol--kedua" onclick={() => dialog.close()}>Batal</button>
		<button class="tombol tombol--bahaya">Hapus game</button>
	</form>
</dialog>

<style>
	.kembali {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}
	h1 {
		overflow-wrap: anywhere;
	}
	.formulir {
		margin-top: var(--s-4);
	}
	.tombol--bahaya {
		margin-top: var(--s-4);
	}
	.dialog .tombol--bahaya {
		margin-top: 0;
	}
</style>

<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head><title>Game | Admin AkunVault</title></svelte:head>

<h1 class="judul-admin">Game</h1>
<p class="redup">
	Urutan di sini dipakai juga di halaman pembeli. Buka game untuk mengubah isinya.
</p>

{#if data.game.length}
	<ul>
		{#each data.game as g, i (g.id)}
			<li>
				<div>
					<a href={resolve('/admin/(kelola)/game/[id]', { id: g.id })}>{g.nama}</a>
					<p class="bantuan">
						{g.awalanKode} · {g.jumlahAkun} akun{#if !g.aktif}&nbsp;·&nbsp;<strong>
								Nonaktif
							</strong>{/if}
					</p>
				</div>
				<form method="POST" action="?/geser" {@attach enhance()}>
					<input type="hidden" name="id" value={g.id} />
					<button
						class="tombol tombol--kedua tombol--kecil"
						name="arah"
						value="naik"
						disabled={i === 0}
					>
						Naik<span class="sr">kan {g.nama}</span>
					</button>
					<button
						class="tombol tombol--kedua tombol--kecil"
						name="arah"
						value="turun"
						disabled={i === data.game.length - 1}
					>
						Turun<span class="sr">kan {g.nama}</span>
					</button>
				</form>
			</li>
		{/each}
	</ul>
{:else}
	<p class="kosong">Belum ada game. Tambahkan yang pertama di bawah.</p>
{/if}

<section class="bagian" aria-labelledby="judul-tambah">
	<h2 id="judul-tambah">Tambah game</h2>
	<form class="formulir" method="POST" action="?/tambah">
		{#if form?.pesan}<p class="pesan-error" role="alert">{form.pesan}</p>{/if}
		<div class="isian">
			<label for="nama">Nama game</label>
			<input
				id="nama"
				name="nama"
				type="text"
				maxlength="60"
				autocomplete="off"
				required
				value={form?.nama ?? ''}
			/>
		</div>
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
				value={form?.awalanKode ?? ''}
			/>
			<p class="bantuan" id="bantuan-awalan">
				2 sampai 6 huruf. Awalan ML menghasilkan kode akun ML-0001.
			</p>
		</div>
		<div><button class="tombol">Tambah game</button></div>
	</form>
</section>

<style>
	ul {
		margin-top: var(--s-5);
	}
	li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-2) var(--s-4);
		padding: var(--s-3) 0;
		border-top: 1px solid var(--warna-garis);
	}
	li a {
		display: inline-block;
		padding: var(--s-2) 0;
		font-size: var(--ukuran-3);
		font-weight: 600;
	}
	li form {
		display: flex;
		gap: var(--s-2);
	}
	.kosong {
		margin-top: var(--s-5);
	}
	.formulir {
		margin-top: var(--s-4);
	}
</style>

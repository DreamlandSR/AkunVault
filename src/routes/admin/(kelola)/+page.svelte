<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { LABEL_STATUS, tulisTanggal } from '#lib/katalog/label.ts';
	import { DAFTAR_STATUS } from '#lib/katalog/tipe.ts';
	import { rupiah } from '#lib/rupiah.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const daftar = '/admin/(kelola)';
	// Pencarian dan tab yang terbuka ikut dikirim supaya tidak hilang setelah aksi.
	const sisa = $derived(
		(data.arsip ? '&tampil=arsip' : '') +
			(data.cari ? `&cari=${encodeURIComponent(data.cari)}` : '')
	);
</script>

<svelte:head><title>Akun | Admin AkunVault</title></svelte:head>

<div class="atas">
	<h1 class="judul-admin">Akun</h1>
	<a class="tombol" href={resolve('/admin/(kelola)/akun/baru')}>Tambah akun</a>
</div>

<nav class="game" aria-label="Kelompok akun">
	<a href={resolve(daftar)} aria-current={data.arsip ? undefined : 'page'}>Aktif</a>
	<a href={resolve(`${daftar}?tampil=arsip`)} aria-current={data.arsip ? 'page' : undefined}>
		Arsip
	</a>
</nav>

<form class="cari" method="GET" role="search">
	{#if data.arsip}<input type="hidden" name="tampil" value="arsip" />{/if}
	<label class="sr" for="cari">Cari akun</label>
	<input
		id="cari"
		name="cari"
		type="search"
		maxlength="80"
		placeholder="Kode, nama, atau game"
		value={data.cari}
	/>
	<button class="tombol tombol--kedua">Cari</button>
</form>

<div class="kabar" aria-live="polite">
	{#if form?.pesan}
		<p class={form.sukses ? 'pesan-sukses' : 'pesan-error'}>{form.pesan}</p>
	{/if}
</div>

{#if data.akun.length}
	<ul>
		{#each data.akun as a (a.id)}
			<li>
				<div class="info">
					<p class="bantuan">
						{[a.kode, a.game, a.rank].filter(Boolean).join(' · ')}
					</p>
					<h2><a href={resolve('/admin/(kelola)/akun/[id]', { id: a.id })}>{a.nama}</a></h2>
					<p><strong>{rupiah(a.harga)}</strong></p>
					<p class="bantuan">
						{#if !data.arsip}<strong>
								{a.terbit ? 'Terbit' : 'Draf'}
							</strong>&nbsp;·&nbsp;{/if}{a.unggulan ? 'Unggulan · ' : ''}Diperbarui {tulisTanggal(
							a.diperbaruiPada
						)}
					</p>
				</div>
				<div class="aksi">
					{#if data.arsip}
						<form method="POST" action="?/pulihkan{sisa}" {@attach enhance()}>
							<input type="hidden" name="id" value={a.id} />
							<button class="tombol tombol--kedua tombol--kecil">
								Pulihkan<span class="sr">{a.kode}</span>
							</button>
						</form>
					{:else}
						<form method="POST" action="?/status{sisa}" {@attach enhance()}>
							<input type="hidden" name="id" value={a.id} />
							<div class="ruas" role="group" aria-label="Status {a.kode}">
								{#each DAFTAR_STATUS as s (s)}
									<button name="status" value={s} aria-pressed={a.status === s}>
										{LABEL_STATUS[s]}
									</button>
								{/each}
							</div>
						</form>
						<div class="lain">
							<form method="POST" action="?/unggulan{sisa}" {@attach enhance()}>
								<input type="hidden" name="id" value={a.id} />
								<button class="tautan" name="nilai" value={a.unggulan ? 'tidak' : 'ya'}>
									{a.unggulan ? 'Batalkan unggulan' : 'Jadikan unggulan'}<span class="sr">
										{a.kode}
									</span>
								</button>
							</form>
							<form method="POST" action="?/arsipkan{sisa}" {@attach enhance()}>
								<input type="hidden" name="id" value={a.id} />
								<button class="tautan">Arsipkan<span class="sr">{a.kode}</span></button>
							</form>
						</div>
					{/if}
				</div>
			</li>
		{/each}
	</ul>
{:else}
	<div class="kosong">
		{#if data.cari}
			<h2>Tidak ada akun yang cocok</h2>
			<p>Tidak ada kode, nama, atau game yang memuat "{data.cari}".</p>
		{:else if data.arsip}
			<h2>Arsip kosong</h2>
			<p>Akun yang diarsipkan disembunyikan dari pembeli dan bisa dipulihkan dari sini.</p>
		{:else}
			<h2>Belum ada akun</h2>
			<p>Akun baru disimpan sebagai draf dan belum terlihat pembeli.</p>
		{/if}
	</div>
{/if}

<style>
	.atas {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-3);
		margin-bottom: var(--s-3);
	}
	.atas h1 {
		margin: 0;
	}
	nav.game {
		margin: 0;
		padding: 0 0 var(--s-4);
	}
	.cari {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: var(--s-2);
		max-width: 520px;
	}
	.kabar {
		min-height: var(--s-6);
		padding: var(--s-2) 0;
	}
	li {
		display: grid;
		gap: var(--s-3);
		padding: var(--s-4) 0;
		border-top: 1px solid var(--warna-garis);
	}
	h2 {
		font-size: var(--ukuran-3);
		overflow-wrap: anywhere;
	}
	li h2 a {
		display: inline-block;
		padding: var(--s-1) 0;
	}
	.ruas {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
	}
	.ruas button {
		min-height: 44px;
		padding: 0 var(--s-3);
		border: 1px solid var(--warna-tepi);
		background: var(--warna-permukaan);
		cursor: pointer;
	}
	.ruas button + button {
		border-left: 0;
	}
	.ruas button:first-child {
		border-radius: var(--radius) 0 0 var(--radius);
	}
	.ruas button:last-child {
		border-radius: 0 var(--radius) var(--radius) 0;
	}
	.ruas [aria-pressed='true'] {
		background: var(--warna-teks);
		border-color: var(--warna-teks);
		color: #fff;
		font-weight: 700;
	}
	.lain {
		display: flex;
		gap: var(--s-5);
	}
	@media (min-width: 700px) {
		li {
			grid-template-columns: minmax(0, 1fr) 320px;
			align-items: center;
		}
		.lain {
			justify-content: flex-end;
		}
		li > .aksi:not(:has(.ruas)) {
			justify-self: end;
		}
	}
</style>

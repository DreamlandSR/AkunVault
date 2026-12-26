<script lang="ts">
	import { resolve } from '$app/paths';
	import { alamatFoto } from '#lib/foto/sumber.ts';
	import { LABEL_STATUS } from '#lib/katalog/label.ts';
	import { tulisSaringan } from '#lib/katalog/saring.ts';
	import KartuAkun from '#lib/komponen/KartuAkun.svelte';
	import Pratinjau from '#lib/komponen/Pratinjau.svelte';
	import SaringAkun from '#lib/komponen/SaringAkun.svelte';
	import { ribuan, rupiah } from '#lib/rupiah.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let dipilih = $state('');
	const terpilih = $derived(data.akun.find((a) => a.kode === dipilih) ?? data.akun.at(0));
	const halaman = (hal: number) =>
		resolve(`/(publik)/katalog${tulisSaringan({ ...data.saringan, hal }) as `?${string}`}`);
</script>

<Pratinjau
	judul={data.namaGame ? `Akun ${data.namaGame}` : 'Katalog'}
	keterangan="Bandingkan harga, rank, dan status semua akun game yang dijual di AkunVault."
	jalur={resolve(
		data.namaGame ? `/(publik)/katalog?game=${data.saringan.game}` : '/(publik)/katalog'
	)}
/>

<div class="judul">
	<h1>Katalog</h1>
	<p class="redup" role="status">{ribuan(data.total)} akun</p>
</div>

{#if data.toko === 'kosong'}
	<section class="kosong">
		<h2>Belum ada akun yang dijual</h2>
		<p>Akun akan tampil di sini setelah diterbitkan penjual.</p>
		<a class="tombol tombol--kedua" href={resolve('/(publik)/cara-beli')}>Baca cara beli</a>
	</section>
{:else}
	<div class="saring">
		<SaringAkun
			saringan={data.saringan}
			game={data.game}
			rank={data.rank}
			jumlahAktif={data.aktif.length}
		/>
		{#if data.aktif.length && terpilih}
			<p class="aktif">
				<span class="redup">{data.aktif.join(', ')}.</span>
				<a href={resolve('/(publik)/katalog')}>Hapus semua saringan</a>
			</p>
		{/if}
	</div>

	{#if terpilih}
		<div class="dua">
			<table class="banding">
				<caption class="sr">Pilih akun untuk melihat foto dan ringkasannya di samping</caption>
				<thead>
					<tr>
						<th scope="col">Foto</th>
						<th scope="col">Akun</th>
						<th scope="col">Rank</th>
						<th scope="col">Status</th>
						<th scope="col" class="angka">Harga (Rp)</th>
					</tr>
				</thead>
				<tbody>
					{#each data.akun as a (a.kode)}
						<tr class={{ terpilih: a === terpilih }}>
							<td>{@render foto(a)}</td>
							<td>
								<button
									type="button"
									aria-pressed={a === terpilih}
									onclick={() => (dipilih = a.kode)}
								>
									{a.nama}<span>{a.kode}</span>
								</button>
							</td>
							<td>{a.rank}</td>
							<td><span class="status status--{a.status}">{LABEL_STATUS[a.status]}</span></td>
							<td class="angka">{ribuan(a.harga)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
			<aside class="panel" aria-label="Akun terpilih" aria-live="polite">
				<KartuAkun akun={terpilih} ukuran="(max-width: 1280px) 42vw, 500px" />
				<a class="tombol" href={resolve('/(publik)/akun/[slug]', { slug: terpilih.slug })}>
					Lihat isi akun
				</a>
			</aside>
		</div>
		<ul class="ringkas">
			{#each data.akun as a (a.kode)}
				<li>
					<a class="baris" href={resolve('/(publik)/akun/[slug]', { slug: a.slug })}>
						{@render foto(a)}
						<div>
							<div class="baris__atas">
								<span>{a.kode}</span>
								<span class="status status--{a.status}">{LABEL_STATUS[a.status]}</span>
							</div>
							<h2 class="baris__nama">{a.nama}</h2>
							{#if a.keunggulan.length}
								<p class="baris__info">{a.keunggulan.slice(0, 2).join(', ')}</p>
							{/if}
							<p class="baris__harga">{rupiah(a.harga)}</p>
						</div>
					</a>
				</li>
			{/each}
		</ul>
		{#if data.jumlahHalaman > 1}
			<nav class="halaman" aria-label="Halaman katalog">
				{#if data.hal > 1}<a class="tombol tombol--kedua" href={halaman(data.hal - 1)}>
						Sebelumnya
					</a>{/if}
				<p>Halaman {data.hal} dari {data.jumlahHalaman}</p>
				{#if data.hal < data.jumlahHalaman}<a
						class="tombol tombol--kedua"
						href={halaman(data.hal + 1)}
					>
						Berikutnya
					</a>{/if}
			</nav>
		{/if}
	{:else if data.aktif.length}
		<section class="kosong">
			<h2>Tidak ada akun yang cocok</h2>
			<p>Saringan yang dipakai: {data.aktif.join(', ')}.</p>
			<a class="tombol tombol--kedua" href={resolve('/(publik)/katalog')}>Hapus semua saringan</a>
		</section>
	{:else}
		<section class="kosong">
			<h2>Semua akun sudah terjual</h2>
			<p>Belum ada akun baru. Akun yang sudah terjual masih bisa dilihat isinya.</p>
			<a class="tombol tombol--kedua" href={resolve('/(publik)/katalog?status=terjual')}>
				Lihat akun yang terjual
			</a>
		</section>
	{/if}
{/if}

{#snippet foto(a: (typeof data.akun)[number])}
	<img
		src={alamatFoto(a.sampul.kunci, 480)}
		width={a.sampul.lebar}
		height={a.sampul.tinggi}
		alt=""
		loading="lazy"
		class={{ 'foto-terjual': a.status === 'terjual' }}
	/>
{/snippet}

<style>
	.judul {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: var(--s-4);
		padding: var(--s-3) 0 var(--s-4);
	}
	h1 {
		font-size: var(--ukuran-5);
	}
	.aktif {
		margin-top: calc(-1 * var(--s-2));
		padding-bottom: var(--s-4);
		overflow-wrap: anywhere;
	}
	.aktif a {
		display: inline-block;
		padding-block: 10px;
	}
	.dua {
		display: grid;
		grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
		gap: var(--s-6);
		align-items: start;
	}
	.banding {
		border-bottom: 1px solid var(--warna-garis);
	}
	/* Area klik tombolnya seluas baris. */
	.banding tbody tr {
		position: relative;
	}
	.banding button {
		overflow-wrap: anywhere;
	}
	.banding button::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	.panel {
		position: sticky;
		top: var(--s-4);
	}
	.panel .tombol {
		margin-top: var(--s-4);
	}
	.ringkas {
		display: none;
		border-bottom: 1px solid var(--warna-garis);
	}
	.baris__nama {
		font-size: inherit;
		letter-spacing: normal;
	}
	.baris__nama,
	.baris__info {
		overflow-wrap: anywhere;
	}
	.halaman {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--s-3) var(--s-4);
		padding-top: var(--s-5);
	}
	.kosong h2 {
		font-size: var(--ukuran-4);
	}
	.kosong p {
		overflow-wrap: anywhere;
	}
	@media (min-width: 761px) {
		.kosong {
			padding-inline: 0;
		}
	}
	@media (max-width: 1000px) {
		.dua {
			display: none;
		}
		.ringkas {
			display: block;
		}
	}
	/* Tanpa JavaScript, tabelnya tidak bisa memilih akun; daftar ini memuat semua tautannya. */
	@media (scripting: none) {
		.dua {
			display: none;
		}
		.ringkas {
			display: block;
		}
	}
	@media (max-width: 760px) {
		.judul,
		.saring,
		.halaman {
			padding-inline: var(--s-4);
		}
		.judul {
			padding-bottom: var(--s-2);
		}
		h1 {
			font-size: var(--ukuran-4);
		}
	}
</style>

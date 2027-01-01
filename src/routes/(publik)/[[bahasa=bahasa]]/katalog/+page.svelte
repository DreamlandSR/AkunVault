<script lang="ts">
	import { resolve } from '$app/paths';
	import { pakaiBahasa } from '#lib/bahasa/pakai.ts';
	import { tulisSaringan } from '#lib/katalog/saring.ts';
	import EtalaseAkun from '#lib/komponen/EtalaseAkun.svelte';
	import Pratinjau from '#lib/komponen/Pratinjau.svelte';
	import SaringAkun from '#lib/komponen/SaringAkun.svelte';
	import { ribuan } from '#lib/rupiah.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const { bahasa, t, ke } = $derived(pakaiBahasa());

	const halaman = (hal: number) =>
		resolve(
			`/(publik)/[[bahasa=bahasa]]/katalog${tulisSaringan({ ...data.saringan, hal }) as `?${string}`}`,
			ke
		);
</script>

<Pratinjau
	judul={data.namaGame ? t.daftar.judulGame(data.namaGame) : t.katalog}
	keterangan={t.daftar.keterangan}
	jalur={resolve(
		data.namaGame
			? `/(publik)/[[bahasa=bahasa]]/katalog?game=${data.saringan.game}`
			: '/(publik)/[[bahasa=bahasa]]/katalog',
		ke
	)}
/>

<div class="atas">
	<div class="alas"></div>
	<div class="judul">
		<h1>{t.katalog}</h1>
		<p role="status">{t.daftar.jumlah(data.total, ribuan(data.total, bahasa))}</p>
	</div>
</div>

{#if data.toko === 'kosong'}
	<section class="kosong tepi">
		<h2>{t.kosong.belumAda}</h2>
		<p>{t.kosong.isiBelumAda}</p>
		<a class="tombol tombol--kedua" href={resolve('/(publik)/[[bahasa=bahasa]]/cara-beli', ke)}>
			{t.kosong.bacaCara}
		</a>
	</section>
{:else}
	<div class="saring tepi">
		<SaringAkun
			saringan={data.saringan}
			game={data.game}
			rank={data.rank}
			jumlahAktif={data.aktif.length}
		/>
		{#if data.aktif.length && data.akun.length}
			<p class="aktif">
				<span class="redup">{data.aktif.join(', ')}.</span>
				<a href={resolve('/(publik)/[[bahasa=bahasa]]/katalog', ke)}>{t.daftar.hapusSaringan}</a>
			</p>
		{/if}
	</div>

	{#if data.akun.length}
		<EtalaseAkun akun={data.akun} judul="h2" />
		{#if data.jumlahHalaman > 1}
			<nav class="halaman" aria-label={t.daftar.halamanKatalog}>
				{#if data.hal > 1}<a class="tombol tombol--kedua" href={halaman(data.hal - 1)}>
						{t.daftar.sebelumnya}
					</a>{/if}
				<p>{t.daftar.halaman(data.hal, data.jumlahHalaman)}</p>
				{#if data.hal < data.jumlahHalaman}<a
						class="tombol tombol--kedua"
						href={halaman(data.hal + 1)}
					>
						{t.daftar.berikutnya}
					</a>{/if}
			</nav>
		{/if}
	{:else if data.aktif.length}
		<section class="kosong">
			<h2>{t.daftar.tidakCocok}</h2>
			<p>{t.daftar.dipakai} {data.aktif.join(', ')}.</p>
			<a class="tombol tombol--kedua" href={resolve('/(publik)/[[bahasa=bahasa]]/katalog', ke)}>
				{t.daftar.hapusSaringan}
			</a>
		</section>
	{:else}
		<section class="kosong">
			<h2>{t.kosong.terjual}</h2>
			<p>{t.kosong.isiTerjual}</p>
			<a
				class="tombol tombol--kedua"
				href={resolve('/(publik)/[[bahasa=bahasa]]/katalog?status=terjual', ke)}
			>
				{t.kosong.lihatTerjual}
			</a>
		</section>
	{/if}
{/if}

<style>
	.atas {
		display: grid;
	}
	.judul {
		position: relative;
		grid-area: 1 / 1;
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: var(--s-4);
		padding: var(--s-4) 0 76px;
		color: var(--warna-terang);
	}
	.judul p {
		color: var(--warna-terang-2);
	}
	h1 {
		font-size: var(--ukuran-5);
		font-weight: 600;
	}
	/* Menumpang di tepi alas. */
	.tepi {
		position: relative;
		margin-top: -52px;
		box-shadow: var(--bayang-2);
	}
	.saring {
		margin-bottom: var(--s-5);
		padding: var(--s-4) var(--s-5) 0;
		border-radius: var(--radius-besar);
		background: var(--warna-permukaan);
	}
	.aktif {
		margin-top: calc(-1 * var(--s-3));
		padding-bottom: var(--s-3);
		overflow-wrap: anywhere;
	}
	.aktif a {
		display: inline-block;
		padding-block: 8px;
	}
	.halaman {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--s-3) var(--s-4);
		padding-top: var(--s-5);
	}
	@media (max-width: 760px) {
		.judul {
			padding: 2px 0 34px;
		}
		h1 {
			font-weight: 700;
		}
		.tepi {
			margin-top: -24px;
		}
		.saring {
			margin-bottom: var(--s-3);
			padding: 0 14px;
		}
		.aktif {
			margin-top: 0;
			padding-bottom: var(--s-2);
			font-size: var(--ukuran-1);
		}
	}
</style>

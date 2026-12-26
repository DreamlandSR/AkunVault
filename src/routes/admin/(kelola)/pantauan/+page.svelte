<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { ribuan, tulisUkuran } from '#lib/rupiah.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const jumlah = $derived(
		data.hitungan.reduce(
			(j, h) => ({ kunjungan: j.kunjungan + h.kunjungan, klik: j.klik + h.klik }),
			{ kunjungan: 0, klik: 0 }
		)
	);
	const persen = (bagian: number, dari: number) =>
		dari ? `${Math.round((bagian / dari) * 100)}%` : 'Belum ada';
</script>

<svelte:head><title>Pantauan | Admin AkunVault</title></svelte:head>

<h1 class="judul-admin">Pantauan</h1>

<section class="bagian">
	<h2>Kunjungan {data.hari} hari terakhir</h2>
	<p class="bantuan">
		Dihitung setiap kali halaman akun dibuka dan tombol tanya ditekan, tanpa data pengunjung. Orang
		yang sama bisa terhitung lebih dari sekali; kunjungan Anda saat sedang masuk tidak dihitung.
	</p>
	{#if data.hitungan.length}
		<table>
			<thead>
				<tr>
					<th scope="col">Akun</th>
					<th scope="col">Kunjungan</th>
					<th scope="col">Klik tanya</th>
					<th scope="col">Persen</th>
				</tr>
			</thead>
			<tbody>
				{#each data.hitungan as h (h.kode)}
					<tr>
						<th scope="row">
							{#if h.id}
								<a href={resolve('/admin/(kelola)/akun/[id]', { id: h.id })}>{h.nama}</a>
							{:else}{h.nama}{/if}
							<span class="bantuan">{h.kode}</span>
						</th>
						<td>{ribuan(h.kunjungan)}</td>
						<td>{ribuan(h.klik)}</td>
						<td>{persen(h.klik, h.kunjungan)}</td>
					</tr>
				{/each}
			</tbody>
			<tfoot>
				<tr>
					<th scope="row">Jumlah</th>
					<td>{ribuan(jumlah.kunjungan)}</td>
					<td>{ribuan(jumlah.klik)}</td>
					<td>{persen(jumlah.klik, jumlah.kunjungan)}</td>
				</tr>
			</tfoot>
		</table>
	{:else}
		<p class="belum">Belum ada kunjungan yang tercatat.</p>
	{/if}
</section>

<section class="bagian">
	<h2>Kapasitas paket gratis</h2>
	<p class="bantuan">Peringatan muncul di semua halaman admin mulai 80%.</p>
	<dl>
		{#each data.kapasitas as k (k.nama)}
			<div>
				<dt id="kap-{k.nama}">{k.nama}</dt>
				<dd>
					<span class={{ menipis: k.menipis }}>
						{tulisUkuran(k.terpakai)} dari {tulisUkuran(k.batas)}
					</span>
					<meter
						aria-labelledby="kap-{k.nama}"
						min="0"
						max={k.batas}
						high={k.batas * 0.8}
						optimum="0"
						value={k.terpakai}
					></meter>
					{#if k.menipis}<p class="menipis">{k.saran}</p>{/if}
				</dd>
			</div>
		{/each}
	</dl>
</section>

<section class="bagian">
	<h2>Cadangan</h2>
	<p>
		Jalankan <code>npm run cadangan:staging</code> di komputer Anda seminggu sekali. Hasilnya memuat foto
		asli yang belum ditutup, jadi jangan dibagikan.
	</p>
</section>

<section class="bagian">
	<h2>Kirim ulang semua data</h2>
	<p>
		Pakai bila isi situs tidak sama dengan data di sini, atau setelah memulihkan cadangan. Data dan
		foto Anda tidak berubah.
	</p>
	<form method="POST" action="?/kirimUlang" {@attach enhance()}>
		<button class="tombol tombol--kedua">Kirim ulang semua data</button>
	</form>
	<div aria-live="polite">
		{#if form?.pesan}
			<p class={form.sukses ? 'pesan-sukses' : 'pesan-error'}>{form.pesan}</p>
		{/if}
	</div>
</section>

<style>
	.bagian p {
		max-width: var(--lebar-baca);
	}
	table {
		width: 100%;
		margin-top: var(--s-3);
		border-collapse: collapse;
		font-variant-numeric: tabular-nums;
	}
	th,
	td {
		padding: var(--s-2) 0 var(--s-2) var(--s-3);
		border-bottom: 1px solid var(--warna-garis);
		text-align: right;
		vertical-align: top;
	}
	th {
		font-weight: 600;
	}
	thead th {
		font-size: var(--ukuran-1);
		color: var(--warna-teks-2);
	}
	th:first-child {
		padding-left: 0;
		text-align: left;
		overflow-wrap: anywhere;
	}
	th .bantuan {
		display: block;
		font-weight: 400;
	}
	tfoot :is(th, td) {
		border-bottom: 0;
		font-weight: 700;
	}
	.belum,
	form {
		margin-top: var(--s-3);
	}
	dl > div {
		display: grid;
		gap: var(--s-1);
		max-width: 520px;
		margin-top: var(--s-4);
	}
	dt {
		font-weight: 600;
	}
	meter {
		display: block;
		width: 100%;
		height: 20px;
		margin-top: var(--s-1);
	}
	.menipis {
		color: var(--warna-dipesan);
		font-weight: 700;
	}
	code {
		overflow-wrap: anywhere;
	}
</style>

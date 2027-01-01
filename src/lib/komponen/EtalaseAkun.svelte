<script lang="ts">
	import { resolve } from '$app/paths';
	import { pakaiBahasa } from '#lib/bahasa/pakai.ts';
	import { alamatFoto, sumberFoto } from '#lib/foto/sumber.ts';
	import type { AkunRingkas } from '#lib/katalog/tipe.ts';
	import { rupiah } from '#lib/rupiah.ts';

	type Props = {
		akun: (Pick<
			AkunRingkas,
			'kode' | 'slug' | 'nama' | 'harga' | 'status' | 'rank' | 'keunggulan' | 'sampul'
		> & { namaGame: string })[];
		/** Tingkat judul nama akun, mengikuti judul di atasnya. */
		judul: 'h2' | 'h3';
	};
	let { akun, judul }: Props = $props();
	const { bahasa, t, ke } = $derived(pakaiBahasa());

	/** Jumlah ganjil: di HP akun pertama tampil lebar, supaya tidak ada ruang kosong. */
	const selebar = (i: number) => i === 0 && akun.length % 2 === 1;
</script>

<!-- Baris lebar di desktop, dua kolom di HP. Seluruh kotak adalah satu tautan. -->
<ul>
	{#each akun as a, i (a.kode)}
		<li class={{ lebar: selebar(i) }}>
			<article>
				<img
					src={alamatFoto(a.sampul.kunci, 480)}
					srcset={sumberFoto(a.sampul)}
					sizes="(max-width: 760px) {selebar(i)
						? '100vw'
						: '50vw'}, (max-width: 1000px) 240px, 340px"
					width={a.sampul.lebar}
					height={a.sampul.tinggi}
					alt=""
					loading={i ? 'lazy' : 'eager'}
					class={{ 'foto-terjual': a.status === 'terjual' }}
				/>
				<div class="isi">
					<p class="meta">
						<span>{a.kode}</span>
						<span class="status status--{a.status}">{t.status[a.status]}</span>
					</p>
					<svelte:element this={judul} class="nama">
						<a href={resolve('/(publik)/[[bahasa=bahasa]]/akun/[slug]', { ...ke, slug: a.slug })}>
							{a.nama}
						</a>
					</svelte:element>
					<ul class="info">
						<li>{a.namaGame}</li>
						{#if a.rank}<li>Rank {a.rank}</li>{/if}
						{#each a.keunggulan.slice(0, 2) as k, n (n)}<li lang="id">{k}</li>{/each}
					</ul>
				</div>
				<div class="bayar">
					<p class="harga">{rupiah(a.harga, bahasa)}</p>
					<span class="tombol tombol--kedua" aria-hidden="true">{t.lihatIsi}</span>
				</div>
			</article>
		</li>
	{/each}
</ul>

<style>
	ul {
		display: grid;
		gap: var(--s-4);
	}
	article {
		position: relative;
		display: grid;
		grid-template-columns: 340px minmax(0, 1fr) 200px;
		gap: var(--s-6);
		align-items: center;
		padding: var(--s-3);
		border-radius: var(--radius-besar);
		background: var(--warna-permukaan);
		box-shadow: var(--bayang-1);
	}
	article:hover {
		box-shadow:
			0 0 0 2px var(--warna-aksen),
			var(--bayang-1);
	}
	img {
		border-radius: var(--radius);
	}
	.meta {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		margin-bottom: var(--s-1);
		color: var(--warna-teks-2);
		font-size: var(--ukuran-1);
	}
	.nama {
		font-size: 1.25rem;
		font-weight: 600;
		overflow-wrap: anywhere;
	}
	.nama a {
		color: inherit;
		text-decoration: none;
	}
	.nama a::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: var(--radius-besar);
	}
	.nama a:focus-visible {
		outline: none;
	}
	.nama a:focus-visible::after {
		outline: 3px solid var(--warna-fokus);
		outline-offset: 2px;
	}
	.info {
		display: block;
		margin-top: var(--s-3);
		color: var(--warna-teks-2);
		overflow-wrap: anywhere;
	}
	.bayar {
		display: grid;
		gap: var(--s-3);
		align-content: center;
		align-self: stretch;
		padding: 0 var(--s-3) 0 var(--s-5);
		border-left: 1px solid var(--warna-garis);
	}
	.bayar .tombol {
		padding: 0 var(--s-3);
	}
	/* Mulai Rp 1 miliar, ukuran biasa tidak muat di kolomnya. */
	.harga {
		font-size: clamp(1.125rem, 1.7vw, 1.3125rem);
	}
	@media (max-width: 1000px) {
		article {
			grid-template-columns: 240px minmax(0, 1fr);
			gap: var(--s-2) var(--s-4);
		}
		img {
			grid-row: 1 / span 2;
		}
		.bayar {
			padding: 0;
			border: 0;
		}
		.bayar .tombol {
			display: none;
		}
	}
	@media (max-width: 760px) {
		ul {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 10px;
		}
		.lebar {
			grid-column: 1 / -1;
		}
		article {
			display: flex;
			flex-direction: column;
			align-items: stretch;
			gap: 0;
			height: 100%;
			padding: 0 0 10px;
			overflow: hidden;
		}
		img {
			border-radius: 0;
		}
		.isi,
		.bayar {
			padding: 0 10px;
		}
		.bayar {
			display: block;
			align-self: auto;
			margin-top: auto;
		}
		.meta {
			justify-content: space-between;
			gap: 6px;
			margin: var(--s-2) 0 3px;
			font-size: 0.75rem;
		}
		.status {
			gap: var(--s-1);
			padding: 0;
			background: none;
			font-size: 0.75rem;
		}
		.nama {
			font-size: 0.875rem;
			line-height: 1.3;
			letter-spacing: 0;
		}
		.info {
			display: none;
		}
		.harga {
			margin-top: 3px;
			font-size: 1rem;
		}
		.lebar .nama {
			font-size: 1rem;
		}
		.lebar .harga {
			font-size: 1.125rem;
		}
	}
</style>

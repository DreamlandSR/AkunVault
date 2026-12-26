<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	const menu = [
		{ rute: '/admin/(kelola)', nama: 'Akun' },
		{ rute: '/admin/(kelola)/game', nama: 'Game' },
		{ rute: '/admin/(kelola)/pengaturan', nama: 'Pengaturan' },
		{ rute: '/admin/(kelola)/pantauan', nama: 'Pantauan' }
	] as const;
	const terbuka = (rute: string) => {
		const kini = page.route.id ?? '';
		// Halaman tambah dan ubah akun ada di /admin/akun, sedangkan daftarnya di /admin.
		const awal = rute === menu[0].rute ? `${rute}/akun/` : `${rute}/`;
		return kini === rute || kini.startsWith(awal);
	};
</script>

<div class="bingkai">
	<header>
		<a class="logo" href={resolve('/admin/(kelola)')}>AkunVault</a>
		<nav class="game" aria-label="Menu admin">
			{#each menu as m (m.rute)}
				<a href={resolve(m.rute)} aria-current={terbuka(m.rute) ? 'page' : undefined}>
					{m.nama}
				</a>
			{/each}
		</nav>
		<form method="POST" action="/admin?/keluar">
			<button class="tombol tombol--kedua" title="Masuk sebagai {data.namaPengguna}">Keluar</button>
		</form>
	</header>
	{#if data.tertinggal}
		<form class="tertinggal" method="POST" action="/admin?/sebarkan">
			<p role="alert">
				<strong>Perubahan terakhir belum sampai ke pembeli.</strong> Data Anda sudah tersimpan.
			</p>
			<button class="tombol tombol--kecil">Kirim ulang</button>
		</form>
	{/if}
	{#each data.menipis as k (k.nama)}
		<div class="tertinggal" role="alert">
			<p>
				<strong>{k.nama} hampir penuh: {Math.round((k.terpakai / k.batas) * 100)}%.</strong>
				{k.saran}
			</p>
			<a href={resolve('/admin/(kelola)/pantauan')}>Lihat Pantauan</a>
		</div>
	{/each}
	<main>{@render children()}</main>
</div>

<style>
	.bingkai {
		max-width: 960px;
		margin: 0 auto;
		padding: var(--s-4) var(--s-4) var(--s-8);
	}
	header {
		display: grid;
		grid-template-columns: 1fr auto;
		align-items: center;
		gap: var(--s-2) var(--s-5);
		margin-bottom: var(--s-6);
		border-bottom: 1px solid var(--warna-garis);
	}
	header nav.game {
		grid-column: 1 / -1;
		order: 3;
		margin: 0;
		padding: 0;
	}
	.tertinggal {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-3);
		margin-bottom: var(--s-5);
		padding: var(--s-3) var(--s-4);
		border: 2px solid var(--warna-dipesan);
		border-radius: var(--radius);
		background: var(--warna-permukaan);
	}
	@media (min-width: 700px) {
		header {
			grid-template-columns: auto 1fr auto;
			padding-bottom: var(--s-3);
		}
		header nav.game {
			grid-column: auto;
			order: 0;
		}
	}
</style>

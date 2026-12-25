<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head><title>Admin | AkunVault</title></svelte:head>

<header>
	<p class="logo">AkunVault</p>
	<form method="POST" action="?/keluar">
		<button class="tombol tombol--kedua">Keluar</button>
	</form>
</header>
<main>
	<h1>Kelola akun</h1>
	<p class="redup">Masuk sebagai {data.namaPengguna}. Pengelolaan akun belum tersedia.</p>
</main>

<style>
	header,
	main {
		max-width: var(--lebar-konten);
		margin: 0 auto;
		padding: var(--s-4);
	}
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	h1 {
		margin-bottom: var(--s-2);
		font-size: var(--ukuran-5);
	}
</style>

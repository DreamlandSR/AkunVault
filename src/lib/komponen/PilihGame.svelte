<script lang="ts">
	import { resolve } from '$app/paths';

	let { game }: { game: { slug: string; nama: string }[] } = $props();
</script>

<nav aria-label="Pilih game">
	<a href={resolve('/(publik)')} aria-current="page">Semua</a>
	{#each game as g (g.slug)}
		<a href={resolve(`/(publik)/katalog?game=${encodeURIComponent(g.slug)}`)}>{g.nama}</a>
	{/each}
</nav>

<style>
	nav {
		display: flex;
		gap: var(--s-2);
		padding: 3px;
		overflow-x: auto;
		scrollbar-width: none;
	}
	a {
		display: flex;
		flex: none;
		align-items: center;
		min-height: 42px;
		padding: 0 var(--s-4);
		border: 1px solid var(--warna-alas-garis);
		border-radius: 99px;
		color: var(--warna-terang);
		font-weight: 600;
		text-decoration: none;
	}
	a:hover {
		background: var(--warna-alas-2);
	}
	[aria-current] {
		border-color: var(--warna-terang);
		background: var(--warna-terang);
		color: var(--warna-alas);
	}
	[aria-current]:hover {
		background: var(--warna-permukaan);
	}
	/* Daftar ini bisa digulir, jadi garis fokus di luarnya akan terpotong. */
	a:focus-visible {
		outline-offset: -1px;
	}
	@media (max-width: 760px) {
		nav {
			gap: 6px;
			margin-inline: calc(-1 * var(--s-4));
			padding-inline: var(--s-4);
		}
		a {
			min-height: 36px;
			padding: 0 13px;
			font-size: var(--ukuran-1);
		}
	}
</style>

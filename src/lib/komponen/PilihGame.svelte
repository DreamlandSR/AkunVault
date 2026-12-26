<script lang="ts">
	import { resolve } from '$app/paths';

	let { game }: { game: { slug: string; nama: string }[] } = $props();
</script>

<nav class="game" aria-label="Pilih game">
	<a href={resolve('/(publik)')} aria-current="page">Semua</a>
	{#each game as g (g.slug)}
		<a href={resolve(`/(publik)/katalog?game=${encodeURIComponent(g.slug)}`)}>{g.nama}</a>
	{/each}
</nav>

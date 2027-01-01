<script lang="ts">
	import '@fontsource-variable/schibsted-grotesk';
	import '#lib/gaya/token.css';
	import '#lib/gaya/dasar.css';
	import { page } from '$app/state';
	import favicon from '#lib/assets/favicon.svg';
	import { bahasaDari } from '#lib/bahasa/bahasa.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// Server sudah mengisinya; ini untuk pindah bahasa tanpa memuat ulang halaman.
	$effect(() => {
		document.documentElement.lang = bahasaDari(page.url.pathname);
	});
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>

{@render children()}

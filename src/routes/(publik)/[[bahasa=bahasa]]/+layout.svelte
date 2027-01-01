<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { alihBahasa } from '#lib/bahasa/bahasa.ts';
	import { pakaiBahasa } from '#lib/bahasa/pakai.ts';
	import { MAKS_CARI } from '#lib/katalog/saring.ts';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	const { bahasa, t, ke } = $derived(pakaiBahasa());

	const diKatalog = $derived(page.route.id === '/(publik)/[[bahasa=bahasa]]/katalog');
	const lain = $derived(bahasa === 'en' ? 'id' : 'en');
</script>

<a class="lewati" href="#isi">{t.kerangka.lewati}</a>
<header class="kepala">
	<div>
		<a class="logo" href={resolve('/(publik)/[[bahasa=bahasa]]', ke)}>AkunVault</a>
		<form role="search" action={resolve('/(publik)/[[bahasa=bahasa]]/katalog', ke)}>
			<label class="sr" for="cari">{t.kerangka.cari}</label>
			<input
				id="cari"
				type="search"
				name="q"
				maxlength={MAKS_CARI}
				value={diKatalog ? (page.url.searchParams.get('q') ?? '') : ''}
				enterkeyhint="search"
				placeholder={t.kerangka.contohCari}
			/>
		</form>
		<nav aria-label={t.kerangka.utama}>
			<a
				href={resolve('/(publik)/[[bahasa=bahasa]]/katalog', ke)}
				aria-current={diKatalog ? 'page' : undefined}
			>
				{t.katalog}
			</a>
			<a
				href={resolve('/(publik)/[[bahasa=bahasa]]/cara-beli', ke)}
				aria-current={page.route.id === '/(publik)/[[bahasa=bahasa]]/cara-beli'
					? 'page'
					: undefined}
			>
				{t.caraBeli}
			</a>
			<!-- eslint-disable svelte/no-navigation-without-resolve -- halaman ini dalam bahasa lain -->
			<a
				class="bahasa"
				href={alihBahasa(page.url.pathname, lain) + page.url.search}
				hreflang={lain}
				lang={lain}
				aria-label={lain === 'en' ? 'EN, English version' : 'ID, versi bahasa Indonesia'}
			>
				{lain.toUpperCase()}
			</a>
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		</nav>
	</div>
</header>
<main class="wadah" id="isi" tabindex="-1">{@render children()}</main>
<footer class="kaki">
	<div class="wadah">
		<p class="redup">
			{t.kerangka.tentang}
			{#if data.jamBalas}{t.kerangka.dibalas(data.jamBalas)}{/if}
		</p>
		<nav aria-label={t.kerangka.kaki}>
			<a href={resolve('/(publik)/[[bahasa=bahasa]]/cara-beli', ke)}>{t.caraBeli}</a>
			<a href={resolve('/(publik)/[[bahasa=bahasa]]/privasi', ke)}>{t.privasi}</a>
		</nav>
	</div>
</footer>

<style>
	.lewati {
		position: absolute;
		z-index: 1;
		left: var(--s-4);
		top: var(--s-2);
		padding: var(--s-3) var(--s-4);
		background: var(--warna-permukaan);
		color: var(--warna-aksen);
		font-weight: 600;
	}
	.lewati:not(:focus) {
		clip-path: inset(50%);
	}
	main:focus {
		outline: none;
	}
</style>

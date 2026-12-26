<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { MAKS_CARI } from '#lib/katalog/saring.ts';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	const diKatalog = $derived(page.route.id === '/(publik)/katalog');
</script>

<a class="lewati" href="#isi">Langsung ke isi</a>
<header class="kepala">
	<div>
		<a class="logo" href={resolve('/(publik)')}>AkunVault</a>
		<form role="search" action={resolve('/(publik)/katalog')}>
			<label class="sr" for="cari">Cari akun</label>
			<input
				id="cari"
				type="search"
				name="q"
				maxlength={MAKS_CARI}
				value={diKatalog ? (page.url.searchParams.get('q') ?? '') : ''}
				enterkeyhint="search"
				placeholder="Cari kode, game, atau item"
			/>
		</form>
		<nav aria-label="Utama">
			<a href={resolve('/(publik)/katalog')} aria-current={diKatalog ? 'page' : undefined}>
				Katalog
			</a>
			<a
				href={resolve('/(publik)/cara-beli')}
				aria-current={page.route.id === '/(publik)/cara-beli' ? 'page' : undefined}
			>
				Cara beli
			</a>
		</nav>
	</div>
</header>
<main class="wadah" id="isi" tabindex="-1">{@render children()}</main>
<footer class="kaki">
	<div class="wadah">
		<p class="redup">
			AkunVault menjual akun milik satu penjual.
			{#if data.jamBalas}Pertanyaan dibalas lewat WhatsApp pukul {data.jamBalas}.{/if}
		</p>
		<nav aria-label="Kaki">
			<a href={resolve('/(publik)/cara-beli')}>Cara beli</a>
			<a href={resolve('/(publik)/privasi')}>Kebijakan privasi</a>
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

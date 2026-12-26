<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();
</script>

<a class="lewati" href="#isi">Langsung ke isi</a>
<header class="kepala">
	<a class="logo" href={resolve('/(publik)')}>AkunVault</a>
	<form role="search" action={resolve('/(publik)/katalog')}>
		<label class="sr" for="cari">Cari akun</label>
		<input
			id="cari"
			type="search"
			name="q"
			maxlength="80"
			enterkeyhint="search"
			placeholder="Cari kode, game, atau item"
		/>
	</form>
	<nav aria-label="Utama">
		<a
			href={resolve('/(publik)/katalog')}
			aria-current={page.route.id === '/(publik)/katalog' ? 'page' : undefined}
		>
			Katalog
		</a>
		<a href={resolve('/(publik)#cara-beli')}>Cara beli</a>
	</nav>
</header>
<main class="wadah" id="isi" tabindex="-1">{@render children()}</main>
<footer class="kaki">
	<div class="wadah">
		<p class="redup">
			AkunVault menjual akun milik satu penjual.
			{#if data.jamBalas}Pertanyaan dibalas lewat WhatsApp pukul {data.jamBalas}.{/if}
		</p>
		<nav aria-label="Kaki">
			<a href={resolve('/(publik)#cara-beli')}>Cara beli</a>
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
		font-weight: 600;
	}
	.lewati:not(:focus) {
		clip-path: inset(50%);
	}
	main:focus {
		outline: none;
	}
</style>

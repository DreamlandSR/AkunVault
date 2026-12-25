<script lang="ts">
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
</script>

<svelte:head><title>Masuk admin | AkunVault</title></svelte:head>

<main>
	<p class="logo">AkunVault</p>
	<h1>Masuk admin</h1>
	<form method="POST">
		{#if form?.pesan}<p class="pesan-error" id="galat" role="alert">{form.pesan}</p>{/if}
		<div class="isian">
			<label for="nama">Nama pengguna</label>
			<input
				id="nama"
				name="nama"
				type="text"
				autocomplete="username"
				autocapitalize="none"
				spellcheck="false"
				maxlength="64"
				required
				aria-describedby={form?.pesan ? 'galat' : undefined}
			/>
		</div>
		<div class="isian">
			<label for="password">Password</label>
			<input
				id="password"
				name="password"
				type="password"
				autocomplete="current-password"
				maxlength="256"
				required
				aria-describedby={form?.pesan ? 'galat' : undefined}
			/>
		</div>
		<button class="tombol">Masuk</button>
	</form>
</main>

<style>
	main {
		max-width: 400px;
		margin: 0 auto;
		padding: var(--s-8) var(--s-4);
	}
	h1 {
		margin: var(--s-2) 0 var(--s-5);
		font-size: var(--ukuran-5);
	}
	form {
		display: grid;
		gap: var(--s-4);
	}
</style>

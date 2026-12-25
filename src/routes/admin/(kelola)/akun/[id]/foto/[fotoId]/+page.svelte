<script lang="ts">
	import { resolve } from '$app/paths';
	import TutupFoto from '#lib/komponen/TutupFoto.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head><title>Periksa foto {data.nomor} | {data.akun.kode}</title></svelte:head>

<p>
	<a class="kembali" href={resolve('/admin/(kelola)/akun/[id]', { id: data.akun.id })}>
		{data.akun.kode} · {data.akun.nama}
	</a>
</p>
<h1 class="judul-admin">Periksa foto {data.nomor} dari {data.jumlah}</h1>

{#key data.foto.id}
	<TutupFoto
		akunId={data.akun.id}
		foto={data.foto}
		nomor={data.nomor}
		berikutnya={data.berikutnya}
	/>
{/key}

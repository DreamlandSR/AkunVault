<script lang="ts">
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const rupiah = (n: number) => 'Rp ' + String(n).replace(/\B(?=(\d{3})+$)/g, '.');
</script>

<svelte:head>
	<title>Uji CPU</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<h1>{data.total} akun</h1>
<table>
	<tbody>
		{#each data.akun as a (a.kode)}
			<tr>
				<td><img src="/foto/{a.sampul.kunci}/480" alt={a.sampul.alt} loading="lazy" /></td>
				<td><button type="button">{a.nama}<span>{a.kode}</span></button></td>
				<td>{a.rank ?? 'Tidak ada'}</td>
				<td>{a.status}</td>
				<td>{rupiah(a.harga)}</td>
			</tr>
		{/each}
	</tbody>
</table>
{#each data.akun as a (a.kode)}
	<a href={resolve(`/uji-cpu?akun=${a.slug}`)}>
		<img src="/foto/{a.sampul.kunci}/480" alt={a.sampul.alt} loading="lazy" />
		<span>{a.kode}</span><span>{a.status}</span><strong>{a.nama}</strong>
		<span>{a.keunggulan.join(', ')}</span><span>{rupiah(a.harga)}</span>
	</a>
{/each}

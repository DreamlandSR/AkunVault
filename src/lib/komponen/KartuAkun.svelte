<script lang="ts">
	import { resolve } from '$app/paths';
	import { pakaiBahasa } from '#lib/bahasa/pakai.ts';
	import { alamatFoto, sumberFoto } from '#lib/foto/sumber.ts';
	import type { AkunRingkas } from '#lib/katalog/tipe.ts';
	import { rupiah } from '#lib/rupiah.ts';

	type Props = {
		akun: Pick<
			AkunRingkas,
			'kode' | 'slug' | 'nama' | 'harga' | 'status' | 'keunggulan' | 'sampul'
		>;
	};
	let { akun }: Props = $props();
	const { bahasa, t, ke } = $derived(pakaiBahasa());
	const tujuan = $derived(
		resolve('/(publik)/[[bahasa=bahasa]]/akun/[slug]', { ...ke, slug: akun.slug })
	);
</script>

<!-- Akun unggulan di beranda: foto besar di atas beludru, label menggantung di tepinya. -->
<article>
	<!-- Tautan yang sama ada di nama akun, jadi yang ini dilewati keyboard dan pembaca layar. -->
	<a class="foto" href={tujuan} tabindex="-1" aria-hidden="true">
		<img
			src={alamatFoto(akun.sampul.kunci, 960)}
			srcset={sumberFoto(akun.sampul)}
			sizes="(max-width: 1000px) 100vw, (max-width: 1280px) calc(100vw - 444px), 836px"
			width={akun.sampul.lebar}
			height={akun.sampul.tinggi}
			alt=""
			class={{ 'foto-terjual': akun.status === 'terjual' }}
			fetchpriority="high"
		/>
	</a>
	<div class="label">
		<div class="label__kertas">
			<div class="label__atas">
				<span>{akun.kode}</span>
				<span class="status status--{akun.status}">{t.status[akun.status]}</span>
			</div>
			<h2 class="label__nama"><a href={tujuan}>{akun.nama}</a></h2>
			<p class={['harga', akun.harga >= 10_000_000 && 'harga--panjang']}>
				{rupiah(akun.harga, bahasa)}
			</p>
			{#if akun.keunggulan.length}
				<ul class="label__unggul" lang="id">
					{#each akun.keunggulan as k, i (i)}<li>{k}</li>{/each}
				</ul>
			{/if}
			<a class="tombol" href={tujuan} aria-label="{t.lihatIsi} {akun.nama}">{t.lihatIsi}</a>
		</div>
	</div>
</article>

<style>
	article {
		--jarak-foto: var(--s-5);
		display: grid;
		grid-template-columns: minmax(0, 1fr) 372px;
		align-items: end;
		gap: var(--jarak-foto);
	}
	.foto {
		margin-bottom: var(--s-7);
		border-radius: var(--radius);
		overflow: hidden;
		box-shadow: 0 24px 40px -20px #000;
	}
	img {
		background: #0c1d16;
	}
	/* Sebagian label keluar dari alas, sehingga terlihat berada di atasnya. */
	.label {
		margin-bottom: -40px;
	}
	.tombol {
		width: 100%;
		margin-top: var(--s-4);
	}
	@media (max-width: 1000px) {
		article {
			display: block;
		}
		.foto {
			display: block;
			margin-bottom: 0;
		}
		.label {
			margin: var(--s-4) 0 0;
		}
	}
	@media (max-width: 760px) {
		.foto {
			margin-inline: calc(-1 * var(--s-4));
			border-radius: 0;
			box-shadow: none;
		}
		.label,
		.tombol {
			margin-top: var(--s-3);
		}
	}
</style>

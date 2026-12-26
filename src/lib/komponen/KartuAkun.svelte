<script lang="ts">
	import { resolve } from '$app/paths';
	import { alamatFoto, sumberFoto } from '#lib/foto/sumber.ts';
	import { LABEL_STATUS } from '#lib/katalog/label.ts';
	import type { AkunRingkas } from '#lib/katalog/tipe.ts';
	import { rupiah } from '#lib/rupiah.ts';

	type Props = {
		akun: Pick<
			AkunRingkas,
			'kode' | 'slug' | 'nama' | 'harga' | 'status' | 'keunggulan' | 'sampul'
		>;
		/** Lebar foto di layar, untuk atribut sizes. */
		ukuran: string;
		/** Tampilan terbesar: label di samping foto pada desktop, dan foto dimuat lebih dulu. */
		utama?: boolean;
	};
	let { akun, ukuran, utama = false }: Props = $props();

	const tujuan = $derived(resolve('/(publik)/akun/[slug]', { slug: akun.slug }));
</script>

<article class={{ utama }}>
	<!-- Tautan yang sama ada di nama akun, jadi yang ini dilewati keyboard dan pembaca layar. -->
	<a href={tujuan} tabindex="-1" aria-hidden="true">
		<img
			src={alamatFoto(akun.sampul.kunci, 960)}
			srcset={sumberFoto(akun.sampul)}
			sizes={ukuran}
			width={akun.sampul.lebar}
			height={akun.sampul.tinggi}
			alt=""
			class={{ 'foto-terjual': akun.status === 'terjual' }}
			loading={utama ? 'eager' : 'lazy'}
			fetchpriority={utama ? 'high' : undefined}
		/>
	</a>
	<div class="label">
		<div class="label__atas">
			<span>{akun.kode}</span>
			<span class="status status--{akun.status}">{LABEL_STATUS[akun.status]}</span>
		</div>
		<h2 class="label__nama"><a href={tujuan}>{akun.nama}</a></h2>
		<p class={['harga', akun.harga >= 10_000_000 && 'harga--panjang']}>{rupiah(akun.harga)}</p>
		{#if akun.keunggulan.length}
			<ul class="label__unggul">
				{#each akun.keunggulan as k, i (i)}<li>{k}</li>{/each}
			</ul>
		{/if}
		{#if utama}<a class="tombol" href={tujuan} aria-label="Lihat isi akun {akun.nama}">
				Lihat isi akun
			</a>{/if}
	</div>
</article>

<style>
	.label {
		margin-right: 28px;
	}
	.label__nama {
		overflow-wrap: anywhere;
	}
	.utama .label__nama {
		font-size: var(--ukuran-4);
	}
	.utama .tombol {
		margin-top: 20px;
	}
	@media (max-width: 760px) {
		.label {
			margin: 0 var(--s-4) 28px 0;
			padding-right: 18px;
		}
		.utama .label__nama {
			font-size: 1.3125rem;
		}
		.utama .harga {
			font-size: var(--ukuran-5);
		}
		.utama .tombol {
			display: none;
		}
	}
	/* Mulai Rp 10.000.000, ukuran terbesar tidak muat di label. */
	.utama .harga.harga--panjang {
		font-size: 1.75rem;
	}
	@media (max-width: 340px) {
		.harga.harga--panjang,
		.utama .harga.harga--panjang {
			font-size: 1.5rem;
		}
	}
	/* Label di samping foto, dengan tali mendatar. */
	@media (min-width: 1001px) {
		.utama {
			display: grid;
			grid-template-columns: minmax(0, 1fr) 350px;
			align-items: end;
		}
		.utama .label {
			margin: 0 0 36px;
			padding: 28px 24px 28px 62px;
			clip-path: polygon(38px 0, 100% 0, 100% 100%, 38px 100%, 0 calc(100% - 46px), 0 46px);
		}
		.utama .label::before {
			left: 22px;
			top: calc(50% - 11px);
			width: 22px;
			height: 22px;
		}
		.utama .label::after {
			left: 0;
			top: calc(50% - 1px);
			width: 23px;
			height: 2px;
		}
		.utama .harga {
			font-size: var(--ukuran-6);
		}
		.utama .label__unggul {
			display: block;
			font-size: 1.0625rem;
		}
	}
</style>

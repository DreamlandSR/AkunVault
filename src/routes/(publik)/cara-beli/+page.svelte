<script lang="ts">
	import { resolve } from '$app/paths';
	import Pratinjau from '#lib/komponen/Pratinjau.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Pratinjau
	judul="Cara beli"
	keterangan="Langkah membeli akun secara langsung atau lewat rekber, ketentuan garansi, dan risiko yang perlu diketahui sebelum membayar."
	jalur={resolve('/(publik)/cara-beli')}
/>

{#snippet langkah(isi: string[], nama: string)}
	{#if isi.length}
		<ol>
			{#each isi as l, i (i)}<li>{l}</li>{/each}
		</ol>
	{:else}
		<p class="redup">
			Langkah {nama} belum diisi oleh penjual. Tanyakan lewat WhatsApp sebelum membayar.
		</p>
	{/if}
{/snippet}

<div class="dokumen">
	<h1>Cara beli</h1>
	<p>
		Pilih akun di <a href={resolve('/(publik)/katalog')}>katalog</a>, lihat semua fotonya, lalu
		tekan "Tanya akun ini". WhatsApp terbuka dengan kode dan nama akun yang sudah terisi. Pembayaran
		tidak dilakukan di situs ini.
	</p>

	<h2>Transaksi langsung</h2>
	<p>Anda membayar dan menerima akun langsung dari penjual, tanpa perantara.</p>
	{@render langkah(data.langsung, 'transaksi langsung')}

	<h2>Lewat rekber</h2>
	<p>
		Rekber (rekening bersama) adalah pihak ketiga yang menahan uang sampai akun Anda terima.
		Penyedia rekber disepakati bersama penjual; AkunVault tidak menyediakan jasa rekber.
	</p>
	{@render langkah(data.rekber, 'lewat rekber')}

	<h2>Garansi</h2>
	{#if data.garansi}
		<p class="isi">{data.garansi}</p>
	{:else}
		<p class="redup">
			Ketentuan garansi belum diisi oleh penjual. Sepakati lewat WhatsApp sebelum membayar.
		</p>
	{/if}

	<h2 id="risiko">Risiko yang perlu Anda ketahui</h2>
	<ul>
		<li>
			Penerbit game dapat melarang jual beli akun dalam ketentuan layanannya. Akun bisa diblokir
			atau ditarik kapan saja, termasuk setelah Anda membayar. Baca dulu ketentuan game yang Anda
			pilih.
		</li>
		<li>
			Akun bisa diminta kembali lewat layanan bantuan game oleh orang yang memegang data awalnya.
			Tanyakan data apa saja yang diserahkan, lalu segera ganti password dan data pemulihannya.
		</li>
		<li>AkunVault bukan bagian dari penerbit game dan tidak bisa membatalkan keputusan mereka.</li>
		<li>
			Penjual tidak memerlukan password atau kode OTP akun pribadi Anda. Jangan berikan kepada siapa
			pun.
		</li>
	</ul>
	<p>Bila risiko ini tidak bisa Anda terima, sebaiknya jangan membeli.</p>
	<p><a class="tombol" href={resolve('/(publik)/katalog')}>Lihat katalog</a></p>
</div>

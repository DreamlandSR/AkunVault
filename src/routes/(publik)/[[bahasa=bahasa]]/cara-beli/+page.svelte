<!-- Isi kedua bahasa harus selalu sama. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { pakaiBahasa } from '#lib/bahasa/pakai.ts';
	import Pratinjau from '#lib/komponen/Pratinjau.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const { bahasa, t, ke } = $derived(pakaiBahasa());
	/** Ada tulisan penjual yang hanya tersedia dalam bahasa Indonesia. */
	const belumInggris = $derived(
		[
			[data.langsung.isi.length, data.langsung.bahasa],
			[data.rekber.isi.length, data.rekber.bahasa],
			[data.garansi.teks.length, data.garansi.bahasa]
		].some(([panjang, b]) => panjang && b === 'id')
	);
</script>

<Pratinjau
	judul={t.caraBeli}
	keterangan={bahasa === 'en'
		? 'Steps for buying an account directly or through a middleman, warranty terms, and the risks to know before you pay.'
		: 'Langkah membeli akun secara langsung atau lewat rekber, ketentuan garansi, dan risiko yang perlu diketahui sebelum membayar.'}
	jalur={resolve('/(publik)/[[bahasa=bahasa]]/cara-beli', ke)}
/>

{#snippet langkah({ isi, bahasa }: PageProps['data']['langsung'], kosong: string)}
	{#if isi.length}
		<ol lang={bahasa}>
			{#each isi as l, i (i)}<li>{l}</li>{/each}
		</ol>
	{:else}
		<p class="redup">
			{kosong}
		</p>
	{/if}
{/snippet}

{#if bahasa === 'en'}
	<div class="dokumen">
		<h1>{t.caraBeli}</h1>
		<p>
			Choose an account in the <a href={resolve('/(publik)/[[bahasa=bahasa]]/katalog', ke)}>
				catalog
			</a>, look at all its photos, then press "{t.akun.tanya}". WhatsApp opens with the account
			code and name filled in. No payment is made on this site.
		</p>
		{#if belumInggris}
			<p class="redup">Some parts written by the seller are only available in Indonesian.</p>
		{/if}

		<h2>Direct payment</h2>
		<p>You pay the seller and receive the account from them directly, with nobody in between.</p>
		{@render langkah(
			data.langsung,
			'The seller has not added the steps for direct payment yet. Ask on WhatsApp before you pay.'
		)}

		<h2>Through a middleman (rekber)</h2>
		<p>
			A middleman, called "rekber" in Indonesia, is a third party that holds the money until you
			have received the account. You and the seller agree on who it is; AkunVault does not act as
			the middleman.
		</p>
		{@render langkah(
			data.rekber,
			'The seller has not added the steps for paying through a middleman yet. Ask on WhatsApp before you pay.'
		)}

		<h2>Warranty</h2>
		{#if data.garansi.teks}
			<p class="isi" lang={data.garansi.bahasa}>{data.garansi.teks}</p>
		{:else}
			<p class="redup">
				The seller has not added warranty terms yet. Agree on them through WhatsApp before you pay.
			</p>
		{/if}

		<h2 id="risiko">Risks you should know about</h2>
		<ul>
			<li>
				Game publishers may forbid buying and selling accounts in their terms of service. An account
				can be banned or taken back at any time, including after you have paid. Read the terms of
				the game you choose first.
			</li>
			<li>
				Someone who holds the original account details can ask the game's support team to give the
				account back. Ask which details will be handed over, then change the password and recovery
				details right away.
			</li>
			<li>AkunVault is not part of any game publisher and cannot reverse their decisions.</li>
			<li>
				The seller does not need the password or OTP codes of your personal accounts. Do not give
				them to anyone.
			</li>
		</ul>
		<p>If you cannot accept these risks, it is better not to buy.</p>
		<p>
			<a class="tombol" href={resolve('/(publik)/[[bahasa=bahasa]]/katalog', ke)}>
				View the catalog
			</a>
		</p>
	</div>
{:else}
	<div class="dokumen">
		<h1>Cara beli</h1>
		<p>
			Pilih akun di <a href={resolve('/(publik)/[[bahasa=bahasa]]/katalog', ke)}>katalog</a>, lihat
			semua fotonya, lalu tekan "Tanya akun ini". WhatsApp terbuka dengan kode dan nama akun yang
			sudah terisi. Pembayaran tidak dilakukan di situs ini.
		</p>

		<h2>Transaksi langsung</h2>
		<p>Anda membayar dan menerima akun langsung dari penjual, tanpa perantara.</p>
		{@render langkah(
			data.langsung,
			'Langkah transaksi langsung belum diisi oleh penjual. Tanyakan lewat WhatsApp sebelum membayar.'
		)}

		<h2>Lewat rekber</h2>
		<p>
			Rekber (rekening bersama) adalah pihak ketiga yang menahan uang sampai akun Anda terima.
			Penyedia rekber disepakati bersama penjual; AkunVault tidak menyediakan jasa rekber.
		</p>
		{@render langkah(
			data.rekber,
			'Langkah lewat rekber belum diisi oleh penjual. Tanyakan lewat WhatsApp sebelum membayar.'
		)}

		<h2>Garansi</h2>
		{#if data.garansi.teks}
			<p class="isi">{data.garansi.teks}</p>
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
			<li>
				AkunVault bukan bagian dari penerbit game dan tidak bisa membatalkan keputusan mereka.
			</li>
			<li>
				Penjual tidak memerlukan password atau kode OTP akun pribadi Anda. Jangan berikan kepada
				siapa pun.
			</li>
		</ul>
		<p>Bila risiko ini tidak bisa Anda terima, sebaiknya jangan membeli.</p>
		<p>
			<a class="tombol" href={resolve('/(publik)/[[bahasa=bahasa]]/katalog', ke)}>Lihat katalog</a>
		</p>
	</div>
{/if}

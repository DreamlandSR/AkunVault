<!-- Isinya harus selalu cocok dengan cara kerja aplikasi, dan sama di kedua bahasa. Bila berubah, ganti juga tanggalnya. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { pakaiBahasa } from '#lib/bahasa/pakai.ts';
	import Pratinjau from '#lib/komponen/Pratinjau.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const { bahasa, t, ke } = $derived(pakaiBahasa());
</script>

<Pratinjau
	judul={t.privasi}
	keterangan={bahasa === 'en'
		? 'What data is processed when you open AkunVault or contact the seller.'
		: 'Data apa yang diproses saat Anda membuka AkunVault atau menghubungi penjual.'}
	jalur={resolve('/(publik)/[[bahasa=bahasa]]/privasi', ke)}
/>

{#if bahasa === 'en'}
	<div class="dokumen">
		<h1>{t.privasi}</h1>
		<p class="redup">In effect since 26 December 2026</p>

		<h2>When you view the site</h2>
		<p>
			You do not need to sign up or enter any data. This site sets no cookies for buyers and uses no
			advertising or tracking services.
		</p>
		<p>
			Cloudflare, which provides the servers for this site, processes your IP address and other
			technical data from your device to show the pages and protect them from attacks. Error logs
			are kept temporarily so problems can be fixed.
		</p>
		<p>
			We count how many times each account page is opened and the ask button is pressed per day.
			Only the totals are stored, without IP addresses, cookies, or anything else that identifies
			you.
		</p>

		<h2>When you contact the seller</h2>
		<p>
			The ask button opens WhatsApp with a message already filled in. Nothing is sent until you
			press send. After that, the seller sees your number, profile name, and message, and WhatsApp
			processes them under its own policy. The conversation is not stored on this site.
		</p>
		<p>Do not send the password or OTP codes of your personal accounts.</p>

		<h2>Your rights</h2>
		<p>
			You can ask the seller to show, correct, or delete the data they hold about you
			{#if data.kontak}
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- alamat WhatsApp -->
				on <a href="https://wa.me/{data.kontak.nomor}" target="_blank" rel="noopener">WhatsApp</a>.
			{:else}on WhatsApp.{/if}
			Please also say so if your personal data is visible in a photo, so it can be covered or removed.
		</p>

		{#if data.tambahan.teks}
			<h2>Further information from the seller</h2>
			{#if data.tambahan.bahasa === 'id'}<p class="redup">{t.tulisanPenjual}</p>{/if}
			<p class="isi" lang={data.tambahan.bahasa}>{data.tambahan.teks}</p>
		{/if}
	</div>
{:else}
	<div class="dokumen">
		<h1>Kebijakan privasi</h1>
		<p class="redup">Berlaku sejak 26 Desember 2026</p>

		<h2>Saat Anda melihat situs</h2>
		<p>
			Anda tidak perlu mendaftar atau mengisi data apa pun. Situs ini tidak memasang cookie untuk
			pembeli dan tidak memakai layanan iklan atau pelacak.
		</p>
		<p>
			Cloudflare, penyedia server situs ini, memproses alamat IP dan data teknis lain dari perangkat
			Anda untuk menampilkan halaman dan melindunginya dari serangan. Catatan gangguan disimpan
			sementara untuk perbaikan.
		</p>
		<p>
			Kami menghitung berapa kali halaman tiap akun dibuka dan tombol tanya ditekan per hari. Yang
			disimpan hanya jumlahnya, tanpa alamat IP, cookie, atau pengenal lain tentang Anda.
		</p>

		<h2>Saat Anda menghubungi penjual</h2>
		<p>
			Tombol tanya membuka WhatsApp dengan pesan yang sudah terisi. Tidak ada yang terkirim sebelum
			Anda menekan kirim. Setelah itu, penjual melihat nomor, nama profil, dan isi pesan Anda, dan
			WhatsApp memprosesnya menurut kebijakannya sendiri. Percakapan itu tidak disimpan di situs
			ini.
		</p>
		<p>Jangan mengirim password atau kode OTP akun pribadi Anda.</p>

		<h2>Hak Anda</h2>
		<p>
			Anda bisa meminta penjual menunjukkan, memperbaiki, atau menghapus data Anda yang disimpannya
			{#if data.kontak}
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- alamat WhatsApp -->
				lewat
				<a href="https://wa.me/{data.kontak.nomor}" target="_blank" rel="noopener">WhatsApp</a>.
			{:else}lewat WhatsApp.{/if}
			Beri tahu juga bila data pribadi Anda terlihat di salah satu foto, supaya bisa ditutup atau dihapus.
		</p>

		{#if data.tambahan.teks}
			<h2>Keterangan tambahan dari penjual</h2>
			<p class="isi">{data.tambahan.teks}</p>
		{/if}
	</div>
{/if}

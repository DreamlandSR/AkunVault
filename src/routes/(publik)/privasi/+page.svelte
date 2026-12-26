<!-- Isinya harus selalu cocok dengan cara kerja aplikasi. Bila berubah, ganti juga tanggalnya. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import Pratinjau from '#lib/komponen/Pratinjau.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Pratinjau
	judul="Kebijakan privasi"
	keterangan="Data apa yang diproses saat Anda membuka AkunVault atau menghubungi penjual."
	jalur={resolve('/(publik)/privasi')}
/>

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
		WhatsApp memprosesnya menurut kebijakannya sendiri. Percakapan itu tidak disimpan di situs ini.
	</p>
	<p>Jangan mengirim password atau kode OTP akun pribadi Anda.</p>

	<h2>Hak Anda</h2>
	<p>
		Anda bisa meminta penjual menunjukkan, memperbaiki, atau menghapus data Anda yang disimpannya
		{#if data.kontak}
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- alamat WhatsApp -->
			lewat <a href="https://wa.me/{data.kontak.nomor}" target="_blank" rel="noopener">WhatsApp</a>.
		{:else}lewat WhatsApp.{/if}
		Beri tahu juga bila data pribadi Anda terlihat di salah satu foto, supaya bisa ditutup atau dihapus.
	</p>

	{#if data.tambahan}
		<h2>Keterangan tambahan dari penjual</h2>
		<p class="isi">{data.tambahan}</p>
	{/if}
</div>

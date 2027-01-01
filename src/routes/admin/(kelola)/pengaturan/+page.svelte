<script lang="ts">
	import { tick } from 'svelte';
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const galat = $derived(form && 'galat' in form ? form.galat : undefined);
	const isi = $derived(form && 'isi' in form && form.isi ? form.isi : data.isi);

	const TEKS = [
		{
			nama: 'caraLangsung',
			label: 'Cara beli: transaksi langsung',
			bantuan:
				'Langkah yang dilakukan pembeli. Satu langkah per baris; nomornya ditambahkan otomatis.'
		},
		{
			nama: 'caraRekber',
			label: 'Cara beli: lewat rekber',
			bantuan: 'Satu langkah per baris. Sebutkan penyedia rekber dan siapa yang membayar biayanya.'
		},
		{
			nama: 'garansi',
			label: 'Ketentuan garansi',
			bantuan: 'Apa yang ditanggung, berapa lama, dan apa yang membatalkannya.'
		},
		{
			nama: 'privasi',
			label: 'Kebijakan privasi: tambahan',
			bantuan:
				'Boleh kosong. Penjelasan utamanya sudah ada di halaman Kebijakan privasi; isian ini tampil di bawahnya.'
		}
	] as const;
	const TEKS_EN = [
		{ nama: 'caraLangsungEn', label: 'Cara beli: transaksi langsung (Inggris)' },
		{ nama: 'caraRekberEn', label: 'Cara beli: lewat rekber (Inggris)' },
		{ nama: 'garansiEn', label: 'Ketentuan garansi (Inggris)' },
		{ nama: 'privasiEn', label: 'Kebijakan privasi: tambahan (Inggris)' }
	] as const;
</script>

<svelte:head><title>Pengaturan | Admin AkunVault</title></svelte:head>

<h1 class="judul-admin">Pengaturan</h1>
<p class="redup">Isi di halaman ini ditujukan untuk pembeli.</p>

{#snippet tulisan(
	nama: (typeof TEKS | typeof TEKS_EN)[number]['nama'],
	label: string,
	lang: 'id' | 'en',
	bantuan = ''
)}
	<div class={['isian', galat?.[nama] && 'isian--error']}>
		<label for={nama}>{label}</label>
		<textarea
			id={nama}
			name={nama}
			rows="6"
			maxlength={data.maksTeks}
			{lang}
			aria-invalid={galat?.[nama] ? 'true' : undefined}
			aria-describedby={galat?.[nama] || bantuan ? `ket-${nama}` : undefined}
			value={isi[nama]}></textarea>
		{#if galat?.[nama] || bantuan}
			<p id="ket-{nama}" class={galat?.[nama] ? 'pesan-error' : 'bantuan'}>
				{galat?.[nama] ?? bantuan}
			</p>
		{/if}
	</div>
{/snippet}

<form
	class="formulir"
	method="POST"
	novalidate
	{@attach enhance(({ formElement }) => async ({ update }) => {
		await update({ reset: false });
		await tick();
		formElement.querySelector<HTMLElement>('[aria-invalid=true]')?.focus();
	})}
>
	<div class={['isian', galat?.nomorWa && 'isian--error']}>
		<label for="nomorWa">Nomor WhatsApp</label>
		<input
			id="nomorWa"
			name="nomorWa"
			type="tel"
			autocomplete="tel"
			required
			aria-invalid={galat?.nomorWa ? 'true' : undefined}
			aria-describedby="ket-nomorWa"
			value={isi.nomorWa}
		/>
		<p id="ket-nomorWa" class={galat?.nomorWa ? 'pesan-error' : 'bantuan'}>
			{galat?.nomorWa ?? 'Awalan 08 otomatis disimpan sebagai 628.'}
		</p>
	</div>

	<fieldset>
		<legend>Jam balas (WIB)</legend>
		<div class="jam">
			{#each [['jamBuka', 'Mulai'], ['jamTutup', 'Sampai']] as const as [nama, label] (nama)}
				<div class={['isian', galat?.[nama] && 'isian--error']}>
					<label for={nama}>{label}</label>
					<input
						id={nama}
						name={nama}
						type="time"
						required
						aria-invalid={galat?.[nama] ? 'true' : undefined}
						aria-describedby={galat?.[nama] ? `ket-${nama}` : undefined}
						value={isi[nama]}
					/>
					{#if galat?.[nama]}<p id="ket-{nama}" class="pesan-error">{galat[nama]}</p>{/if}
				</div>
			{/each}
		</div>
	</fieldset>

	{#each TEKS as t (t.nama)}{@render tulisan(t.nama, t.label, 'id', t.bantuan)}{/each}

	<section aria-labelledby="judul-inggris">
		<h2 id="judul-inggris">Versi bahasa Inggris</h2>
		<p class="bantuan">
			Boleh kosong: pembeli lalu melihat teks Indonesianya. Bila teks Indonesia di atas diubah, ubah
			juga di sini.
		</p>
		{#each TEKS_EN as t (t.nama)}{@render tulisan(t.nama, t.label, 'en')}{/each}
	</section>

	<div class="baris-tombol">
		<button class="tombol">Simpan pengaturan</button>
		<div aria-live="polite">
			{#if form && 'sukses' in form}<p class="pesan-sukses">Tersimpan.</p>
			{:else if galat}<p class="pesan-error">Belum tersimpan. Periksa isian yang ditandai.</p>{/if}
		</div>
	</div>
</form>

<style>
	.formulir {
		margin-top: var(--s-5);
		gap: var(--s-5);
	}
	section {
		display: grid;
		gap: var(--s-5);
		padding-top: var(--s-5);
		border-top: 1px solid var(--warna-garis);
	}
	fieldset {
		border: 0;
	}
	legend {
		padding: 0;
		margin-bottom: var(--s-2);
		font-weight: 700;
	}
	.jam {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--s-4);
	}
</style>

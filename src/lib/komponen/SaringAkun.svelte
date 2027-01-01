<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { pakaiBahasa } from '#lib/bahasa/pakai.ts';
	import { bacaHarga, bacaSaringan, tulisSaringan, type Saringan } from '#lib/katalog/saring.ts';
	import { DAFTAR_STATUS } from '#lib/katalog/tipe.ts';
	import { ribuan } from '#lib/rupiah.ts';

	type Props = {
		saringan: Saringan;
		game: { slug: string; nama: string }[];
		rank: string[];
		jumlahAktif: number;
	};
	let { saringan, game, rank, jumlahAktif }: Props = $props();
	const { bahasa, t, ke } = $derived(pakaiBahasa());
	let terbuka = $state(false);
	let formulir: HTMLFormElement;

	const HARGA = $derived([
		{ nama: 'min' as const, label: t.saring.hargaDari, contoh: t.saring.dari },
		{ nama: 'maks' as const, label: t.saring.hargaSampai, contoh: t.saring.sampai }
	]);
	// Isian yang tidak terbaca tetap ditampilkan beserta sebabnya, tidak hilang diam-diam.
	const mentah = (nama: 'min' | 'maks') => {
		const nilai = saringan[nama];
		return nilai === null ? (page.url.searchParams.get(nama) ?? '').trim() : ribuan(nilai, bahasa);
	};
	const salah = (nama: 'min' | 'maks') => {
		const isi = mentah(nama);
		return isi !== '' && bacaHarga(isi) === null;
	};
	const hargaSalah = $derived(salah('min') || salah('maks'));

	/** Langsung diterapkan, dan jejaknya masuk riwayat supaya tombol kembali berfungsi. */
	async function terapkan(e: Event) {
		const isi = new FormData(formulir);
		if ((e.target as HTMLSelectElement).name === 'game') isi.delete('rank');
		const params = new URLSearchParams([...isi].map(([k, v]) => [k, (v as string).trim()]));
		const salah = HARGA.map(({ nama }) => [nama, params.get(nama) ?? '']).filter(
			([, teks]) => teks && bacaHarga(teks) === null
		);
		const query = [
			tulisSaringan(bacaSaringan(params)).slice(1),
			new URLSearchParams(salah).toString()
		];
		await goto(
			resolve(`/(publik)/[[bahasa=bahasa]]/katalog?${query.filter(Boolean).join('&')}`, ke),
			{ reset: false }
		);
	}
</script>

<button
	class="buka"
	type="button"
	aria-expanded={terbuka}
	aria-controls="saringan"
	onclick={() => (terbuka = !terbuka)}
>
	{t.saring.judul}{jumlahAktif ? t.saring.aktif(jumlahAktif) : ''}
	<span aria-hidden="true">{terbuka ? t.saring.tutup : t.saring.buka}</span>
</button>
<form
	id="saringan"
	class={{ terbuka }}
	aria-label={t.saring.judul}
	action={resolve('/(publik)/[[bahasa=bahasa]]/katalog', ke)}
	bind:this={formulir}
	onchange={terapkan}
>
	{#if saringan.q}<input type="hidden" name="q" value={saringan.q} />{/if}
	<div class="isian">
		<label for="s-game">{t.saring.game}</label>
		<select id="s-game" name="game" value={saringan.game}>
			<option value="">{t.saring.semuaGame}</option>
			{#each game as g (g.slug)}<option value={g.slug}>{g.nama}</option>{/each}
			{#if saringan.game && !game.some((g) => g.slug === saringan.game)}
				<option value={saringan.game}>{saringan.game}</option>
			{/if}
		</select>
	</div>
	<fieldset class="isian">
		<legend>{t.saring.harga}</legend>
		<div class="rentang">
			{#each HARGA as h (h.nama)}
				<input
					type="text"
					inputmode="numeric"
					name={h.nama}
					aria-label={h.label}
					placeholder={h.contoh}
					autocomplete="off"
					maxlength="20"
					value={mentah(h.nama)}
					aria-invalid={salah(h.nama) ? 'true' : undefined}
					aria-describedby={hargaSalah ? 'galat-harga' : undefined}
				/>
			{/each}
		</div>
		{#if hargaSalah}
			<p class="pesan-error" id="galat-harga">{t.saring.hargaSalah}</p>
		{/if}
	</fieldset>
	<div class="isian">
		<label for="s-rank">{t.saring.rank}</label>
		<select id="s-rank" name="rank" value={saringan.rank} disabled={!rank.length}>
			<option value="">
				{rank.length
					? t.saring.semuaRank
					: saringan.game
						? t.saring.tanpaRank
						: t.saring.pilihGameDulu}
			</option>
			{#each rank as r (r)}<option value={r}>{r}</option>{/each}
		</select>
	</div>
	<div class="isian">
		<label for="s-status">{t.saring.status}</label>
		<select id="s-status" name="status" value={saringan.status}>
			<option value="">{t.saring.belumTerjual}</option>
			{#each DAFTAR_STATUS as s (s)}<option value={s}>{t.status[s]}</option>{/each}
			<option value="semua">{t.saring.semuaStatus}</option>
		</select>
	</div>
	<div class="isian">
		<label for="s-urut">{t.saring.urutkan}</label>
		<select id="s-urut" name="urut" value={saringan.urut}>
			<option value="terbaru">{t.saring.terbaru}</option>
			<option value="termurah">{t.saring.termurah}</option>
			<option value="termahal">{t.saring.termahal}</option>
		</select>
	</div>
	<noscript><button class="tombol">{t.saring.terapkan}</button></noscript>
</form>

<style>
	.buka {
		display: none;
		width: 100%;
		min-height: 44px;
		align-items: center;
		justify-content: space-between;
		padding: 0;
		border: 0;
		background: none;
		color: var(--warna-aksen);
		font-weight: 700;
		cursor: pointer;
	}
	.buka span {
		color: var(--warna-teks-2);
		font-weight: 400;
	}
	form {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: var(--s-4);
		align-items: start;
		padding-bottom: var(--s-5);
	}
	fieldset {
		min-width: 0;
		border: 0;
	}
	legend {
		margin-bottom: var(--s-1);
		padding: 0;
		font-weight: 600;
	}
	.rentang {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--s-2);
	}
	.rentang input {
		padding: 0 var(--s-2);
	}
	.rentang [aria-invalid='true'] {
		border: 2px solid var(--warna-error);
	}
	@media (max-width: 1000px) {
		form {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--s-3);
			padding-bottom: var(--s-4);
		}
	}
	@media (max-width: 760px) {
		fieldset {
			order: -1;
			grid-column: 1 / -1;
		}
	}
	/* Tanpa JavaScript, saringannya selalu terbuka. */
	@media (max-width: 760px) and (scripting: enabled) {
		.buka {
			display: flex;
		}
		form:not(.terbuka) {
			display: none;
		}
	}
</style>

<script lang="ts">
	import { tick } from 'svelte';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { MAKS_UNGGULAN } from '#lib/katalog/beranda.ts';
	import { bacaAngka, ribuan, rupiah } from '#lib/rupiah.ts';

	type Game = {
		id: string;
		nama: string;
		rank: { id: string; nama: string }[];
		atribut: { id: string; label: string; tipe: 'teks' | 'angka' }[];
		login: { id: string; nama: string }[];
	};
	type Nilai = {
		nama: string;
		harga: number;
		rankId: string | null;
		keunggulan: string[];
		itemLangka: string[];
		catatan: string;
		unggulan: boolean;
		atribut: Record<string, string>;
		login: string[];
	};
	type Props = {
		/** Satu game berarti gamenya sudah tetap (mengubah akun). */
		game: Game[];
		nilai?: Nilai;
		galat?: Record<string, string>;
		pesan?: string;
		aksi: string;
		tombol: string;
	};
	let { game, nilai, galat, pesan, aksi, tombol }: Props = $props();

	let gameId = $state('');
	const dipilih = $derived(nilai ? game[0] : game.find((g) => g.id === gameId));
	// svelte-ignore state_referenced_locally
	let harga = $state(nilai ? ribuan(nilai.harga) : '');
	const terbaca = $derived(bacaAngka(harga));
	let mengirim = $state(false);

	const tanda = (kolom: string) => ({
		'aria-invalid': galat?.[kolom] ? ('true' as const) : undefined,
		'aria-describedby': `ket-${kolom}`
	});
</script>

{#snippet keterangan(kolom: string, bantuan = '')}
	{#if galat?.[kolom]}
		<p class="pesan-error" id="ket-{kolom}">{galat[kolom]}</p>
	{:else}
		<p class="bantuan" id="ket-{kolom}">{bantuan}</p>
	{/if}
{/snippet}

<form
	class="formulir"
	method="POST"
	action={aksi}
	novalidate
	{@attach enhance(({ formElement, cancel }) => {
		if (mengirim) return cancel();
		mengirim = true;
		return async ({ result, update }) => {
			await update({ reset: false });
			mengirim = false;
			if (result.type === 'failure') {
				await tick();
				formElement.querySelector<HTMLElement>('[aria-invalid=true]')?.focus();
			}
		};
	})}
>
	<p class="peringatan">
		<strong>Jangan menulis password, email, atau kode OTP akun.</strong> Isi formulir ini dibaca pembeli.
	</p>

	{#if !nilai}
		<div class={['isian', galat?.gameId && 'isian--error']}>
			<label for="gameId">Game</label>
			<select id="gameId" name="gameId" required bind:value={gameId} {...tanda('gameId')}>
				<option value="" disabled>Pilih game</option>
				{#each game as g (g.id)}<option value={g.id}>{g.nama}</option>{/each}
			</select>
			{@render keterangan('gameId', 'Tidak bisa diganti setelah akun dibuat.')}
		</div>
	{/if}

	{#if dipilih}
		<div class={['isian', galat?.nama && 'isian--error']}>
			<label for="nama">Nama akun</label>
			<input
				id="nama"
				name="nama"
				type="text"
				maxlength="80"
				autocomplete="off"
				required
				value={nilai?.nama ?? ''}
				{...tanda('nama')}
			/>
			{@render keterangan('nama', 'Judul yang dilihat pembeli.')}
		</div>
		<div class={['isian', galat?.harga && 'isian--error']}>
			<label for="harga">Harga</label>
			<input
				id="harga"
				name="harga"
				type="text"
				inputmode="numeric"
				autocomplete="off"
				required
				bind:value={harga}
				{...tanda('harga')}
			/>
			{@render keterangan('harga', 'Angka saja, misalnya 1500000.')}
			{#if terbaca}<p class="terbaca">Terbaca <strong>{rupiah(terbaca)}</strong></p>{/if}
		</div>

		{#key dipilih.id}
			{#if dipilih.rank.length}
				<div class={['isian', galat?.rankId && 'isian--error']}>
					<label for="rankId">Rank</label>
					<select id="rankId" name="rankId" value={nilai?.rankId ?? ''} {...tanda('rankId')}>
						<option value="">Tidak dicantumkan</option>
						{#each dipilih.rank as r (r.id)}<option value={r.id}>{r.nama}</option>{/each}
					</select>
					{@render keterangan('rankId')}
				</div>
			{/if}
			{#if dipilih.atribut.length}
				<div class="kisi">
					{#each dipilih.atribut.map( (x) => ({ ...x, kolom: `atribut-${x.id}` }) ) as { kolom, ...a } (a.id)}
						<div class={['isian', galat?.[kolom] && 'isian--error']}>
							<label for={kolom}>{a.label}</label>
							<input
								id={kolom}
								name={kolom}
								type="text"
								inputmode={a.tipe === 'angka' ? 'numeric' : undefined}
								maxlength="60"
								autocomplete="off"
								value={nilai?.atribut[a.id] ?? ''}
								{...tanda(kolom)}
							/>
							{@render keterangan(kolom, a.tipe === 'angka' ? 'Angka saja.' : '')}
						</div>
					{/each}
				</div>
			{/if}
			{#if dipilih.login.length}
				<fieldset class="pilihan" aria-describedby="ket-login">
					<legend>Jenis login</legend>
					{#each dipilih.login as l (l.id)}
						<label>
							<input
								type="checkbox"
								name="login"
								value={l.id}
								checked={nilai?.login.includes(l.id)}
							/>
							{l.nama}
						</label>
					{/each}
				</fieldset>
				{#if galat?.login}{@render keterangan('login')}{/if}
			{:else}
				<p class="bantuan">
					Jenis login belum bisa dipilih karena {dipilih.nama} belum punya daftarnya.
					<a href={resolve('/admin/(kelola)/game/[id]', { id: dipilih.id })}>Isi jenis login</a>
				</p>
			{/if}
		{/key}

		<fieldset class="keunggulan" aria-describedby="ket-keunggulan">
			<legend>Keunggulan utama</legend>
			{#each [0, 1, 2] as i (i)}
				<input
					name="keunggulan"
					type="text"
					maxlength="40"
					autocomplete="off"
					aria-label="Keunggulan {i + 1}"
					aria-invalid={galat?.keunggulan ? 'true' : undefined}
					value={nilai?.keunggulan[i] ?? ''}
				/>
			{/each}
			{@render keterangan('keunggulan', 'Paling banyak tiga. Tampil di dekat harga.')}
		</fieldset>
		<div class={['isian', galat?.itemLangka && 'isian--error']}>
			<label for="itemLangka">Deskripsi</label>
			<textarea
				id="itemLangka"
				name="itemLangka"
				rows="5"
				value={nilai?.itemLangka.join('\n') ?? ''}
				{...tanda('itemLangka')}></textarea>
			{@render keterangan(
				'itemLangka',
				'Satu item per baris. Baris yang berakhir titik dua, misalnya "Kendaraan:", menjadi judul bagi baris di bawahnya. Pembeli bisa mencarinya.'
			)}
		</div>
		<div class={['isian', galat?.catatan && 'isian--error']}>
			<label for="catatan">Catatan</label>
			<textarea
				id="catatan"
				name="catatan"
				rows="4"
				maxlength="2000"
				value={nilai?.catatan ?? ''}
				{...tanda('catatan')}></textarea>
			{@render keterangan(
				'catatan',
				'Boleh kosong. Tampil di halaman akun, jadi jangan tulis catatan pribadi di sini.'
			)}
		</div>
		<label class="centang">
			<input type="checkbox" name="unggulan" value="ya" checked={nilai?.unggulan} />
			Tampilkan sebagai akun unggulan di beranda
		</label>
		<p class="bantuan">
			Beranda memuat paling banyak {MAKS_UNGGULAN} akun unggulan yang belum terjual.
		</p>
	{/if}

	<div class="baris-tombol">
		<button class="tombol" disabled={!dipilih} aria-disabled={mengirim}>
			{mengirim ? 'Menyimpan…' : tombol}
		</button>
		<div aria-live="polite">
			{#if galat}<p class="pesan-error">Belum tersimpan. Periksa isian yang ditandai.</p>
			{:else if pesan}<p class="pesan-sukses">{pesan}</p>{/if}
		</div>
	</div>
</form>

<style>
	.peringatan {
		padding: var(--s-3) var(--s-4);
		border: 1px solid var(--warna-tepi);
		border-radius: var(--radius);
		background: var(--warna-permukaan);
	}
	.kisi {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
		gap: var(--s-3) var(--s-4);
	}
	.keunggulan {
		display: grid;
		gap: var(--s-2);
		border: 0;
	}
	.keunggulan legend {
		padding: 0;
		margin-bottom: var(--s-1);
		font-weight: 600;
	}
	.bantuan:empty {
		display: none;
	}
</style>

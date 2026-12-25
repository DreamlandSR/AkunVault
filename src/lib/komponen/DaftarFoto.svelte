<script lang="ts">
	import { tick } from 'svelte';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';

	type Foto = {
		id: string;
		lebar: number;
		tinggi: number;
		diperiksaPada: Date | null;
		sampul: boolean;
		kunciPublik: string | null;
	};
	let { akunId, foto }: { akunId: string; foto: Foto[] } = $props();

	/** Urutan di layar mendahului server, lalu mengikuti server lagi setelah tersimpan. */
	let urutan = $state<string[] | null>(null);
	const daftar = $derived.by(() => {
		if (!urutan) return foto;
		const tempat = new Map(urutan.map((id, i) => [id, i]));
		return foto.toSorted((a, b) => (tempat.get(a.id) ?? 999) - (tempat.get(b.id) ?? 999));
	});
	const sampul = $derived(daftar.find((f) => f.sampul)?.id ?? daftar[0]?.id);

	/** Foto yang sudah diperiksa tampil seperti yang dilihat pembeli, bukan aslinya. */
	const alamat = (f: Foto) =>
		f.kunciPublik
			? resolve('/foto/[kunci]/[ukuran]', { kunci: f.kunciPublik, ukuran: '480' })
			: resolve('/admin/api/akun/[id]/foto/[fotoId]', { id: akunId, fotoId: f.id });

	let formulir: HTMLFormElement;
	let kotak: HTMLElement;
	let kabar = $state('');
	let gagal = $state(false);
	let menyimpan = false;
	let dialog: HTMLDialogElement;
	let akanDihapus = $state({ id: '', nomor: 0 });

	async function simpan() {
		if (menyimpan) return;
		await tick();
		formulir.requestSubmit();
	}
	function pindah(id: string, ke: number) {
		const ids = daftar.map((f) => f.id).filter((x) => x !== id);
		ids.splice(ke, 0, id);
		urutan = ids;
		kabar = `Foto dipindah ke urutan ${ke + 1}.`;
	}
	async function tombolPindah(id: string, ke: number, arah: 'naik' | 'turun') {
		pindah(id, ke);
		void simpan();
		await tick();
		const li = kotak.querySelector(`[data-foto="${id}"]`);
		const tombol = li?.querySelector<HTMLButtonElement>(`.${arah}`);
		(tombol?.disabled
			? li?.querySelector<HTMLButtonElement>('.urut button:enabled')
			: tombol
		)?.focus();
	}

	// ---------- Seret ----------
	let seret = $state<{ id: string; pointer: number } | null>(null);
	let sebelumSeret: string[] | null = null;
	function mulai(e: PointerEvent & { currentTarget: HTMLElement }, id: string) {
		if (!e.isPrimary || e.button !== 0) return;
		// Dipasang di daftar, karena pegangannya ikut berpindah tempat saat urutannya berubah.
		kotak.setPointerCapture(e.pointerId);
		sebelumSeret = urutan;
		seret = { id, pointer: e.pointerId };
	}
	function geser(e: PointerEvent) {
		if (seret?.pointer !== e.pointerId) return;
		const tujuan = document
			.elementFromPoint(e.clientX, e.clientY)
			?.closest<HTMLElement>('[data-foto]');
		const ke = daftar.findIndex((f) => f.id === tujuan?.dataset.foto);
		if (ke >= 0 && daftar[ke].id !== seret.id) pindah(seret.id, ke);
	}
	function lepas(e: PointerEvent) {
		if (seret?.pointer !== e.pointerId) return;
		seret = null;
		if (urutan && urutan !== sebelumSeret) void simpan();
	}
	function batal(e: PointerEvent) {
		if (seret?.pointer !== e.pointerId) return;
		seret = null;
		urutan = sebelumSeret;
	}
</script>

<p class="sr" aria-live="polite">{kabar}</p>
{#if gagal}
	<p class="pesan-error" role="alert">
		Urutan belum tersimpan dan dikembalikan seperti semula. Periksa internet, lalu coba lagi.
	</p>
{/if}
<form
	hidden
	method="POST"
	action="?/urutkanFoto"
	bind:this={formulir}
	{@attach enhance(() => {
		menyimpan = true;
		gagal = false;
		const dikirim = urutan;
		return async ({ result, update }) => {
			// Kembalikan ke urutan yang tersimpan, tanpa mengganti halaman dengan halaman galat.
			if (result.type === 'error') {
				menyimpan = false;
				urutan = null;
				gagal = true;
				return;
			}
			await update({ reset: false });
			menyimpan = false;
			// Urutan bisa berubah lagi selama menyimpan; yang terakhir yang harus tersimpan.
			if (result.type === 'success' && urutan !== dikirim && !seret) void simpan();
			else if (!seret) urutan = null;
		};
	})}
>
	{#each daftar as f (f.id)}<input type="hidden" name="foto" value={f.id} />{/each}
</form>

<!-- Menyeret hanya jalan pintas; tombol Naik dan Turun melakukan hal yang sama. -->
<ol
	class="daftar-foto"
	role="list"
	bind:this={kotak}
	onpointermove={geser}
	onpointerup={lepas}
	onpointercancel={batal}
>
	{#each daftar as f, i (f.id)}
		<li data-foto={f.id} class={[seret?.id === f.id && 'terseret']}>
			<a
				href={resolve('/admin/(kelola)/akun/[id]/foto/[fotoId]', { id: akunId, fotoId: f.id })}
				draggable="false"
			>
				<img
					src={alamat(f)}
					alt="Foto {i + 1}"
					width={f.lebar}
					height={f.tinggi}
					loading="lazy"
					decoding="async"
					draggable="false"
				/>
				{f.diperiksaPada ? 'Ubah penutup' : 'Periksa foto'}<span class="sr">&nbsp;{i + 1}</span>
			</a>
			<p class={f.diperiksaPada ? 'bantuan' : 'belum'}>
				{f.diperiksaPada ? 'Sudah diperiksa' : 'Belum diperiksa'}
			</p>
			<div class="urut">
				<button
					type="button"
					class="tautan naik"
					disabled={i === 0}
					onclick={() => tombolPindah(f.id, i - 1, 'naik')}
				>
					Naik<span class="sr">kan foto {i + 1}</span>
				</button>
				<button
					type="button"
					class="tautan turun"
					disabled={i === daftar.length - 1}
					onclick={() => tombolPindah(f.id, i + 1, 'turun')}
				>
					Turun<span class="sr">kan foto {i + 1}</span>
				</button>
				{#if daftar.length > 1}
					<span class="pegangan" aria-hidden="true" onpointerdown={(e) => mulai(e, f.id)}>
						<svg viewBox="0 0 16 16" width="16" height="16"><path d="M2 5h12M2 11h12" /></svg>
					</span>
				{/if}
			</div>
			{#if f.id === sampul}
				<p class="sampul">Foto sampul</p>
			{:else}
				<form method="POST" action="?/sampul" {@attach enhance()}>
					<button class="tautan" name="foto" value={f.id}>
						Jadikan sampul<span class="sr">, foto {i + 1}</span>
					</button>
				</form>
			{/if}
			<button
				type="button"
				class="tautan tautan--bahaya"
				onclick={() => {
					akanDihapus = { id: f.id, nomor: i + 1 };
					dialog.showModal();
				}}
			>
				Hapus<span class="sr"> foto {i + 1}</span>
			</button>
		</li>
	{/each}
</ol>

<dialog class="dialog" bind:this={dialog} aria-labelledby="judul-dialog-foto">
	<h2 id="judul-dialog-foto">Hapus foto {akanDihapus.nomor}?</h2>
	<p>Foto dihapus permanen dan tidak bisa dikembalikan.</p>
	<form
		class="baris-tombol"
		method="POST"
		action="?/hapusFoto"
		{@attach enhance(() => {
			dialog.close();
		})}
	>
		<input type="hidden" name="foto" value={akanDihapus.id} />
		<button type="button" class="tombol tombol--kedua" onclick={() => dialog.close()}>Batal</button>
		<button class="tombol tombol--bahaya">Hapus foto</button>
	</form>
</dialog>

<style>
	.daftar-foto {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
		gap: var(--s-5) var(--s-4);
		margin-top: var(--s-4);
		padding: 0;
		list-style: none;
	}
	li {
		display: grid;
		align-content: start;
		justify-items: start;
		gap: var(--s-1);
		min-width: 0;
	}
	.terseret {
		outline: 3px solid var(--warna-aksen);
		outline-offset: 4px;
	}
	a {
		width: 100%;
		font-weight: 700;
	}
	img {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 16 / 9;
		margin-bottom: var(--s-2);
		object-fit: contain;
		border: 1px solid var(--warna-garis);
		background: var(--warna-permukaan);
	}
	.belum {
		color: var(--warna-dipesan);
		font-size: var(--ukuran-1);
		font-weight: 700;
	}
	.sampul {
		display: flex;
		align-items: center;
		min-height: 44px;
		font-weight: 700;
	}
	.urut {
		display: flex;
		align-items: center;
		width: 100%;
	}
	.pegangan {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		margin-left: auto;
		cursor: grab;
		touch-action: none;
	}
	.pegangan path {
		stroke: var(--warna-teks-2);
		stroke-width: 2;
	}
</style>

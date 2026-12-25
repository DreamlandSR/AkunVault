<script lang="ts">
	import { onMount } from 'svelte';
	import { beforeNavigate, goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { type AreaBlur, MAKS_AREA, tutup } from '#lib/foto/tutup.ts';
	import { buatPekerja, buatVersiPublik, kirimPublik } from '#lib/foto/unggah.ts';

	type Props = {
		akunId: string;
		foto: {
			id: string;
			lebar: number;
			tinggi: number;
			areaBlur: AreaBlur[];
			teksAlt: string;
			diperiksaPada: Date | null;
		};
		nomor: number;
		berikutnya: string | null;
	};
	let { akunId, foto, nomor, berikutnya }: Props = $props();

	// svelte-ignore state_referenced_locally
	let area = $state(foto.areaBlur.map((a) => ({ ...a })));
	// svelte-ignore state_referenced_locally
	let teksAlt = $state(foto.teksAlt);
	let dipilih = $state(-1);
	let jenis = $state<AreaBlur['jenis']>('solid');
	let berubah = $state(false);
	let tahap = $state<'' | 'mengolah' | 'mengirim'>('');
	let galat = $state('');
	let galatMuat = $state('');

	let kanvas: HTMLCanvasElement;
	let lapisan: SVGSVGElement;
	let berkas: Blob | undefined;
	let gambar = $state.raw<ImageBitmap>();
	/** Piksel foto per piksel layar, supaya pegangan tampil sama besar di semua layar. */
	let skala = $state(1);

	const alamat = () =>
		resolve('/admin/api/akun/[id]/foto/[fotoId]', { id: akunId, fotoId: foto.id });

	async function muat() {
		galatMuat = '';
		try {
			const r = await fetch(alamat());
			if (!r.ok) throw new Error();
			berkas = await r.blob();
			gambar = await createImageBitmap(berkas);
		} catch {
			galatMuat = 'Foto gagal dimuat. Periksa internet, lalu coba lagi.';
		}
	}
	onMount(() => {
		void muat();
		const pantau = new ResizeObserver(() => {
			const lebar = kanvas.getBoundingClientRect().width;
			if (lebar) skala = foto.lebar / lebar;
		});
		pantau.observe(kanvas);
		return () => {
			pantau.disconnect();
			gambar?.close();
		};
	});

	// Fungsi penutupnya sama dengan yang membuat versi untuk pembeli.
	$effect(() => {
		const c = kanvas.getContext('2d', { alpha: false });
		if (!c || !gambar) return;
		c.drawImage(gambar, 0, 0);
		tutup(c, area, foto.lebar, foto.tinggi);
	});

	// ---------- Menandai dengan jari atau mouse ----------
	type Titik = { x: number; y: number };
	type Gerak = {
		pointer: number;
		i: number;
		/** Sudut yang diam saat menarik; tanpa ini areanya digeser utuh. */
		jangkar?: Titik;
		mulai: Titik;
		semula?: AreaBlur;
	};
	let gerak: Gerak | null = null;
	const jepit = (n: number, maks = 1) => Math.min(maks, Math.max(0, n));

	function titik(e: PointerEvent): Titik {
		const k = lapisan.getBoundingClientRect();
		return {
			x: jepit((e.clientX - k.left) / k.width),
			y: jepit((e.clientY - k.top) / k.height)
		};
	}
	const dariDua = (a: Titik, b: Titik) => ({
		x: Math.min(a.x, b.x),
		y: Math.min(a.y, b.y),
		lebar: Math.abs(a.x - b.x),
		tinggi: Math.abs(a.y - b.y)
	});
	const sudut = (a: AreaBlur): Titik[] => [
		{ x: a.x, y: a.y },
		{ x: a.x + a.lebar, y: a.y },
		{ x: a.x + a.lebar, y: a.y + a.tinggi },
		{ x: a.x, y: a.y + a.tinggi }
	];
	/** Letak area dalam piksel foto, untuk garis bantunya. */
	const kotak = (a: AreaBlur) => ({
		x: a.x * foto.lebar,
		y: a.y * foto.tinggi,
		width: a.lebar * foto.lebar,
		height: a.tinggi * foto.tinggi
	});
	const didalam = (a: AreaBlur, p: Titik) =>
		p.x >= a.x && p.x <= a.x + a.lebar && p.y >= a.y && p.y <= a.y + a.tinggi;

	function tekan(e: PointerEvent) {
		if (!e.isPrimary || e.button !== 0 || !gambar || tahap) return;
		const p = titik(e);
		const k = lapisan.getBoundingClientRect();
		lapisan.setPointerCapture(e.pointerId);

		const aktif = area[dipilih] as AreaBlur | undefined;
		if (aktif) {
			// Di dalam area jangkauan pegangan lebih kecil, supaya area kecil tetap bisa digeser.
			const jangkauan = didalam(aktif, p) ? 10 : 24;
			const s = sudut(aktif);
			const kena = s.findIndex(
				(t) => Math.hypot((t.x - p.x) * k.width, (t.y - p.y) * k.height) <= jangkauan
			);
			if (kena >= 0) {
				gerak = {
					pointer: e.pointerId,
					i: dipilih,
					jangkar: s[(kena + 2) % 4],
					mulai: p,
					semula: { ...aktif }
				};
				return;
			}
		}
		const i = area.findLastIndex((a) => didalam(a, p));
		if (i >= 0) {
			dipilih = i;
			jenis = area[i].jenis;
			gerak = { pointer: e.pointerId, i, mulai: p, semula: { ...area[i] } };
			return;
		}
		dipilih = -1;
		if (area.length >= MAKS_AREA) return;
		area.push({ ...p, lebar: 0, tinggi: 0, jenis });
		gerak = { pointer: e.pointerId, i: area.length - 1, jangkar: p, mulai: p };
	}

	function geser(e: PointerEvent) {
		if (!gerak || e.pointerId !== gerak.pointer) return;
		const p = titik(e);
		const { i, jangkar, mulai, semula } = gerak;
		if (jangkar) Object.assign(area[i], dariDua(jangkar, p));
		else if (semula) {
			area[i].x = jepit(semula.x + p.x - mulai.x, 1 - semula.lebar);
			area[i].y = jepit(semula.y + p.y - mulai.y, 1 - semula.tinggi);
		}
	}

	function lepas(e: PointerEvent) {
		if (!gerak || e.pointerId !== gerak.pointer) return;
		const { i, semula } = gerak;
		gerak = null;
		const k = lapisan.getBoundingClientRect();
		const a = area[i];
		if (a.lebar * k.width < 5 || a.tinggi * k.height < 5) {
			// Hanya ketukan, atau ditarik sampai habis.
			if (semula) area[i] = semula;
			else area.splice(i, 1);
			return;
		}
		dipilih = i;
		if (JSON.stringify(semula) !== JSON.stringify(a)) berubah = true;
	}

	/** Terjadi bila browser mengambil alih, misalnya saat mencubit untuk memperbesar. */
	function batal(e: PointerEvent) {
		if (!gerak || e.pointerId !== gerak.pointer) return;
		if (gerak.semula) area[gerak.i] = gerak.semula;
		else area.splice(gerak.i, 1);
		gerak = null;
	}

	// ---------- Mengatur tanpa menyeret ----------
	function tambah() {
		area.push({ x: 0.35, y: 0.45, lebar: 0.3, tinggi: 0.1, jenis });
		dipilih = area.length - 1;
		berubah = true;
	}
	function hapus() {
		area.splice(dipilih, 1);
		dipilih = -1;
		berubah = true;
	}
	function pilihJenis(baru: AreaBlur['jenis']) {
		jenis = baru;
		if (dipilih < 0) return;
		area[dipilih].jenis = baru;
		berubah = true;
	}
	const SISI = [
		['x', 'Kiri'],
		['y', 'Atas'],
		['lebar', 'Lebar'],
		['tinggi', 'Tinggi']
	] as const;
	function atur(sisi: (typeof SISI)[number][0], e: Event & { currentTarget: HTMLInputElement }) {
		const n = e.currentTarget.valueAsNumber / 100;
		if (Number.isNaN(n)) return;
		const a = area[dipilih];
		if (sisi === 'x') a.x = jepit(n, 1 - a.lebar);
		else if (sisi === 'y') a.y = jepit(n, 1 - a.tinggi);
		else if (sisi === 'lebar') a.lebar = Math.max(0.005, jepit(n, 1 - a.x));
		else a.tinggi = Math.max(0.005, jepit(n, 1 - a.y));
		berubah = true;
	}
	const persen = (n: number) => Math.round(n * 1000) / 10;

	// ---------- Menyimpan ----------
	async function simpan() {
		if (tahap || !berkas) return;
		galat = '';
		tahap = 'mengolah';
		const pekerja = buatPekerja();
		try {
			const isi = $state.snapshot(area);
			const versi = await buatVersiPublik(pekerja, berkas, isi);
			tahap = 'mengirim';
			await kirimPublik(`${alamat()}/publik`, versi, isi, teksAlt);
		} catch (e) {
			galat = e instanceof Error ? e.message : 'Foto gagal disimpan. Coba lagi.';
			tahap = '';
			return;
		} finally {
			pekerja.terminate();
		}
		berubah = false;
		tahap = '';
		await goto(
			berikutnya
				? resolve('/admin/(kelola)/akun/[id]/foto/[fotoId]', { id: akunId, fotoId: berikutnya })
				: resolve('/admin/(kelola)/akun/[id]', { id: akunId }),
			{ invalidateAll: true }
		);
	}

	beforeNavigate(({ cancel, type }) => {
		if (!berubah && !tahap) return;
		if (type === 'leave' || !confirm('Perubahan di foto ini belum disimpan. Tinggalkan?')) cancel();
	});
</script>

<p class="petunjuk">
	Seret di atas foto untuk menutup ID, nickname, atau email.
	<span class="sentuh">Cubit dengan dua jari untuk memperbesar.</span>
</p>

<div
	class="bingkai"
	role="img"
	aria-label="Foto {nomor}, {area.length} area ditutup"
	aria-busy={!gambar && !galatMuat}
>
	<canvas bind:this={kanvas} width={foto.lebar} height={foto.tinggi}></canvas>
	<svg
		bind:this={lapisan}
		viewBox="0 0 {foto.lebar} {foto.tinggi}"
		role="presentation"
		onpointerdown={tekan}
		onpointermove={geser}
		onpointerup={lepas}
		onpointercancel={batal}
	>
		{#each area as a, i (i)}
			<rect class="tepi-luar" {...kotak(a)} />
			<rect class={['tepi', i === dipilih && 'aktif']} {...kotak(a)} />
			{#if i === dipilih}
				{#each sudut(a) as s, j (j)}
					<circle cx={s.x * foto.lebar} cy={s.y * foto.tinggi} r={7 * skala} />
				{/each}
			{/if}
		{/each}
	</svg>
</div>
{#if galatMuat}
	<p class="pesan-error" role="alert">{galatMuat}</p>
	<button type="button" class="tombol tombol--kedua" onclick={muat}>Muat ulang foto</button>
{/if}

<div class="alat" inert={!!tahap}>
	<fieldset class="pilihan">
		<legend>Penutup</legend>
		<label>
			<input
				type="radio"
				name="jenis"
				checked={jenis === 'solid'}
				onchange={() => pilihJenis('solid')}
			/>
			Warna solid
		</label>
		<label>
			<input
				type="radio"
				name="jenis"
				checked={jenis === 'mosaik'}
				onchange={() => pilihJenis('mosaik')}
			/>
			Mosaik
		</label>
	</fieldset>
	{#if jenis === 'mosaik'}
		<p class="peringatan" role="status">
			<strong>Jangan pakai mosaik untuk ID, nickname, atau email.</strong> Teks pendek kadang masih bisa
			ditebak.
		</p>
	{/if}

	<div class="baris-tombol">
		<button
			type="button"
			class="tombol tombol--kedua tombol--kecil"
			disabled={!gambar || area.length >= MAKS_AREA}
			onclick={tambah}
		>
			Tambah area
		</button>
		{#if dipilih >= 0}
			<button type="button" class="tautan tautan--bahaya" onclick={hapus}>
				Hapus area {dipilih + 1}
			</button>
		{/if}
	</div>

	{#if area.length}
		<div class="daftar-area" role="group" aria-label="Pilih area">
			{#each area as a, i (i)}
				<button
					type="button"
					aria-pressed={i === dipilih}
					onclick={() => {
						dipilih = i === dipilih ? -1 : i;
						jenis = a.jenis;
					}}
				>
					Area {i + 1}
				</button>
			{/each}
		</div>
	{/if}
	{#if dipilih >= 0 && area[dipilih]}
		<details>
			<summary>Atur posisi area {dipilih + 1} dengan angka</summary>
			<p class="bantuan">Dalam persen dari lebar dan tinggi foto.</p>
			<div class="posisi">
				{#each SISI as [sisi, label] (sisi)}
					<div class="isian">
						<label for="posisi-{sisi}">{label}</label>
						<input
							id="posisi-{sisi}"
							type="number"
							inputmode="decimal"
							min="0"
							max="100"
							step="0.5"
							value={persen(area[dipilih][sisi])}
							onchange={(e) => atur(sisi, e)}
						/>
					</div>
				{/each}
			</div>
		</details>
	{/if}

	<div class="isian">
		<label for="teks-alt">Keterangan foto</label>
		<input
			id="teks-alt"
			type="text"
			maxlength="160"
			autocomplete="off"
			aria-describedby="bantuan-alt"
			bind:value={teksAlt}
			oninput={() => (berubah = true)}
		/>
		<p class="bantuan" id="bantuan-alt">
			Boleh kosong. Dibacakan untuk pembeli tunanetra, misalnya "Daftar skin".
		</p>
	</div>
</div>

<div class="simpan">
	<p>Pastikan tidak ada ID, nickname, atau email yang masih terbaca.</p>
	<button type="button" class="tombol" disabled={!gambar} aria-disabled={!!tahap} onclick={simpan}>
		{#if tahap === 'mengolah'}Mengolah foto…
		{:else if tahap === 'mengirim'}Menyimpan…
		{:else if berikutnya}Sudah aman, lanjut
		{:else}Sudah aman, simpan{/if}
	</button>
	<div aria-live="polite">
		{#if galat}<p class="pesan-error">{galat}</p>
		{:else if foto.diperiksaPada && !berubah}
			<p class="bantuan">Foto ini sudah pernah diperiksa.</p>
		{/if}
	</div>
</div>

<style>
	.petunjuk {
		margin: var(--s-3) 0;
	}
	@media (pointer: fine) {
		.sentuh {
			display: none;
		}
	}
	.bingkai {
		position: relative;
		width: fit-content;
		max-width: 100%;
		border: 1px solid var(--warna-garis);
		background: var(--warna-permukaan);
	}
	canvas {
		display: block;
		max-width: 100%;
		max-height: 75vh;
	}
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		cursor: crosshair;
		/* Satu jari menandai; dua jari tetap memperbesar dan menggeser halaman. */
		touch-action: pinch-zoom;
		user-select: none;
		-webkit-user-select: none;
	}
	rect {
		fill: transparent;
		vector-effect: non-scaling-stroke;
	}
	.tepi-luar {
		stroke: #ffffff;
		stroke-width: 4px;
	}
	.tepi {
		stroke: var(--warna-teks);
		stroke-width: 2px;
		stroke-dasharray: 5 4;
	}
	.aktif {
		stroke: var(--warna-aksen);
		stroke-dasharray: none;
	}
	circle {
		fill: var(--warna-aksen);
		stroke: #ffffff;
		stroke-width: 2px;
		vector-effect: non-scaling-stroke;
	}
	.alat {
		display: grid;
		gap: var(--s-4);
		max-width: 560px;
		margin-top: var(--s-5);
	}
	.peringatan {
		padding: var(--s-3) var(--s-4);
		border: 2px solid var(--warna-dipesan);
		border-radius: var(--radius);
		background: var(--warna-permukaan);
	}
	.daftar-area {
		display: flex;
		flex-wrap: wrap;
		gap: var(--s-2);
	}
	.daftar-area button {
		min-height: 44px;
		padding: 0 var(--s-3);
		border: 1px solid var(--warna-tepi);
		border-radius: var(--radius);
		background: var(--warna-permukaan);
		color: var(--warna-teks);
		cursor: pointer;
	}
	.daftar-area [aria-pressed='true'] {
		border-color: var(--warna-teks);
		background: var(--warna-teks);
		color: #ffffff;
	}
	.posisi {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--s-3);
		margin-top: var(--s-3);
	}
	summary {
		padding: var(--s-3) 0;
		cursor: pointer;
	}
	.simpan {
		display: grid;
		justify-items: start;
		gap: var(--s-3);
		margin-top: var(--s-6);
		padding-top: var(--s-4);
		border-top: 1px solid var(--warna-garis);
	}
</style>

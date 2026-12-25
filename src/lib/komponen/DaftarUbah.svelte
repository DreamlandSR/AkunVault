<script lang="ts">
	import { tick } from 'svelte';
	import { enhance } from '$app/forms';

	type Butir = { id: string; nama: string; dipakai: number; tipe?: 'teks' | 'angka' };
	type Baris = Butir & { kunci: number };
	type Props = {
		jenis: 'rank' | 'atribut' | 'login';
		judul: string;
		sebutan: string;
		bantuan: string;
		butir: Butir[];
		bisaUrut?: boolean;
		hasil: { pesan: string; sukses: boolean } | null;
	};
	let { jenis, judul, sebutan, bantuan, butir, bisaUrut = false, hasil }: Props = $props();

	let nomor = 0;
	const salin = (): Baris[] => butir.map((b) => ({ ...b, kunci: nomor++ }));
	let baris = $state(salin());
	let mengirim = $state(false);
	let berubah = $state(false);
	let kabar = $state('');
	let kotak: HTMLElement;

	const fokus = async (i: number) => {
		await tick();
		const isian = kotak.querySelectorAll<HTMLInputElement>('input[name=nama]');
		(isian[i] ?? kotak.querySelector<HTMLElement>('.tambah'))?.focus();
	};
	function tambah() {
		baris.push({ id: '', nama: '', dipakai: 0, tipe: 'angka', kunci: nomor++ });
		berubah = true;
		void fokus(baris.length - 1);
	}
	function geser(i: number, ke: number) {
		const [b] = baris.splice(i, 1);
		baris.splice(ke, 0, b);
		berubah = true;
		kabar = `${b.nama || 'Baris baru'} dipindah ke urutan ${ke + 1}.`;
		void fokus(ke);
	}
	function hapus(i: number) {
		const [b] = baris.splice(i, 1);
		berubah = true;
		kabar = `${b.nama || 'Baris baru'} dikeluarkan. Simpan untuk menerapkan.`;
		void fokus(Math.min(i, baris.length - 1));
	}
</script>

<section class="bagian" aria-labelledby="judul-{jenis}" bind:this={kotak}>
	<h2 id="judul-{jenis}">{judul}</h2>
	<p class="bantuan">{bantuan}</p>
	<form
		method="POST"
		action="?/daftar"
		oninput={() => (berubah = true)}
		{@attach enhance(({ cancel }) => {
			if (mengirim) return cancel();
			mengirim = true;
			return async ({ result, update }) => {
				await update({ reset: false });
				mengirim = false;
				if (result.type === 'success') {
					baris = salin();
					berubah = false;
				}
			};
		})}
	>
		<input type="hidden" name="jenis" value={jenis} />
		{#if baris.length}
			<!-- Dikunci selama menyimpan supaya ketikan baru tidak tertimpa hasil simpan. -->
			<ol inert={mengirim}>
				{#each baris as b, i (b.kunci)}
					<li>
						<input type="hidden" name="id" value={b.id} />
						<div class="nama">
							<label class="sr" for="{jenis}-{b.kunci}">{sebutan} {i + 1}</label>
							<input
								id="{jenis}-{b.kunci}"
								name="nama"
								type="text"
								maxlength="40"
								autocomplete="off"
								bind:value={b.nama}
							/>
						</div>
						{#if jenis === 'atribut'}
							<div class="tipe">
								{#if b.dipakai}
									<input type="hidden" name="tipe" value={b.tipe} />
									<span>{b.tipe === 'angka' ? 'Angka' : 'Teks'}</span>
								{:else}
									<select
										name="tipe"
										aria-label="Tipe {b.nama || 'atribut baru'}"
										bind:value={b.tipe}
									>
										<option value="angka">Angka</option>
										<option value="teks">Teks</option>
									</select>
								{/if}
							</div>
						{/if}
						<div class="aksi">
							{#if bisaUrut}
								<button
									type="button"
									class="tautan"
									disabled={i === 0}
									onclick={() => geser(i, i - 1)}
								>
									Naik<span class="sr">kan {b.nama}</span>
								</button>
								<button
									type="button"
									class="tautan"
									disabled={i === baris.length - 1}
									onclick={() => geser(i, i + 1)}
								>
									Turun<span class="sr">kan {b.nama}</span>
								</button>
							{/if}
							{#if b.dipakai}
								<span class="bantuan">Dipakai {b.dipakai} akun</span>
							{:else}
								<button type="button" class="tautan bahaya" onclick={() => hapus(i)}>
									Hapus<span class="sr">{b.nama}</span>
								</button>
							{/if}
						</div>
					</li>
				{/each}
			</ol>
		{:else}
			<p class="kosong-daftar">Belum ada {sebutan.toLowerCase()}.</p>
		{/if}
		<div class="baris-tombol">
			<button type="button" class="tombol tombol--kedua tambah" inert={mengirim} onclick={tambah}>
				Tambah {sebutan.toLowerCase()}
			</button>
			<button class="tombol" aria-disabled={mengirim}>
				{mengirim ? 'Menyimpan…' : `Simpan ${sebutan.toLowerCase()}`}
			</button>
		</div>
		<div aria-live="polite">
			{#if hasil && !hasil.sukses}<p class="pesan-error">{hasil.pesan}</p>
			{:else if berubah}<p class="bantuan">Ada perubahan yang belum disimpan.</p>
			{:else if hasil}<p class="pesan-sukses">{hasil.pesan}</p>{/if}
		</div>
		<p class="sr" role="status">{kabar}</p>
	</form>
</section>

<style>
	form {
		display: grid;
		gap: var(--s-4);
		margin-top: var(--s-4);
	}
	li {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: center;
		gap: 0 var(--s-3);
		padding: var(--s-2) 0;
		border-top: 1px solid var(--warna-garis);
	}
	.nama:not(:has(+ .tipe)) {
		grid-column: 1 / -1;
	}
	.tipe {
		width: 104px;
	}
	.aksi {
		grid-column: 1 / -1;
		display: flex;
		align-items: center;
		gap: var(--s-4);
		min-height: 44px;
	}
	.tautan {
		min-height: 44px;
		padding: 0 var(--s-1);
		border: 0;
		background: none;
		color: var(--warna-aksen);
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
	}
	.tautan:disabled {
		color: var(--warna-teks-2);
		text-decoration: none;
		cursor: not-allowed;
	}
	.bahaya {
		color: var(--warna-error);
	}
	.kosong-daftar {
		padding: var(--s-4) 0;
		border-top: 1px solid var(--warna-garis);
	}
	@media (min-width: 700px) {
		li {
			display: flex;
		}
		.nama {
			flex: 1;
		}
		.aksi {
			justify-content: flex-end;
			width: 250px;
		}
	}
</style>

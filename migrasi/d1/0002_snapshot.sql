-- Catatan isi KV di lingkungan yang sama. Disimpan di D1, bukan Neon, karena KV dan D1 selalu
-- sepasang, sedangkan satu database Neon bisa dipakai komputer lokal dan staging sekaligus.
CREATE TABLE snapshot_kunci (
	kunci TEXT PRIMARY KEY,
	-- SHA-256 isinya; kosong berarti sedang ditulis atau gagal, jadi harus ditulis ulang.
	sidik TEXT NOT NULL
) STRICT, WITHOUT ROWID;

CREATE TABLE snapshot_status (
	id INTEGER PRIMARY KEY CHECK (id = 1),
	-- versi_data terakhir di Neon yang sudah sampai ke KV.
	selesai INTEGER NOT NULL
) STRICT;
INSERT INTO snapshot_status (id, selesai) VALUES (1, 0);

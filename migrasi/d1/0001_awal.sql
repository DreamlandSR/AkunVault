-- Hitungan harian per akun. Tidak menyimpan data pengunjung apa pun.
CREATE TABLE hitungan_harian (
	tanggal TEXT NOT NULL CHECK (tanggal GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
	kode_akun TEXT NOT NULL,
	kunjungan INTEGER NOT NULL DEFAULT 0 CHECK (kunjungan >= 0),
	klik_wa INTEGER NOT NULL DEFAULT 0 CHECK (klik_wa >= 0),
	PRIMARY KEY (tanggal, kode_akun)
) STRICT, WITHOUT ROWID;

-- Pembatas login. "pengenal" adalah HMAC alamat IP, bukan alamat aslinya.
CREATE TABLE percobaan_login (
	pengenal TEXT PRIMARY KEY,
	jumlah INTEGER NOT NULL CHECK (jumlah > 0),
	kedaluwarsa_pada INTEGER NOT NULL
) STRICT, WITHOUT ROWID;

CREATE INDEX percobaan_login_kedaluwarsa_idx ON percobaan_login (kedaluwarsa_pada);

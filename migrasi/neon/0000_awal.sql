CREATE TYPE "public"."status_akun" AS ENUM('tersedia', 'dipesan', 'terjual');--> statement-breakpoint
CREATE TYPE "public"."tipe_atribut" AS ENUM('teks', 'angka');--> statement-breakpoint
CREATE TABLE "admin" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nama_pengguna" text NOT NULL,
	"hash_password" text NOT NULL,
	"dibuat_pada" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "admin_nama_pengguna_unique" UNIQUE("nama_pengguna")
);
--> statement-breakpoint
CREATE TABLE "akun" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kode" text NOT NULL,
	"slug" text NOT NULL,
	"game_id" uuid NOT NULL,
	"rank_id" uuid,
	"nama" text NOT NULL,
	"harga" integer NOT NULL,
	"status" "status_akun" DEFAULT 'tersedia' NOT NULL,
	"terbit" boolean DEFAULT false NOT NULL,
	"diarsipkan_pada" timestamp with time zone,
	"unggulan" boolean DEFAULT false NOT NULL,
	"keunggulan" text[] DEFAULT '{}' NOT NULL,
	"item_langka" text[] DEFAULT '{}' NOT NULL,
	"catatan" text DEFAULT '' NOT NULL,
	"dibuat_pada" timestamp with time zone DEFAULT now() NOT NULL,
	"diperbarui_pada" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "akun_kode_unique" UNIQUE("kode"),
	CONSTRAINT "akun_harga_positif" CHECK ("akun"."harga" > 0),
	CONSTRAINT "akun_kode_sah" CHECK ("akun"."kode" ~ '^[A-Z]{2,6}-[0-9]{4,}$'),
	CONSTRAINT "akun_keunggulan_maks_3" CHECK (cardinality("akun"."keunggulan") <= 3),
	CONSTRAINT "akun_arsip_tidak_terbit" CHECK ("akun"."diarsipkan_pada" is null or not "akun"."terbit")
);
--> statement-breakpoint
CREATE TABLE "akun_atribut" (
	"akun_id" uuid NOT NULL,
	"atribut_id" uuid NOT NULL,
	"nilai" text NOT NULL,
	CONSTRAINT "akun_atribut_akun_id_atribut_id_pk" PRIMARY KEY("akun_id","atribut_id")
);
--> statement-breakpoint
CREATE TABLE "akun_jenis_login" (
	"akun_id" uuid NOT NULL,
	"jenis_login_id" uuid NOT NULL,
	CONSTRAINT "akun_jenis_login_akun_id_jenis_login_id_pk" PRIMARY KEY("akun_id","jenis_login_id")
);
--> statement-breakpoint
CREATE TABLE "foto" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"akun_id" uuid NOT NULL,
	"kunci_asli" text NOT NULL,
	"kunci_publik" text,
	"urutan" integer DEFAULT 0 NOT NULL,
	"sampul" boolean DEFAULT false NOT NULL,
	"area_blur" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"teks_alt" text DEFAULT '' NOT NULL,
	"diperiksa_pada" timestamp with time zone,
	"lebar" integer NOT NULL,
	"tinggi" integer NOT NULL,
	"ukuran_byte" integer NOT NULL,
	CONSTRAINT "foto_kunci_asli_unique" UNIQUE("kunci_asli"),
	CONSTRAINT "foto_kunci_publik_unique" UNIQUE("kunci_publik"),
	CONSTRAINT "foto_diperiksa_punya_versi_publik" CHECK ("foto"."diperiksa_pada" is null or "foto"."kunci_publik" is not null),
	CONSTRAINT "foto_ukuran_sah" CHECK ("foto"."lebar" > 0 and "foto"."tinggi" > 0 and "foto"."ukuran_byte" > 0)
);
--> statement-breakpoint
CREATE TABLE "game" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nama" text NOT NULL,
	"slug" text NOT NULL,
	"awalan_kode" text NOT NULL,
	"nomor_terakhir" integer DEFAULT 0 NOT NULL,
	"aktif" boolean DEFAULT true NOT NULL,
	"urutan" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "game_slug_unique" UNIQUE("slug"),
	CONSTRAINT "game_awalan_kode_unique" UNIQUE("awalan_kode"),
	CONSTRAINT "game_slug_sah" CHECK ("game"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
	CONSTRAINT "game_awalan_sah" CHECK ("game"."awalan_kode" ~ '^[A-Z]{2,6}$'),
	CONSTRAINT "game_nomor_sah" CHECK ("game"."nomor_terakhir" >= 0)
);
--> statement-breakpoint
CREATE TABLE "game_atribut" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"game_id" uuid NOT NULL,
	"label" text NOT NULL,
	"tipe" "tipe_atribut" NOT NULL,
	"urutan" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "game_atribut_label_unik" UNIQUE("game_id","label")
);
--> statement-breakpoint
CREATE TABLE "game_jenis_login" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"game_id" uuid NOT NULL,
	"nama" text NOT NULL,
	CONSTRAINT "game_jenis_login_nama_unik" UNIQUE("game_id","nama")
);
--> statement-breakpoint
CREATE TABLE "game_rank" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"game_id" uuid NOT NULL,
	"nama" text NOT NULL,
	"urutan" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "game_rank_nama_unik" UNIQUE("game_id","nama"),
	CONSTRAINT "game_rank_game_id_unik" UNIQUE("game_id","id")
);
--> statement-breakpoint
CREATE TABLE "pengaturan" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"nomor_wa" text,
	"jam_buka" text DEFAULT '07:00' NOT NULL,
	"jam_tutup" text DEFAULT '22:00' NOT NULL,
	"cara_langsung" text DEFAULT '' NOT NULL,
	"cara_rekber" text DEFAULT '' NOT NULL,
	"garansi" text DEFAULT '' NOT NULL,
	"privasi" text DEFAULT '' NOT NULL,
	CONSTRAINT "pengaturan_satu_baris" CHECK ("pengaturan"."id" = 1),
	CONSTRAINT "pengaturan_wa_sah" CHECK ("pengaturan"."nomor_wa" ~ '^628[0-9]{7,12}$'),
	CONSTRAINT "pengaturan_jam_sah" CHECK ("pengaturan"."jam_buka" ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' and "pengaturan"."jam_tutup" ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$')
);
--> statement-breakpoint
CREATE TABLE "sesi" (
	"hash_token" text PRIMARY KEY NOT NULL,
	"admin_id" uuid NOT NULL,
	"kedaluwarsa_pada" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "akun" ADD CONSTRAINT "akun_game_id_game_id_fk" FOREIGN KEY ("game_id") REFERENCES "public"."game"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "akun" ADD CONSTRAINT "akun_rank_segame_fk" FOREIGN KEY ("game_id","rank_id") REFERENCES "public"."game_rank"("game_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "akun_atribut" ADD CONSTRAINT "akun_atribut_akun_id_akun_id_fk" FOREIGN KEY ("akun_id") REFERENCES "public"."akun"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "akun_atribut" ADD CONSTRAINT "akun_atribut_atribut_id_game_atribut_id_fk" FOREIGN KEY ("atribut_id") REFERENCES "public"."game_atribut"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "akun_jenis_login" ADD CONSTRAINT "akun_jenis_login_akun_id_akun_id_fk" FOREIGN KEY ("akun_id") REFERENCES "public"."akun"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "akun_jenis_login" ADD CONSTRAINT "akun_jenis_login_jenis_login_id_game_jenis_login_id_fk" FOREIGN KEY ("jenis_login_id") REFERENCES "public"."game_jenis_login"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "foto" ADD CONSTRAINT "foto_akun_id_akun_id_fk" FOREIGN KEY ("akun_id") REFERENCES "public"."akun"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "game_atribut" ADD CONSTRAINT "game_atribut_game_id_game_id_fk" FOREIGN KEY ("game_id") REFERENCES "public"."game"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "game_jenis_login" ADD CONSTRAINT "game_jenis_login_game_id_game_id_fk" FOREIGN KEY ("game_id") REFERENCES "public"."game"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "game_rank" ADD CONSTRAINT "game_rank_game_id_game_id_fk" FOREIGN KEY ("game_id") REFERENCES "public"."game"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sesi" ADD CONSTRAINT "sesi_admin_id_admin_id_fk" FOREIGN KEY ("admin_id") REFERENCES "public"."admin"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "akun_terbit_status_idx" ON "akun" USING btree ("terbit","status");--> statement-breakpoint
CREATE INDEX "akun_game_idx" ON "akun" USING btree ("game_id");--> statement-breakpoint
CREATE INDEX "foto_akun_urutan_idx" ON "foto" USING btree ("akun_id","urutan");--> statement-breakpoint
CREATE UNIQUE INDEX "foto_satu_sampul_idx" ON "foto" USING btree ("akun_id") WHERE "foto"."sampul";--> statement-breakpoint
CREATE INDEX "sesi_kedaluwarsa_idx" ON "sesi" USING btree ("kedaluwarsa_pada");
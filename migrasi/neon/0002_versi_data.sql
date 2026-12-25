CREATE TABLE "versi_data" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"versi" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "versi_data_satu_baris" CHECK ("versi_data"."id" = 1)
);--> statement-breakpoint
INSERT INTO "versi_data" ("id") VALUES (1);--> statement-breakpoint
CREATE FUNCTION naikkan_versi_data() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
	UPDATE versi_data SET versi = versi + 1 WHERE id = 1;
	RETURN NULL;
END
$$;--> statement-breakpoint
CREATE TRIGGER akun_naikkan_versi AFTER INSERT OR UPDATE OR DELETE ON "akun" FOR EACH STATEMENT EXECUTE FUNCTION naikkan_versi_data();--> statement-breakpoint
CREATE TRIGGER akun_atribut_naikkan_versi AFTER INSERT OR UPDATE OR DELETE ON "akun_atribut" FOR EACH STATEMENT EXECUTE FUNCTION naikkan_versi_data();--> statement-breakpoint
CREATE TRIGGER akun_jenis_login_naikkan_versi AFTER INSERT OR UPDATE OR DELETE ON "akun_jenis_login" FOR EACH STATEMENT EXECUTE FUNCTION naikkan_versi_data();--> statement-breakpoint
CREATE TRIGGER foto_naikkan_versi AFTER INSERT OR UPDATE OR DELETE ON "foto" FOR EACH STATEMENT EXECUTE FUNCTION naikkan_versi_data();--> statement-breakpoint
CREATE TRIGGER game_naikkan_versi AFTER INSERT OR UPDATE OR DELETE ON "game" FOR EACH STATEMENT EXECUTE FUNCTION naikkan_versi_data();--> statement-breakpoint
CREATE TRIGGER game_rank_naikkan_versi AFTER INSERT OR UPDATE OR DELETE ON "game_rank" FOR EACH STATEMENT EXECUTE FUNCTION naikkan_versi_data();--> statement-breakpoint
CREATE TRIGGER game_atribut_naikkan_versi AFTER INSERT OR UPDATE OR DELETE ON "game_atribut" FOR EACH STATEMENT EXECUTE FUNCTION naikkan_versi_data();--> statement-breakpoint
CREATE TRIGGER game_jenis_login_naikkan_versi AFTER INSERT OR UPDATE OR DELETE ON "game_jenis_login" FOR EACH STATEMENT EXECUTE FUNCTION naikkan_versi_data();--> statement-breakpoint
CREATE TRIGGER pengaturan_naikkan_versi AFTER INSERT OR UPDATE OR DELETE ON "pengaturan" FOR EACH STATEMENT EXECUTE FUNCTION naikkan_versi_data();

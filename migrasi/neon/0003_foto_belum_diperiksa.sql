-- Foto yang baru diunggah belum terlihat pembeli, jadi tidak perlu memicu penyusunan snapshot.
DROP TRIGGER foto_naikkan_versi ON "foto";--> statement-breakpoint
CREATE TRIGGER foto_naikkan_versi AFTER UPDATE OR DELETE ON "foto" FOR EACH STATEMENT EXECUTE FUNCTION naikkan_versi_data();--> statement-breakpoint
CREATE TRIGGER foto_baru_naikkan_versi AFTER INSERT ON "foto" FOR EACH ROW WHEN (NEW.diperiksa_pada IS NOT NULL) EXECUTE FUNCTION naikkan_versi_data();

/**
 * Staging tidak boleh muncul di mesin pencari. Dikenali dari nama Worker di alamatnya, termasuk
 * alamat pratinjau per versi seperti "abc123-akunvault-staging.contoh.workers.dev".
 */
export const adalahStaging = (host: string) => /-staging$/.test(host.split('.')[0]);

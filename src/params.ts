import { defineParams } from '@sveltejs/kit/params';

export const params = defineParams({
	/** Bahasa Indonesia adalah bawaan dan tidak punya awalan, jadi hanya "en" yang dikenali. */
	bahasa: (isi) => (isi === 'en' ? isi : undefined)
});

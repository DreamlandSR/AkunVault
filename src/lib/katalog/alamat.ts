/** "ml-0012-nama-akun" menjadi "ML-0012". Null bila tidak diawali kode. */
export function kodeDariSlug(slug: string): string | null {
	return /^([a-z]{2,6}-\d{4,9})(?:-|$)/i.exec(slug)?.[1].toUpperCase() ?? null;
}

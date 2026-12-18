/**
 * Mengubah nama file menjadi URL gambar.
 * Jika NEXT_PUBLIC_R2_PUBLIC_URL diisi, gambar diambil dari Cloudflare R2.
 * Jika tidak, gambar diambil dari /public/covers.
 */
export function imageUrl(key: string): string {
  const base = process.env.NEXT_PUBLIC_R2_PUBLIC_URL;
  return base ? `${base.replace(/\/$/, "")}/${key}` : `/covers/${key}`;
}

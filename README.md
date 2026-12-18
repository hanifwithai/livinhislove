# Karya Saya: Novel Terbit & Tulisan Harian

Next.js (App Router) + Markdown, di-deploy ke Vercel. Buku 3D dibuat dengan CSS 3D, tanpa library tambahan.

## Menjalankan

```bash
npm install
npm run dev
```

## Struktur konten

- **Novel terbit:** `content/novel/<slug>.md`
  - Frontmatter: `title`, `author`, `year`, `color` (warna sampul hex), `tagline`, `synopsis`, `cover` (opsional, nama file di `public/covers` atau R2)
  - Isi file (Markdown) = "Cerita di balik novel"
- **Tulisan harian:** `content/tulisan/YYYY-MM-DD-<slug>.md`
  - Frontmatter: `title`, `date` (YYYY-MM-DD), `excerpt`

Tanpa `cover`, sampul dibuat otomatis dari warna dan judul.

## Navigasi

- **Novel Terbit** (`/novel`): rak buku 3D, klik untuk membuka detail.
- **Tulisan Harian** (`/tulisan`): daftar tulisan terbaru di atas.
- **Dashboard** (`/`): rak buku dan tulisan terbaru.

## Gambar sampul (Cloudflare R2)

Isi `NEXT_PUBLIC_R2_PUBLIC_URL` di `.env.local` (lihat `.env.example`). Jika kosong, gambar diambil dari `public/covers/`.

## Deploy

Push ke GitHub, lalu import repo di Vercel. Isi environment variable dari `.env.example`.
# livinhislove
# livinhislove
# livinhislove
# livinhislove
# livinhislove
# livinhislove

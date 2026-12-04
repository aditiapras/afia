# Afia - Absensi & Work Permit

Afia adalah mockup aplikasi mobile-first untuk absensi karyawan dan pengajuan work permit. Antarmuka menggunakan bahasa Indonesia, komponen shadcn/ui, dan ikon Keyline gaya fill.

## Fitur

- **Beranda:** status absensi harian, jam kerja mingguan, aktivitas terakhir, dan akses cepat ke pengajuan.
- **Absensi QR:** tombol scan QR di tengah navbar bawah membuka drawer absensi.
- **Work permit:** pengajuan Izin, Cuti, dan Sakit melalui drawer, termasuk lampiran opsional untuk pengajuan sakit.
- **Riwayat work permit:** filter status, ringkasan sisa cuti, dan kartu collapsible untuk melihat detail pengajuan.
- **Riwayat absensi:** filter aktivitas serta kartu collapsible untuk melihat detail waktu dan lokasi.
- **Profil:** informasi karyawan dan kontak, ringkasan kehadiran, preferensi notifikasi, keamanan, dan bantuan.
- **Navbar bawah:** navigasi Beranda, Riwayat, scan QR, Izin, dan Profil.

## Status Proyek

Proyek ini adalah prototipe UI. Data dan interaksi berjalan di state lokal React.

- Scan QR hanya simulasi; belum memakai kamera atau memvalidasi QR sungguhan.
- Pengajuan work permit belum dikirim ke API atau database.
- Belum tersedia autentikasi, penyimpanan permanen, atau integrasi HR.

## Teknologi

- Next.js App Router dengan vinext dan Vite
- React dan TypeScript
- Tailwind CSS 4
- shadcn/ui dengan style `base-nova` dan komponen Base UI
- Keyline Icons React, style `fill`
- Cloudflare Vite plugin untuk workflow Cloudflare Workers

Source komponen shadcn/ui tetap menggunakan implementasi default. Tampilan khusus dibuat lewat komposisi halaman dan komponen pendukung aplikasi.

## Persiapan

Gunakan Bun sesuai versi yang tercantum di `package.json` (`bun@1.4.5`). Node.js 24 direkomendasikan untuk workflow Cloudflare/vinext.

```bash
bun install
```

## Menjalankan Lokal

Jalankan aplikasi dengan workflow vinext:

```bash
bun run dev:vinext
```

Buka [http://localhost:3001](http://localhost:3001).

## Pemeriksaan dan Build

```bash
# Jalankan ESLint
bun run lint

# Buat production build vinext
bun run build:vinext

# Sajikan hasil build secara lokal
bun run start:vinext
```

Script `dev`, `build`, dan `start` untuk Next.js juga masih tersedia di `package.json`. Untuk workflow aplikasi Cloudflare saat ini, gunakan script `:vinext`.

## Deploy ke Cloudflare Workers

Pastikan akun Cloudflare dan konfigurasi Worker sudah siap, lalu jalankan:

```bash
bun run deploy:vinext
```

Konfigurasi Worker berada di `cloudflare.config.ts`; integrasi Vite berada di `vite.config.ts`.

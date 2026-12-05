# QA Phase 01 YPAB

Baseline adalah checkout terpisah pada commit `cdda7c8`. Kedua versi dijalankan melalui Laravel dengan SQLite lokal. Pengujian memakai Node 24, PHP 8.4 dan Chromium melalui Playwright. `screenshots/` berisi 14 tangkapan sebelum dan sesudah pada lebar 320, 375, 390, 768, 1024, 1440 dan 1920 px.

| Pemeriksaan | Hasil |
| --- | --- |
| Build produksi Vite | Lulus. Vite masih memperingatkan beberapa chunk besar pada kedua versi. |
| TypeScript | Lulus setelah menyelaraskan tipe ID yang dikirim halaman admin peran dengan parameter string Wayfinder. |
| Lint kode tema, resolver Inertia, tipe dan skrip QA | Lulus. Lint ESLint, Prettier, dan Pint seluruh repositori melaporkan masalah di luar bagian baru. |
| PHP dan Pint untuk perubahan backend | Lulus pada berkas yang diperiksa. |
| Migrasi dan seed SQLite | Lulus. Seeder branding mengulang tanpa menimpa identitas dan tema yang telah tersimpan. |
| Suite Laravel | Baseline memiliki 11 gagal, 60 menghasilkan warning, 1 lulus, 255 asersi. Branch YPAB memiliki 11 gagal, 62 menghasilkan warning, 1 lulus, 278 asersi. Set kasus gagal identik menurut laporan JUnit, termasuk tes yang mengharapkan situs terpasang saat DB pengujian masih kosong. Tes baru menjalankan 23 asersi untuk identitas dan idempotensi. |
| Playwright | Ketujuh ukuran dirender. Beranda bebas overflow horizontal dan error console pada skenario uji. DM Serif Display dimuat. Menu, disclosure desktop, fokus, skip link, hover kartu, hash, Inertia history, reduced motion, dan respons HTTP tautan lokal diperiksa. |
| RYUX 2.25.7 | Sumber tema dan beranda terender pada tujuh ukuran masing-masing memiliki 0 fail dan 0 warn setelah perbaikan. |
| anti-slop-ui | 0 kecocokan pola pada enam berkas TSX/CSS tema melalui padanan aturan PowerShell. Host tidak menyediakan Bash untuk skrip asli. |

## Kritik visual

| Temuan teramati | Tindakan |
| --- | --- |
| Nama pendek dan tombol menu terbelah pada layar sempit. | Elemen pendek mempertahankan satu baris. Nama lengkap membungkus sendiri pada 320 px. |
| Fokus biru pada bilah navy terukur 2,33:1. | Fokus menggunakan gold pada permukaan navy. Pemindaian ulang bersih. |
| Metadata unit dan label hero kurang kuat pada pemeriksaan APCA awal. | Ukuran teks ditingkatkan. Foreground aksi navy digelapkan ke token ink. |
| Hero memerlukan aset institusional yang disetujui. | Hero memakai komposisi tipografi dan indeks unit. Tata letak foto tersedia ketika CMS memiliki aset yang disetujui. |

## Batas verifikasi

Konten berita, kegiatan, dan galeri ditahan oleh kondisi data saat basis data kosong. Persetujuan aset dibutuhkan untuk memeriksa hero dengan foto sekolah dan galeri terisi. Tautan unit telah dicocokkan dengan registry pemerintah. Pengujian browser mencakup Chromium, dengan interaksi sentuh dan reduced motion disimulasikan. Perangkat fisik, browser kedua, pengguna nyata, WCAG 2.2 AA penuh, dan Core Web Vitals produksi masih memerlukan pengujian.

Untuk uji pengguna berikutnya, minta orang tua menemukan profil satuan, memeriksa status informasi penerimaan, dan menemukan email unit tanpa bantuan. Ulangi dengan ponsel dan keyboard, lalu catat langkah tempat mereka berhenti.

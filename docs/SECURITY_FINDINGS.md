# Temuan keamanan

**Status rilis produksi: diblokir.** Temuan berikut berasal dari inspeksi kode.

| Prioritas | Temuan | Kriteria penyelesaian |
| --- | --- | --- |
| Kritis | Halaman konfirmasi, cek status dan unduhan bukti SPMB memproses data pribadi tanpa pemeriksaan kepemilikan yang memadai. Lihat Public/AdmissionController dan RegistrationPdfService. | Ikat akses pada pemilik atau bukti autentikasi terpisah, minimalkan data pada respons, batasi permintaan dan gunakan penyimpanan privat. |
| Tinggi | Grup admin mengandalkan auth dan verified pada tingkat grup. Perlindungan tiap tindakan perlu diverifikasi, terutama pengaturan situs, tema, dan registrasi. Lihat routes/web.php. | Terapkan izin tindakan di server dan uji matriks akses untuk setiap peran. |
| Tinggi | Penempatan dokumen SPMB di disk media perlu diverifikasi dan dipisahkan dari unggahan CMS publik. | Inventaris lokasi penyimpanan, audit tautan yang terbit dan gunakan unduhan privat yang berotorisasi. |
| Kritis | `npm audit --omit=dev` melaporkan 33 advisori pada pohon dependensi runtime, termasuk 4 kritis dan 20 tinggi. Dampak bagi jalur produksi belum ditriase. | Triase advisori berdasarkan jangkauan penggunaan dan uji pembaruan paket yang diperlukan sebelum rilis. |

Gunakan basis data uji lokal kosong. Sebelum peluncuran, periksa instalasi awal, aturan admin dan media privat, lalu tinjau kembali temuan di atas.

# Website Pengajuan Cuti CV Tiga Display

## Isi
- `index.html` — struktur halaman karyawan dan dashboard HR
- `style.css` — tampilan responsif putih, charcoal, dan gold
- `app.js` — validasi ketentuan cuti, tanda tangan digital, dashboard, ekspor CSV, cetak surat, dan tautan WhatsApp

## Menjalankan
Buka `index.html` di browser modern. Tidak memerlukan instalasi.

## Ketentuan yang diterapkan
- Kuota pengajuan aktif: Belimbing 3, Anggrek 5, Pengkolan 2, Bintaro 2.
- Maksimal 14 hari kalender.
- Jeda minimal 3 bulan sejak akhir cuti terakhir yang disetujui.
- Tanda tangan digital pengaju.
- Dashboard HR demo, ekspor CSV, cetak surat ke PDF melalui dialog Print browser.
- Notifikasi WhatsApp dibuka melalui WhatsApp Web/aplikasi; HR menekan tombol kirim di WhatsApp.

## Catatan penting sebelum dipakai operasional
Ini adalah **prototipe front-end**. Data disimpan di `localStorage` browser, bukan spreadsheet/cloud bersama. Karena itu data tidak otomatis tersinkron antarperangkat, akses HR belum diamankan dengan autentikasi server, dan tanda tangan Direktur Utama belum diimplementasikan sebagai alur persetujuan terverifikasi. Untuk operasional perusahaan, hubungkan ke backend/database dan spreadsheet (misalnya Google Sheets) dengan autentikasi HR, validasi server-side, audit log, serta alur persetujuan Direktur Utama. Jangan gunakan data karyawan sungguhan pada versi demo ini.


## Surat setelah submit
Setelah formulir berhasil dikirim, sistem langsung menampilkan pratinjau Surat Pengajuan Cuti bernomor otomatis. Pemohon dapat mencetak atau menyimpan sebagai PDF melalui dialog cetak browser. Surat diberi status Menunggu HR dan secara jelas bukan bukti cuti telah disetujui.

# 8bitmusikku

[Buka dan pasang 8bitmusikku](https://mnladena.github.io/8bitmusikku/)

Studio musik 8-bit dengan 12 tema, editor dengan trek melodi tambahan, dan ekspor WAV/MP3.

## Menjalankan PWA

Jalankan `python -m http.server 8176 --bind 127.0.0.1` di folder proyek dan buka http://127.0.0.1:8176/ di Chrome atau Edge. Untuk akses dari ponsel, unggah kedua HTML, sw.js, manifest.webmanifest, dan ketiga ikon PNG ke satu folder di hosting HTTPS. Sertakan folder lisensi saat mendistribusikan aplikasi.

Pilih **Pasang aplikasi** saat tersedia atau gunakan menu pemasangan browser. Di Safari iPhone gunakan Bagikan lalu Tambahkan ke Layar Utama. Setelah kunjungan pertama dan penyimpanan cache selesai, editor serta ekspor tersedia offline. Membuka HTML langsung hanya menjalankan editor biasa.

## Mengedit lagu

Pada layar kecil, pindah antara langkah **1–8** dan **9–16** dengan tombol di atas grid. Pilih birama melalui daftar atau tombol panah.

Pilih **Melodi 2** dan ketuk kotak nada untuk membuat melodi tambahan. Trek ini mulai kosong dan memiliki pengaturan suara sendiri. Aktifkan **Solo** untuk mendengar trek yang dipilih, lalu tekan lagi untuk kembali ke semua trek. Ekspor selalu mengikuti volume seluruh trek.

Gunakan **＋ Trek melodi** untuk menambah trek kosong dengan pengaturan suara sendiri. **Hapus trek** menghapus melodi tambahan dari semua birama. Jumlah trek yang nyaman digunakan bergantung pada kemampuan perangkat.

Mulai birama kedua, **Bayangan** menunjukkan nada birama sebelumnya pada trek aktif. Kotak samar tidak berbunyi. Titik di dalam kotak aktif menandai nada yang juga ada di birama sebelumnya.

**Duplikat** menyisipkan salinan semua trek setelah birama aktif hingga batas 64 birama. **Hapus birama** menghapus birama aktif dari semua trek setelah konfirmasi. Minimal satu birama harus tersisa.

Pilih **Semua trek** atau **Trek aktif**, lalu tekan **Salin**. Pilih birama tujuan dan tekan **Tempel** untuk mengganti 16 langkah. Dalam mode **Trek aktif**, hanya trek yang dipilih saat menempel yang berubah. Kamu bisa menyalin antar trek bernada. Drum hanya bisa ditempel ke Drum. Mengganti mode salin mengosongkan salinan sementara. Gunakan **Urungkan** untuk memulihkan perubahan. Salinan sementara dihapus saat struktur trek atau tangga nada berubah, saat mengurungkan edit, atau ketika mengganti lagu.

Di tab Melodi, pilih suara, oktaf, durasi, dan efek. Mengganti tangga nada menyesuaikan empat trek bernada ke interval terdekat. Gunakan Urungkan untuk memulihkan nada sebelumnya. Memilih tema atau Acak lagu mengganti komposisi.

Atur **Volume nada** (Normal, Pelan, Keras) dan, di trek melodi, **Efek nada** sebelum mengklik kotak. Efek nada menggantikan efek trek untuk nada itu saja. **Slide** meluncur dari nada sebelumnya di trek yang sama. Klik nada yang sudah ada dengan pengaturan berbeda untuk menimpanya, atau dengan pengaturan sama untuk menghapusnya.

Pilih **Akor arpeggio** di tab melodi untuk mengatur nada yang dimainkan efek Arpeggio: Otomatis, Mayor, Minor, Sus4, Mayor 7, Minor 7, Power, atau Oktaf. Trek Drum punya delapan bunyi: Kick, Snare, Hat, Open, Tom rendah, Tom tinggi, Crash, dan Clap. Setiap langkah drum memainkan satu bunyi, seperti kanal drum konsol 8-bit.

## Lagu saya

Pilih **Buat baru** untuk menamai lagu kosong, **Ganti nama** untuk mengubah judul, atau **Simpan sebagai** untuk membuat salinan yang bisa diedit terpisah. Pilih judul dari **Lagu saya** untuk berpindah lagu. **Hapus lagu** tersedia saat ada lebih dari satu lagu. Penghapusan bersifat permanen setelah konfirmasi.

Perubahan tersimpan otomatis pada lagu aktif. Pemilihan tema dan Acak lagu mengubah lagu aktif. Buat salinan terlebih dahulu jika ingin mempertahankan versi awal. Riwayat Urungkan direset saat berpindah lagu.

Pustaka tersimpan lokal di browser dan perangkat yang sama, termasuk saat offline. Draf versi lama dibuka otomatis. Kapasitas mengikuti batas penyimpanan browser. Gunakan **Ekspor JSON** untuk cadangan sebelum membersihkan data situs atau berpindah perangkat. **Impor JSON** menambahkan lagu baru tanpa mengganti lagu lain.

## Pengembangan React

Gunakan Node.js 22 dan npm. Jalankan `npm ci` untuk memasang dependensi, `npm test` untuk menguji format proyek dan `npm run build` untuk membuat aplikasi. Jalankan `npm start` untuk membangun dan membuka server lokal dengan Python. Setelah mengubah kode, jalankan build lagi lalu muat ulang browser.

- `src/App.jsx` mengelola proyek, riwayat perubahan dan pilihan trek.
- `src/Editor.jsx` dan `src/Controls.jsx` berisi komponen editor, pemutaran dan pengelolaan berkas.
- `src/project.js` menangani tema, tangga nada dan impor JSON.
- `src/audio.js`, `src/usePlayer.js` dan `src/encoder.txt` menangani sintesis, pemutaran dan ekspor.
- `src/studio.css`, `src/sky.js` dan `src/template.html` mengatur tampilan.

## Publikasi

Edit sumber di `src/`. Build esbuild menyertakan React dan aset editor dalam `index.html` dan `8bitmusikku.html` untuk penggunaan lokal tanpa CDN. Nomor versi cache di `sw.js` dibuat otomatis berdasarkan isi aplikasi. Sertakan ketiga berkas hasil build dalam commit ke cabang `main` untuk GitHub Pages. Tutup semua jendela aplikasi lalu buka kembali untuk menggunakan pembaruan yang sudah diunduh.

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

Di tab Melodi, pilih suara, oktaf, durasi, dan efek. Mengganti tangga nada menyesuaikan empat trek bernada ke interval terdekat. Gunakan Urungkan untuk memulihkan nada sebelumnya. Memilih tema atau Acak lagu mengganti komposisi. Simpan proyek JSON sebelum menutup atau memuat ulang aplikasi.

## Pemeliharaan

Samakan isi index.html dan 8bitmusikku.html saat memperbarui editor. Naikkan nomor versi cache di sw.js setiap kali aset berubah. Tutup semua jendela aplikasi lalu buka kembali untuk menggunakan pembaruan yang sudah diunduh.

# User Guide — ra_scrafts.id (Panduan Pelanggan)

**Versi:** 1.0.0  
**Tanggal:** 12 Desember 2026  
**Kelompok:** Kelompok 2  
**Anggota:**
- Adam Fadli (2488010028)
- Chantika Maharani (2488010080)
- Euis Fahira Yuningsih (2488010055)
- Lailatul Qodariah (2488010006)
- Maddinatul Dzahra Aulia G. (2488010058)

**Mata Kuliah:** Pemrograman Mobile I  
**Dosen:** Mohamad Firdaus, M.Kom  
**Universitas Islam Negeri Siber Syekh Nurjati Cirebon**

> Panduan ini ditulis dari APK versi 1.0.0 (build Kamis, 10 Desember 2026)
> yang diuji di HP Android. Bila versi aplikasi berubah, periksa kembali
> langkah dan screenshot — jangan mengikuti panduan dari versi lama.
> Screenshot diambil dari APK di perangkat, bukan dari mockup.

## Daftar Isi

1. [Pengantar](#1-pengantar)
2. [Cara Instalasi](#2-cara-instalasi)
3. [Akun & Peran](#3-akun--peran)
4. [Panduan per Fitur (Pelanggan)](#4-panduan-per-fitur-pelanggan)
  - [4.1 Daftar Akun & Masuk](#41-daftar-akun--masuk)
  - [4.2 Katalog & Detail Produk](#42-katalog--detail-produk)
  - [4.3 Keranjang & Checkout (Transfer Manual)](#43-keranjang--checkout-transfer-manual)
  - [4.4 Pesanan Saya & Bantuan](#44-pesanan-saya--bantuan)
  - [4.5 Profil & Keamanan Akun](#45-profil--keamanan-akun)
  - [4.6 Asisten Buket (Chatbot)](#46-asisten-buket-chatbot)
5. [Troubleshooting](#5-troubleshooting)
6. [FAQ](#6-faq)
7. [Changelog](#7-changelog)
8. [Panduan per Fitur (Admin)](#8-panduan-per-fitur-admin)

---

## 1. Pengantar

ra_scrafts.id adalah aplikasi pemesanan buket (buket bunga, uang, snack, dan boneka). Pelanggan memilih produk dan ukuran, menentukan tanggal dan jam pengambilan di toko, mengunggah bukti transfer manual, lalu memantau status pesanan di aplikasi, tanpa bolak-balik chat WhatsApp. Pelanggan juga bisa bertanya ke Asisten Buket untuk rekomendasi dan informasi layanan.

Pengguna panduan ini: pelanggan (pembeli buket).

## 2. Cara Instalasi

- **Sumber aplikasi:** tautan hasil build EAS (build Kamis, 10 Desember 2026)
- **Tautan:** https://expo.dev/accounts/adamfadli/projects/kelompok2/builds/f4084b46-0c0a-4b99-a43b-7c91f050c04a
- **Versi:** 1.0.0
- **Perangkat yang diuji:** HP Android

1. Buka tautan build di browser HP Android. Halaman "@adamfadli/kelompok2" tampil dengan kartu "Build artifact" (APK) dan status "Succeeded".
2. Ketuk tombol **Install**. 
3. Bila diminta, izinkan instalasi dari sumber tidak dikenal.
4. Tunggu unduhan dan pemasangan selesai, lalu ketuk **Buka**.

![Halaman instal build EAS](screenshot/00-instalasi.jpeg)



## 3. Akun & Peran

Aplikasi memiliki dua peran: **Pelanggan** dan **Admin**. Akun yang dibuat lewat layar "Daftar Akun" otomatis berperan Pelanggan. Admin mengelola katalog, memverifikasi bukti transfer, dan mengubah status pesanan; panduan ini hanya membahas alur Pelanggan.

Cara mendaftar dan masuk ada di bagian 4.1. Setelah masuk, pelanggan diarahkan ke Katalog.

> **Perhatian:** layar masuk pada versi 1.0.0 tidak memiliki tautan "Lupa Password". 

## 4. Panduan per Fitur (Pelanggan)

Setiap panduan mengikuti pola: tujuan, prasyarat, langkah bernomor, apa yang terlihat, dan bila gagal.

**Navigasi utama:** setelah masuk, bilah di bagian bawah layar memiliki tiga tab: **Produk** (Katalog), **Pesanan**, dan **Profil**. Bilah ini disembunyikan di layar Detail Produk, Keranjang, Checkout, Keamanan akun, dan Bantuan; di layar-layar itu gunakan tombol kembali.

### 4.1 Splash Page, Daftar Akun & Masuk

**Tujuan:** memperkenalkan aplikasi ra_scrafts.id serta membuat akun baru atau masuk ke akun yang sudah ada.  
**Prasyarat:** koneksi internet aktif.

#### Splash Page & Daftar akun baru

1. Buka aplikasi. Layar **Splash Page** (*ra_scrafts.id*) tampil terlebih dahulu sebelum beralih ke layar **"Selamat Datang"** (*Masuk untuk melanjutkan*).
2. Ketuk tautan **Daftar** di bagian bawah layar masuk. Layar **"Daftar Akun"** (*Buat akun untuk mulai berbelanja*) tampil.

#### Daftar akun baru

1. Buka aplikasi. Layar "Selamat Datang" (*Masuk untuk melanjutkan*) tampil. [verifikasi di HP: tampilan Splash Page sebelum layar ini]
2. Ketuk tautan **Daftar** di bagian bawah. Layar "Daftar Akun" (*Buat akun untuk mulai berbelanja*) tampil.
3. Isi **Nama Lengkap**.
4. Isi **Email**, contoh: nama@email.com.
5. Isi **Nomor HP** (opsional di layar ini).
6. Isi **Password**, minimal 8 karakter. Ketuk ikon mata untuk melihat isinya.
7. Isi **Konfirmasi Password** dengan password yang sama.
8. Centang **Saya setuju dengan Syarat & Ketentuan**.
9. Ketuk **Daftar**.

> **Penting:** walau Nomor HP boleh dikosongkan saat mendaftar, nomor ini **wajib terisi (10–15 digit)** sebelum kamu bisa membuat pesanan. Isi lewat Profil > Edit profil (bagian 4.5).

**Apa yang terlihat:** saat memproses, tombol menampilkan indikator berputar. Lalu muncul kotak hijau:
- "Pendaftaran berhasil! Mengarahkan ke katalog..." — kamu langsung masuk ke Katalog.
- "Pendaftaran berhasil! Silakan cek email kamu untuk konfirmasi akun sebelum login." — buka email konfirmasi (periksa folder spam), ketuk tautannya, lalu masuk.

**Bila gagal:** kotak merah muncul di atas formulir. Validasi dicek berurutan; yang tampil adalah yang pertama gagal:

| Pesan | Artinya |
| --- | --- |
| Nama lengkap wajib diisi. | Nama kosong |
| Email wajib diisi. | Email kosong |
| Format email tidak valid. Contoh: nama@email.com | Format email salah |
| Password wajib diisi. | Password kosong |
| Password minimal harus 8 karakter. | Password kurang dari 8 karakter |
| Konfirmasi password wajib diisi. | Konfirmasi kosong |
| Password dan konfirmasi password tidak sama. | Dua isian berbeda |
| Silakan setujui Syarat & Ketentuan terlebih dahulu. | Kotak persetujuan belum dicentang |
| Email ini sudah terdaftar. Silakan masuk menggunakan akun kamu. | Email sudah dipakai — ketuk **Masuk** |
| Password tidak memenuhi ketentuan. Periksa kembali password kamu. | Password ditolak server |
| Tidak dapat terhubung ke server. Periksa koneksi internet kamu. | Koneksi bermasalah |

#### Masuk ke akun

1. Pada layar "Selamat Datang", isi **Email**.
2. Isi **Password**.
3. Ketuk **Masuk**.

**Apa yang terlihat:** tombol berubah menjadi "Memproses...", lalu muncul "Login berhasil!" dan kamu diarahkan ke Katalog.

#### Masuk dengan Google (alternatif)

1. Ketuk **Masuk dengan Google**.
2. Pilih akun Google di halaman yang terbuka.
3. Tunggu sampai kembali ke aplikasi dan masuk ke Katalog. 

**Bila gagal:**

| Pesan | Penyebab dan tindakan |
| --- | --- |
| Email dan password wajib diisi. | Salah satu kosong — lengkapi |
| Masukkan format email yang valid. | Format email salah |
| Email atau password salah. | Periksa ejaan email dan password |
| Email belum dikonfirmasi. | Buka email konfirmasi (cek spam), ketuk tautannya, lalu masuk lagi |
| Role akun tidak dikenali. / Profil akun tidak ditemukan. | Hubungi admin toko |
| Google belum mengembalikan pengguna ke aplikasi. … | Proses Google terputus; ulangi dari awal [belum teruji] |

![Splash Page](screenshot/01-splash.jpeg)


![Halaman Masuk](screenshot/02-login.jpeg)


![Masuk gagal: email atau password salah](screenshot/03-login-gagal.jpeg)


![Halaman Daftar Akun](screenshot/04-register.jpeg)

### 4.2 Katalog & Detail Produk

**Tujuan:** menelusuri buket per kategori, melihat harga, stok, dan ukuran, lalu memesannya.  
**Prasyarat:** sudah masuk; koneksi internet aktif.

1. Setelah masuk, layar Katalog (**ra_scrafts.id**) tampil dan memuat produk ("Memuat katalog..."). Dari layar lain, ketuk tab **Produk** di bilah bawah untuk kembali ke sini.
2. (Opsional) Ketik kata kunci di kolom **Cari buket impianmu...**. Ketuk ikon X untuk menghapus.
3. (Opsional) Ketuk salah satu kategori: **Semua**, **Bunga**, **Uang**, **Snack**, atau **Boneka**.
4. Ketuk satu kartu produk. Layar **Detail Produk** tampil.
5. Baca harga, badge **Stok tersedia**, dan deskripsi produk.
6. Ketuk ukuran yang diinginkan (S, M, L, XL, atau XXL sesuai yang tersedia). Harga dan stok berubah mengikuti ukuran.
7. Atur **Jumlah** dengan tombol − dan +. Tombol + berhenti saat jumlah mencapai stok.
8. Cek **Total Harga**.
9. Ketuk **Masukkan ke Keranjang**, atau ketuk **Pesan Sekarang** untuk langsung ke Checkout (4.3).
10. Setelah memilih **Masukkan ke Keranjang**, muncul popup "Sudah Dimasukkan". Ketuk **Lihat Keranjang** atau **Tutup**.

**Apa yang terlihat:** kartu produk dalam dua kolom dengan harga terendah dari varian. Harga di Katalog adalah harga termurah; harga pasti ada di Detail Produk sesuai ukuran. Katalog dimuat ulang setiap kali kamu kembali ke halaman ini.

**Bila gagal:**
- "Belum ada produk yang tersedia." — katalog masih kosong.
- "Produk tidak ditemukan." — kata kunci/kategori tidak cocok; hapus pencarian atau pilih **Semua**.
- "Produk gagal dimuat. …" dengan tombol **Coba Lagi** — periksa internet, lalu ketuk **Coba Lagi**.
- Alert "Gagal Memuat Produk" di Detail Produk — kembali ke Katalog dan buka produk lagi.
- Ukuran tampak redup — stok ukuran itu habis; tombol **Masukkan ke Keranjang** dan **Pesan Sekarang** menjadi redup dan tidak merespons. Pilih ukuran lain.

![Halaman Katalog](screenshot/05-katalog.jpeg)

![Halaman Detail Produk](screenshot/06-detail-produk.jpeg)

![Popup Sudah Dimasukkan](screenshot/07-popup-dimasukkan.jpeg)

### 4.3 Keranjang & Checkout (Transfer Manual)

**Tujuan:** memilih produk yang akan dibeli, mengatur jadwal pengambilan di toko, dan mengirim pesanan beserta bukti transfer.  
**Prasyarat:** sudah masuk; ada produk di keranjang atau memakai **Pesan Sekarang**; **Nama dan Nomor HP di Profil sudah terisi (nomor 10–15 digit)**.

#### Keranjang

1. Ketuk ikon keranjang di kanan atas Katalog, atau ketuk **Lihat Keranjang** pada popup. Layar **Keranjang Saya** tampil.
2. Centang produk yang ingin dipesan, atau ketuk **Pilih Semua**. Produk yang baru dimasukkan **belum tercentang**.
3. Ubah jumlah dengan tombol − dan + pada kartu produk (minimal 1, maksimal 99).
4. Untuk menghapus, ketuk ikon tempat sampah, lalu ketuk **Hapus** pada "Hapus dari Keranjang" (**Batal** untuk membatalkan).
5. Cek **Total Harga** dan "N buket dipilih" di bagian bawah.
6. Ketuk **Checkout →**. Tombol ini abu-abu dan tidak bisa diketuk selama belum ada produk tercentang.

**Apa yang terlihat:** bila keranjang kosong tampil "Keranjang Anda kosong" dengan tombol **Belanja Sekarang** (menuju Katalog). Popup "Batas Jumlah" muncul bila jumlah dikurangi di bawah 1 atau ditambah di atas 99.

> Keranjang hanya tersimpan selama aplikasi terbuka. Bila aplikasi ditutup penuh, isi keranjang hilang. 

#### Checkout

1. Pada layar **Checkout**, periksa **Data Pemesan** (nama dan No. HP tampil otomatis dengan badge "Dari akun"; tidak bisa diubah di sini).
2. Periksa **Ringkasan Pesanan** (produk, jumlah, total).
3. (Opsional) Ketuk **Nonaktif** pada **Tambah Kartu Ucapan** agar berubah menjadi **Aktif**.
4. Bila kartu ucapan aktif, isi **Nama Penerima**.
5. Bila kartu ucapan aktif, isi **Pesan Ucapan**.
6. Ketuk **Tanggal Pengambilan**, lalu ketuk tanggal pada kalender (tombol **Hari ini** memilih tanggal hari ini).
7. Ketuk **Jam Pengambilan**, lalu pilih jam dari daftar (08.00–21.00).
8. Pilih metode pembayaran: **DANA**, **GoPay**, atau **SeaBank**. Nomor tujuan transfer tampil di bawahnya.
9. Lakukan transfer ke nomor tersebut di aplikasi pembayaran kamu.
10. Kembali ke aplikasi, ketuk **Pilih Gambar**, lalu pilih foto bukti transfer dari galeri.
11. Periksa pratinjau gambar. Ketuk **Hapus gambar** bila salah pilih.
12. Ketuk **Buat Pesanan**.

**Apa yang terlihat:** tombol berubah menjadi "Menyimpan Pesanan...". Bila berhasil, popup **Pesanan Berhasil!** menampilkan nomor pesanan. Ketuk **Lihat Status Pesanan** (ke Pesanan Saya) atau **Kembali ke Beranda** (ke Katalog). Pesanan baru berstatus "Menunggu Verifikasi" sampai admin memeriksa bukti transfer.

**Bila gagal:** kolom bermasalah diberi garis merah, dan popup **Data Belum Lengkap** menampilkan **satu** pesan pertama yang gagal. Ketuk **Oke, Lengkapi**, perbaiki, lalu ketuk **Buat Pesanan** lagi. Urutan pengecekan:

| Pesan | Tindakan |
| --- | --- |
| Belum ada produk yang dipilih untuk dipesan. | Kembali ke keranjang dan centang produk |
| Data pemesan (nama & no. HP) belum lengkap. Pastikan sudah login dan melengkapi profil. | Lengkapi nama dan nomor HP di Profil > Edit profil |
| Nama penerima kartu ucapan wajib diisi. / Pesan kartu ucapan wajib diisi. | Isi, atau matikan kartu ucapan (Nonaktif) |
| Tanggal pengambilan wajib dipilih. | Pilih tanggal |
| Tanggal pengambilan tidak boleh sebelum hari ini. | Pilih tanggal hari ini atau setelahnya |
| Jam pengambilan wajib dipilih. | Pilih jam |
| Metode pembayaran wajib dipilih. | Pilih DANA, GoPay, atau SeaBank |
| Bukti pembayaran wajib diunggah. | Pilih gambar bukti transfer |
| Izin akses galeri diperlukan untuk mengunggah bukti pembayaran. | Izinkan akses galeri di pengaturan HP |
| File harus berupa gambar (JPG, PNG, atau WEBP). | Pilih file gambar |
| Ukuran file bukti pembayaran maksimal 5 MB. | Pilih gambar yang lebih kecil |
| Nomor HP di profil tidak valid (harus 10–15 digit). Silakan perbarui profil terlebih dahulu. | Perbaiki nomor di Profil > Edit profil |
| Silakan login terlebih dahulu sebelum membuat pesanan. | Masuk dulu |
| Pesanan gagal disimpan. Silakan coba kembali. | Periksa internet dan coba lagi [belum teruji] |

Judul popup selalu "Data Belum Lengkap", termasuk untuk pesan gagal simpan.

![Halaman Keranjang](screenshot/08-keranjang.jpeg)



![Halaman Keranjang](screenshot/08-keranjang-kosong.jpeg)



![Halaman Keranjang](screenshot/08-keranjang-batas-jumlah.jpeg)




![Checkout: data pemesan, ringkasan, jadwal, pembayaran dan bukti transfer](screenshot/09-checkout.jpeg)


![Popup Data Belum Lengkap](screenshot/10-popup-data-belum-lengkap.jpeg)


![Popup Pesanan Berhasil](screenshot/11-popup-pesanan-berhasil.jpeg)

### 4.4 Pesanan Saya & Bantuan

**Tujuan:** memantau status pesanan dan membaca panduan singkat tentang pesanan.  
**Prasyarat:** sudah masuk.

1. Ketuk tab **Pesanan** di bilah bawah. Layar **Pesanan Saya** tampil. (Setelah checkout, kamu juga bisa ke sini lewat **Lihat Status Pesanan**.)
2. Ketuk filter **Semua**, **Aktif**, atau **Selesai** (angka di kurung adalah jumlah pesanan).
3. Ketuk **Lihat detail** pada kartu pesanan. Ketuk **Tutup detail** untuk menutup.
4. Baca baris **Pembayaran** dan **Pengerjaan** pada kartu.
5. Untuk membuka **Bantuan**, buka Profil lalu ketuk **Ada yang bisa kami bantu?**
6. Pada **Bantuan**, baca topik **Melihat status pesanan**, **Mengubah pesanan**, dan **Jadwal pengambilan**.
7. Ketuk **Lihat pesanan saya** untuk kembali ke daftar pesanan.

**Apa yang terlihat:** tiap kartu memuat nomor pesanan, foto dan nama produk (bila lebih dari satu: "+ N produk lainnya"), total harga, dan "Jadwal ambil: Pengambilan langsung di toko". Tanggal dan jam yang kamu pilih saat checkout tampil di baris catatan di bawah status. Status pesanan: Menunggu Pembayaran, Menunggu Verifikasi, Sedang Diproses, Dikirim, Selesai, atau Dibatalkan. Filter **Aktif** berisi semua pesanan yang belum "Selesai". Daftar dimuat saat halaman dibuka; buka ulang halaman untuk melihat status terbaru.

Layar Bantuan juga menyatakan: kontak toko belum tersedia di aplikasi; untuk bantuan lebih lanjut hubungi admin toko langsung. Perubahan pesanan mungkin tidak bisa dilakukan setelah buket mulai dibuat.

**Bila gagal:**
- "Belum ada pesanan" — kamu belum membuat pesanan (atau filter yang dipilih kosong).
- Alert "Gagal Memuat Pesanan" — periksa internet, lalu buka ulang halaman.

![Halaman Pesanan Saya](screenshot/12-pesanan.jpeg)


![Detail pesanan terbuka](screenshot/13-pesanan-detail.jpeg)


![Halaman Bantuan](screenshot/14-bantuan.jpeg)


### 4.5 Profil & Keamanan Akun

**Tujuan:** melihat dan memperbarui nama serta nomor telepon, melihat informasi keamanan akun, dan keluar dari akun.  
**Prasyarat:** sudah masuk.

#### Edit profil

1. Ketuk tab **Profil** di bilah bawah. Layar **Profil** tampil.
2. Ketuk **Edit profil**. Popup "Edit profil" tampil.
3. Ubah **Nama lengkap**.
4. Ubah **Nomor telepon** (10–15 digit agar bisa dipakai checkout).
5. Ketuk **Simpan**. Ketuk **Batal** untuk membatalkan.

**Apa yang terlihat:** popup tertutup dan muncul "Profil berhasil diperbarui." Email tampil sebagai teks (tidak bisa diubah).

**Bila gagal:** "Nama lengkap wajib diisi." atau "Nomor telepon wajib diisi." muncul di bawah kolom yang kosong. Alert "Gagal menyimpan profil" muncul bila penyimpanan gagal — periksa internet dan ulangi.

#### Keamanan akun

1. Pada Profil, ketuk **Keamanan akun**.
2. Baca informasi tentang Email akun, Kata sandi, dan Privasi akun. Halaman ini hanya informasi; tidak ada tombol ubah password.
3. Ketuk panah kembali untuk ke Profil.

#### Keluar dari akun

1. Pada Profil, ketuk **Keluar dari akun**.
2. Pada "Yakin ingin keluar dari akun?", ketuk **Ya, Keluar** (atau **Batal**).

**Apa yang terlihat:** tombol berubah menjadi "Keluar...", lalu kamu kembali ke layar masuk. Alert "Gagal keluar" muncul bila gagal; ulangi.

![Halaman Profil](screenshot/15-profil.jpeg)


![Popup Edit profil](screenshot/16-edit-profil.jpeg)


![Konfirmasi Keluar](screenshot/17-logout-konfirmasi.jpeg)


### 4.6 Asisten Buket (Chatbot)

**Tujuan:** bertanya rekomendasi buket sesuai momen dan budget, serta informasi singkat tentang custom, pembayaran, dan jadwal pengambilan.  
**Prasyarat:** sudah masuk; kartu rekomendasi memakai data katalog dari internet.

1. Di Katalog, ketuk tombol bulat chatbot di pojok kanan bawah. Layar **Asisten Buket** (*ra_scrafts.id • Konsultasi Cepat*) tampil dengan sapaan pembuka.
2. Ketuk salah satu saran cepat (**Harga buket budget 200 ribu**, **Rekomendasi buket budget 100 ribu**, **Cara pembayaran apa saja?**, atau **Jadwal pengambilan di toko**), atau ketik pertanyaan di kolom **Tanya rekomendasi buket...**.
3. Ketuk tombol kirim (ikon pesawat kertas), atau tombol kirim di keyboard.
4. Baca balasan asisten.
5. Ketuk kartu rekomendasi (nama, ukuran, harga) untuk membuka **Detail Produk**.
6. Ketuk panah kembali di kiri atas untuk kembali ke layar sebelumnya.

**Apa yang terlihat:** balasan muncul langsung, tanpa menunggu. Asisten mengenali kata kunci pada pertanyaanmu, bukan percakapan bebas. Topik yang dijawab:
- **Rekomendasi, harga, dan jenis buket** (dengan kartu produk). Budget dikenali dari tulisan seperti "200 ribu", "200rb", atau "1 juta". Momen seperti wisuda, ulang tahun, pacar, anniversary, lamaran, dan pernikahan juga dikenali. Kata "termahal" atau "termurah" menampilkan urutan harga. Menyebut dua kategori (mis. bunga dan boneka) menampilkan perbandingan.
- Cara custom, pembayaran, jadwal pengambilan, estimasi pengerjaan, pengambilan di toko, promo, keluhan, sapaan, ucapan terima kasih, dan pertanyaan "kamu siapa".

Kartu rekomendasi berjumlah maksimal 6 (maksimal 5 untuk termahal, termurah, dan perbandingan). Produk yang sama bisa muncul lebih dari sekali dengan ukuran berbeda. Riwayat obrolan tetap ada saat kamu pindah ke Detail Produk lalu kembali, dan kembali ke sapaan awal bila aplikasi sempat ke latar belakang lalu dibuka lagi.

**Bila gagal:**

| Balasan | Artinya |
| --- | --- |
| Maaf kak, aku khusus bantu seputar buket ra_scrafts.id … | Pertanyaan di luar topik atau kata kuncinya tidak dikenali. Tanyakan soal momen, budget, custom, jadwal ambil, atau pembayaran. |
| Maaf ya kak, buket [nama] belum tersedia di katalog … | Jenis buket itu tidak ada. Kategori yang ada: Bunga, Uang, Snack, Boneka. |
| Belum ada buket pas di bawah Rp … | Tidak ada produk dalam budget itu; asisten menampilkan pilihan terdekat. |
| Maaf kak, data produk di katalog belum tersedia saat ini … | Data katalog gagal dimuat atau kosong. Periksa internet, keluar dari layar chatbot, lalu buka lagi (katalog dimuat sekali setiap layar dibuka). [belum teruji] |

Pesan yang dikirim kosong tidak diproses.

> **Batasan versi 1.0.0:**
> - Jawaban tentang **custom** menyebut "kolom catatan pesanan" di Checkout. Kolom itu tidak ada di versi ini; untuk pesan khusus gunakan **Kartu Ucapan** atau hubungi admin toko.
> - Asisten **tidak meneruskan keluhan** ke admin. Untuk keluhan, hubungi admin toko langsung.

![Halaman Asisten Buket](screenshot/18-chatbot.jpeg)

## 5. Troubleshooting

> Kolom "Perbaikan" disusun dari perilaku kode. Hapus tanda "belum teruji"
> hanya setelah kamu mencobanya di HP.

| Gejala | Penyebab yang paling mungkin | Perbaikan |
| --- | --- | --- |
| "Email atau password salah." saat masuk | Salah ketik atau akun belum terdaftar | Periksa email dan password; bila belum punya akun, ketuk **Daftar** |
| "Email belum dikonfirmasi." | Tautan konfirmasi di email belum diklik | Buka email konfirmasi (cek spam), ketuk tautannya, masuk lagi (belum teruji) |
| "Email ini sudah terdaftar…" saat daftar | Email sudah dipakai | Ketuk **Masuk** dan gunakan akun itu |
| "Tidak dapat terhubung ke server…" | Internet terputus | Periksa koneksi, ulangi (belum teruji) |
| Masuk dengan Google gagal / kembali ke layar masuk | Proses Google tidak kembali ke aplikasi | Ulangi; atau masuk dengan email dan password (belum teruji) |
| "Produk gagal dimuat…" di Katalog | Internet bermasalah atau data produk gagal diambil | Ketuk **Coba Lagi** (belum teruji) |
| Tombol keranjang/pesan di Detail Produk redup dan tidak merespons | Stok ukuran terpilih habis | Pilih ukuran lain (belum teruji) |
| Tombol **Checkout →** abu-abu | Belum ada produk tercentang | Centang produk di keranjang (belum teruji) |
| Keranjang kosong setelah aplikasi dibuka lagi | Keranjang tidak tersimpan setelah aplikasi ditutup | Pilih ulang produk dari Katalog (belum teruji) |
| "Data pemesan (nama & no. HP) belum lengkap…" | Nomor HP dikosongkan saat daftar | Profil > Edit profil, isi nomor telepon (belum teruji) |
| "Nomor HP di profil tidak valid (harus 10–15 digit)…" | Nomor terlalu pendek/panjang | Perbaiki nomor di Edit profil (belum teruji) |
| "Tanggal pengambilan tidak boleh sebelum hari ini." | Tanggal lampau terpilih | Pilih tanggal hari ini atau setelahnya (belum teruji) |
| "Ukuran file bukti pembayaran maksimal 5 MB." / "File harus berupa gambar…" | Bukti terlalu besar atau bukan gambar | Pilih gambar lain yang lebih kecil (belum teruji) |
| "Izin akses galeri diperlukan…" | Izin galeri ditolak | Izinkan akses foto di pengaturan HP, ulangi (belum teruji) |
| "Pesanan gagal disimpan…" | Internet putus saat mengirim atau gagal simpan | Cek internet, lalu ketuk **Buat Pesanan** lagi; cek di Pesanan Saya agar tidak membuat pesanan ganda (belum teruji) |
| Alert "Gagal Memuat Pesanan" | Internet atau database bermasalah | Periksa internet, buka ulang halaman (belum teruji) |
| Asisten membalas "data produk di katalog belum tersedia" | Data katalog gagal dimuat saat layar chatbot dibuka | Periksa internet, keluar dari chatbot lalu buka lagi (belum teruji) |
| Asisten membalas "aku khusus bantu seputar buket" | Pertanyaan di luar topik atau kata kunci tidak dikenali | Tanyakan soal momen, budget, custom, jadwal ambil, atau pembayaran |

## 6. FAQ

**Apakah aplikasi butuh internet?**  
Ya untuk masuk, memuat katalog, membuat pesanan, mengunggah bukti transfer, dan melihat pesanan. Isi keranjang disimpan di memori aplikasi selama aplikasi terbuka. Asisten Buket menjawab berdasarkan kata kunci di perangkat, tetapi kartu rekomendasi butuh data katalog dari internet (dimuat saat layar chatbot dibuka). Tanpa internet, pertanyaan harga atau rekomendasi dijawab bahwa data produk belum tersedia. [verifikasi di HP]

**Apakah Asisten Buket meneruskan keluhan ke admin?**  
Tidak. Asisten hanya membalas di layar chat. Untuk keluhan atau perubahan pesanan, hubungi admin toko langsung.

**Bagaimana cara membayar?**  
Transfer manual ke DANA, GoPay, atau SeaBank. Nomor tujuan tampil di layar Checkout setelah kamu memilih metodenya. Unggah bukti transfer saat membuat pesanan. Admin memverifikasi buktinya.

**Bagaimana jadwal pengambilan?**  
Pesanan diambil langsung di toko. Pilih tanggal dan jam (08.00–21.00) saat checkout.

**Bagaimana mengubah pesanan yang sudah dibuat?**  
Hubungi admin toko secepatnya. Perubahan mungkin tidak bisa dilakukan setelah buket mulai dibuat. Kontak toko belum tersedia di dalam aplikasi.

**Bagaimana jika lupa password?**  
Pada versi 1.0.0 belum tersedia fitur lupa password atau reset kata sandi langsung di layar masuk maupun di dalam aplikasi. Jika lupa password, silakan hubungi admin toko secara langsung atau periksa kembali email dan password yang digunakan saat mendaftar.

**Di mana data pesanan dan bukti transfer disimpan?**  
Di server (Supabase). Aplikasi tidak menampilkan password dalam bentuk apa pun.


## 7. Changelog

| Versi | Tanggal | Perubahan |
| --- | --- | --- |
| 1.0.0 | 10 Desember 2026 | Build APK pertama yang diuji di HP Android: alur pelanggan (daftar, masuk, katalog, keranjang, checkout transfer manual, pesanan, profil, bantuan) dan Asisten Buket |

> Aturan: setiap build baru (naik versi) wajib memeriksa ulang panduan ini —
> langkah, screenshot, dan changelog diperbarui bersamaan dengan rilis.

---







### 8. PANDUAN ADMIN

**Navigasi utama admin:** bilah di bagian bawah layar memiliki empat tab: **Beranda**, **Pesanan**, **Produk**, dan **Akun**.

### 8.1 Beranda Admin (Dashboard)

**Tujuan:** melihat ringkasan jumlah produk, pesanan masuk, pesanan menunggu verifikasi, pesanan sedang diproses, serta daftar pesanan terbaru.  
**Prasyarat:** masuk sebagai akun Admin; koneksi internet aktif.

1. Buka tab **Beranda** (**ra_scrafts.id Admin**).
2. Periksa empat kartu ringkasan: **Jumlah Produk**, **Pesanan Masuk**, **Menunggu Verifikasi**, dan **Sedang Diproses**.
3. Gulir ke bagian **Pesanan Terbaru** (ketuk **Lihat semua** / **Tutup** bila pesanan lebih dari 3).

**Apa yang terlihat:** nilai ringkasan per kategori dan kartu pesanan terbaru (nama pelanggan, produk, tanggal, foto, dan status).  
**Bila gagal:** indikator memuat tampil saat data diambil, atau teks *"Belum ada pesanan terbaru dari user."* bila belum ada pesanan.

![Beranda Admin](screenshot/19-admin-beranda.jpeg)

### 8.2 Kelola Pesanan Masuk

**Tujuan:** memantau seluruh pesanan masuk beserta status, item pesanan, tanggal pesanan, dan catatan pesanan.  
**Prasyarat:** masuk sebagai akun Admin; koneksi internet aktif.

1. Ketuk tab **Pesanan** (atau pilih menu **Kelola Pesanan Masuk**).
2. Ketuk *dropdown* filter status (**Semua Status**, **Menunggu Pembayaran**, **Menunggu Verifikasi**, **Diproses**, **Siap Diambil**, **Selesai**, **Dibatalkan**) untuk menyaring pesanan.
3. Periksa nomor pesanan, nama pelanggan, badge status, daftar produk & ukuran, jumlah item & total harga, tanggal pesanan, serta **Catatan Pesanan**.

**Apa yang terlihat:** daftar kartu pesanan terperbarui otomatis saat ada perubahan data pesanan/item.  
**Bila gagal:** tampil teks kosong jika tidak ada pesanan/sesuai filter, atau alert *"Gagal Memuat Pesanan"* bila gagal memuat data.

![Kelola Pesanan Admin](screenshot/20-admin-kelola-pesanan.jpeg)

### 8.3 Kelola Koleksi Buket (Produk & Varian)

**Tujuan:** menambah produk buket baru, mengubah data/varian ukuran (`S`, `M`, `XL`), atau menghapus produk.  
**Prasyarat:** masuk sebagai akun Admin; izin galeri aktif jika memilih foto dari perangkat (maksimal 5 MB).

#### Tambah atau Edit Buket

1. Ketuk tab **Produk** (**Koleksi Buket**), lalu ketuk **Tambah Buket Baru** (atau ketuk ikon edit pada kartu produk untuk **Edit Buket**).
2. Ketuk **Pilih Foto dari Galeri** bila ingin memilih foto produk.
3. Isi **Nama Buket** (wajib, 3–100 karakter, mengandung huruf, tidak duplikat), pilih **Kategori** (**Buket Uang**, **Buket Bunga**, **Buket Boneka**, **Buket Snack**), dan isi **Deskripsi** (opsional, maksimal 500 karakter).
4. Isi **Harga (Rp)** dan **Stok** minimal satu ukuran (**S**, **M**, atau **XL**).
5. Ketuk **Simpan Buket**.

#### Hapus Buket

1. Ketuk ikon tempat sampah pada kartu produk.
2. Pada modal **Hapus Produk**, ketuk **Hapus** (atau **Batal**).

**Apa yang terlihat:** modal **Berhasil** muncul dan daftar **Koleksi Buket** diperbarui.  
**Bila gagal:** kolom bermasalah diberi garis merah beserta pesan validasi/modal **Peringatan**, atau modal **Gagal Menyimpan** / **Gagal Menghapus** bila proses gagal.

![Kelola Produk Admin](screenshot/21-admin-produk.jpeg)

![Tambah/Edit Buket](screenshot/22-admin-tambah-produk.jpeg)

![Modal Hapus Buket](screenshot/23-admin-hapus-produk.jpeg)


### 8.4 Verifikasi Pembayaran

**Tujuan:** memeriksa bukti transfer pesanan berstatus *Menunggu Verifikasi* dan menyimpan keputusan verifikasi.  
**Prasyarat:** masuk sebagai akun Admin; koneksi internet aktif.

1. Buka halaman **Verifikasi Pembayaran** (**Menunggu verifikasi**).
2. Periksa nomor pesanan, nama pelanggan, nominal transfer, waktu pesan/transfer, serta **Lihat bukti pembayaran**.
3. Pilih status verifikasi: **Valid**, **Diperbaiki**, atau **Ditolak**.
4. Bila memilih **Diperbaiki** atau **Ditolak**, isi **Keterangan / Alasan** (wajib).
5. Ketuk **Simpan & Proses Keputusan**.

**Apa yang terlihat:** status pesanan diperbarui (**Valid** → *Diproses* / *Sedang Diproses*, **Diperbaiki** → *Menunggu Pembayaran*, **Ditolak** → *Dibatalkan*), catatan ditambahkan bila diisi, dan modal **Berhasil** muncul.  
**Bila gagal:** modal **Perhatian** tampil jika alasan *Diperbaiki*/*Ditolak* kosong, atau modal **Gagal** bila gagal menyimpan.

![Verifikasi Pembayaran Admin](screenshot/24-admin-verifikasi.jpeg)

### 8.5 Update Progres Pesanan

**Tujuan:** memperbarui progres pesanan aktif (`diproses`, `siap_diambil`, `selesai`).  
**Prasyarat:** masuk sebagai akun Admin; koneksi internet aktif.

1. Buka halaman **Progres pesanan**.
2. Pada kartu pesanan aktif, ketuk salah satu *chip* status: **Sedang Dibuat**, **Siap Diambil**, atau **Selesai**.

**Apa yang terlihat:** *chip* status terpilih aktif dan status pesanan langsung diperbarui.  
**Bila gagal:** muncul alert *"Gagal"* bila gagal memuat atau memperbarui status.

![Update Progres Pesanan Admin](screenshot/25-admin-status.jpeg)

### 8.6 Profil & Logout Admin

**Tujuan:** melihat profil admin, mengakses pintasan menu admin, dan keluar dari mode admin.  
**Prasyarat:** sudah masuk sebagai akun Admin.

1. Ketuk tab **Akun** atau ikon profil di pojok kanan atas untuk membuka **Profil Admin**.
2. Gunakan pintasan **Akses Cepat Admin** bila ingin berpindah ke **Kelola Pesanan Masuk**, **Kelola Koleksi Buket**, **Verifikasi Pembayaran**, atau **Update Progres Buket**.
3. Ketuk **Keluar dari Mode Admin**, lalu pilih **Keluar** pada modal **Konfirmasi Logout** (atau **Batal**).

**Apa yang terlihat:** status akun terhubung tampil pada kartu profil, dan setelah keluar aplikasi kembali ke halaman masuk (`/login`).  
**Bila gagal:** jika gagal keluar, tampil modal **Gagal Logout** beserta pesan error.

![Profil Admin](screenshot/27-admin-profil.jpeg)

![Konfirmasi Logout Admin](screenshot/28-admin-logout.jpeg)
```[cite: 3]
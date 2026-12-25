# Sistem Agen Tiket (`db_agen_tiket`)

Proyek Akhir Mata Kuliah **Desain Web** berbasis **HTML5, CSS3, Bootstrap 5, dan JavaScript** yang dikembangkan langsung berdasarkan rancangan dan data **Laporan Proyek Akhir Part 2 Sistem Basis Data (Agen Tiket)**.

- **Perguruan Tinggi**: Universitas PGRI Semarang
- **Fakultas / Program Studi**: Fakultas Teknik dan Informatika / Informatika
- **Tahun Akademik**: 2026/2027
- **Dosen Pengampu SBD**: Nur Latifah Dwi Mutiara Sari, S.Kom., M.Kom.

---

## Anggota Kelompok

| No | Peran | Nama Lengkap | NIM |
|---:|---|---|---|
| 1 | Anggota 1 – Struktur & Tampilan Website | Firman Andika Putra | 25670050 |
| 2 | Anggota 2 – Fitur & Interaksi Website | Arnanza Amirul Khafi | 25670069 |

---

## Kaitan dengan Proyek Sistem Basis Data (`db_agen_tiket`)

Data simulasi pada website ini (`js/data.js`) disusun mengikuti **6 tabel relasional 3NF** dan data awal persis seperti pada laporan SBD:

1. **`agen`** — `id_agen (PK)`, `nama_agen`, `alamat`, `no_telepon` (Agen Semarang, Agen Tembalang, Agen Ungaran).
2. **`pelanggan`** — `id_pelanggan (PK)`, `nama_pelanggan`, `no_telepon`, `email` (Andi Saputra, Budi Santoso, Citra Lestari, Dewi Anggraini, Eko Prasetyo).
3. **`jadwal`** — `id_jadwal (PK)`, `jenis_transportasi` (`Bus`, `Kereta`, `Travel`), `asal`, `tujuan`, `tanggal_berangkat`, `jam_berangkat`, `harga`.
4. **`pesanan`** — `id_pesanan (PK)`, `tanggal_pesanan`, `jumlah_tiket`, `status_pesanan` (`Menunggu`, `Diproses`, `Lunas`, `Dibatalkan`), `id_agen (FK)`, `id_pelanggan (FK)`, `id_jadwal (FK)`, `id_tiket (FK)`.
5. **`tiket`** — `id_tiket (PK)`, `kode_tiket (UNIQUE)`, `nomor_kursi`, `id_pesanan (FK)`.
6. **`pembayaran`** — `id_pembayaran (PK)`, `tanggal_pembayaran`, `metode_pembayaran`, `total_bayar`, `status_pembayaran` (`Menunggu`, `Berhasil`, `Dibatalkan`), `id_pesanan (FK; UNIQUE)`.

> **Catatan Simulasi Front-End:** Karena proyek Desain Web berfokus pada front-end, seluruh operasi CRUD, relasi JOIN (`v_detail_pesanan`), dan agregasi laporan disimulasikan di sisi browser menggunakan **JavaScript + `localStorage`**. Klik tombol **Reset Data Demo** di bagian footer kapan saja untuk mengembalikan seluruh 6 tabel ke data awal laporan SBD.

---

## Halaman & Fitur Interaktif

1. **Beranda (`index.html`)** — Ringkasan KPI 6 tabel (`agen`, `pelanggan`, `jadwal`, `pesanan`, `tiket`, total `pembayaran` berhasil), daftar 5 jadwal dengan label kategori harga (`CASE WHEN`: Mahal / Menengah / Ekonomis), serta penjelasan relasi ERD.
2. **Data Master (`master.html`)** — 3 tab: **Agen**, **Pelanggan**, dan **Jadwal** lengkap dengan pencarian langsung (*live search*), filter `jenis_transportasi`, ubah data (modal tervalidasi), dan hapus data.
3. **Data Transaksi (`transaksi.html`)** — 3 tab: **Pesanan** (hasil JOIN 4 tabel seperti `v_detail_pesanan`), **Tiket** (`TKT-001` s.d. `TKT-007`), dan **Pembayaran**. Dilengkapi modal detail **E-Ticket** siap cetak dan ubah status pesanan/pembayaran.
4. **Formulir Input (`formulir.html`)** — 4 formulir tervalidasi (HTML5 + Bootstrap 5 + JS): **Pesanan Baru** (otomatis menerbitkan baris `tiket` & catatan `pembayaran` 1:1), **Tambah Agen**, **Tambah Pelanggan**, dan **Tambah Jadwal**.
5. **Laporan & Informasi (`laporan.html`)** — Ringkasan fungsi agregat (`COUNT`, `AVG`, `MIN`, `MAX`, `SUM`), visualisasi `GROUP BY status_pesanan` dan `GROUP BY metode_pembayaran`, tabel `v_detail_pesanan`, filter status, dan tombol **Cetak Laporan**.

---

## Pembagian Tugas Kelompok

### Firman Andika Putra (25670050) — Struktur & Tampilan Website
- Membuat struktur halaman semantik HTML5 pada `index.html`, `master.html`, `transaksi.html`, `formulir.html`, dan `laporan.html`.
- Menyusun navigasi responsif, kartu KPI, tab, tabel, dan footer yang konsisten.
- Mendesain tampilan menggunakan CSS3 (`css/style.css`), komponen Bootstrap 5, dan ilustrasi vektor SVG (`assets/`).
- Memastikan responsivitas pada layar laptop maupun smartphone.

### Arnanza Amirul Khafi (25670069) — Fitur & Interaksi Website
- Membuat 4 formulir input lengkap beserta validasi HTML5 & JavaScript (`formulir.html` dan modal edit).
- Mengimplementasikan simulasi 6 tabel relasional `localStorage` (`js/data.js`), relasi JOIN, CRUD, pencarian/filter, penerbitan tiket otomatis, dan cetak laporan/e-ticket (`js/app.js`).
- Menguji seluruh interaksi tombol, navigasi, dan integrasi akhir halaman.

---

## Cara Menjalankan Website & Upload ke GitHub

1. Ekstrak file `ProyekDesainWeb_Kelompok_AgenTiket.zip`.
2. Buka `index.html` di browser modern (Google Chrome / Edge / Firefox) dengan koneksi internet untuk memuat Bootstrap 5, Bootstrap Icons, dan Google Fonts.
3. Untuk upload ke GitHub, buat repository publik (misalnya `ProyekDesainWeb-AgenTiket`), unggah seluruh file beserta folder `assets/`, `css/`, `js/`, `screenshots/`, dan `README.md`.

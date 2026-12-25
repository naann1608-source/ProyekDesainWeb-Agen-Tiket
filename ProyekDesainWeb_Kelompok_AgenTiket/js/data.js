/**
 * Sistem Agen Tiket (db_agen_tiket) - Seed Data & localStorage Manager
 * Seluruh 6 tabel dan isi data awal diselaraskan persis dengan
 * Laporan Proyek Akhir Part 2 Sistem Basis Data:
 * - Firman Andika Putra (25670050)
 * - Arnanza Amirul Khafi (25670069)
 * Program Studi Informatika, Universitas PGRI Semarang
 */

const STORAGE_KEYS = {
  agen: "db_agen_tiket_agen_v2",
  pelanggan: "db_agen_tiket_pelanggan_v2",
  jadwal: "db_agen_tiket_jadwal_v2",
  pesanan: "db_agen_tiket_pesanan_v2",
  tiket: "db_agen_tiket_tiket_v2",
  pembayaran: "db_agen_tiket_pembayaran_v2",
};

// Tabel 1: agen (id_agen, nama_agen, alamat, no_telepon)
const SEED_AGEN = [
  { id_agen: 1, nama_agen: "Agen Semarang", alamat: "Jl. Pemuda, Semarang", no_telepon: "081234560001" },
  { id_agen: 2, nama_agen: "Agen Tembalang", alamat: "Jl. Banjarsari, Semarang", no_telepon: "081234560002" },
  { id_agen: 3, nama_agen: "Agen Ungaran", alamat: "Jl. Diponegoro, Ungaran", no_telepon: "081234560003" },
];

// Tabel 2: pelanggan (id_pelanggan, nama_pelanggan, no_telepon, email)
const SEED_PELANGGAN = [
  { id_pelanggan: 1, nama_pelanggan: "Andi Saputra", no_telepon: "081300000001", email: "andi@email.com" },
  { id_pelanggan: 2, nama_pelanggan: "Budi Santoso", no_telepon: "081300000002", email: "budi@email.com" },
  { id_pelanggan: 3, nama_pelanggan: "Citra Lestari", no_telepon: "081300000003", email: "citra@email.com" },
  { id_pelanggan: 4, nama_pelanggan: "Dewi Anggraini", no_telepon: "081300000004", email: "dewi@email.com" },
  { id_pelanggan: 5, nama_pelanggan: "Eko Prasetyo", no_telepon: "081300000005", email: "eko@email.com" },
];

// Tabel 3: jadwal (id_jadwal, jenis_transportasi, asal, tujuan, tanggal_berangkat, jam_berangkat, harga)
const SEED_JADWAL = [
  { id_jadwal: 1, jenis_transportasi: "Bus", asal: "Semarang", tujuan: "Jakarta", tanggal_berangkat: "2026-12-20", jam_berangkat: "08:00:00", harga: 180000 },
  { id_jadwal: 2, jenis_transportasi: "Kereta", asal: "Semarang", tujuan: "Surabaya", tanggal_berangkat: "2026-12-21", jam_berangkat: "09:30:00", harga: 220000 },
  { id_jadwal: 3, jenis_transportasi: "Bus", asal: "Semarang", tujuan: "Yogyakarta", tanggal_berangkat: "2026-12-22", jam_berangkat: "07:00:00", harga: 90000 },
  { id_jadwal: 4, jenis_transportasi: "Travel", asal: "Semarang", tujuan: "Bandung", tanggal_berangkat: "2026-12-23", jam_berangkat: "19:00:00", harga: 250000 },
  { id_jadwal: 5, jenis_transportasi: "Kereta", asal: "Semarang", tujuan: "Solo", tanggal_berangkat: "2026-12-24", jam_berangkat: "10:00:00", harga: 75000 },
];

// Tabel 4: pesanan (id_pesanan, tanggal_pesanan, jumlah_tiket, status_pesanan, id_agen, id_pelanggan, id_jadwal, id_tiket)
const SEED_PESANAN = [
  { id_pesanan: 1, tanggal_pesanan: "2026-12-10", jumlah_tiket: 2, status_pesanan: "Menunggu", id_agen: 1, id_pelanggan: 1, id_jadwal: 1, id_tiket: 1 },
  { id_pesanan: 2, tanggal_pesanan: "2026-12-10", jumlah_tiket: 1, status_pesanan: "Lunas", id_agen: 2, id_pelanggan: 2, id_jadwal: 2, id_tiket: 3 },
  { id_pesanan: 3, tanggal_pesanan: "2026-12-11", jumlah_tiket: 1, status_pesanan: "Diproses", id_agen: 1, id_pelanggan: 3, id_jadwal: 3, id_tiket: 4 },
  { id_pesanan: 4, tanggal_pesanan: "2026-12-11", jumlah_tiket: 2, status_pesanan: "Lunas", id_agen: 3, id_pelanggan: 4, id_jadwal: 4, id_tiket: 5 },
  { id_pesanan: 5, tanggal_pesanan: "2026-12-12", jumlah_tiket: 1, status_pesanan: "Menunggu", id_agen: 2, id_pelanggan: 5, id_jadwal: 5, id_tiket: 7 },
];

// Tabel 5: tiket (id_tiket, kode_tiket, nomor_kursi, id_pesanan)
const SEED_TIKET = [
  { id_tiket: 1, kode_tiket: "TKT-001", nomor_kursi: "A1", id_pesanan: 1 },
  { id_tiket: 2, kode_tiket: "TKT-002", nomor_kursi: "A2", id_pesanan: 1 },
  { id_tiket: 3, kode_tiket: "TKT-003", nomor_kursi: "B1", id_pesanan: 2 },
  { id_tiket: 4, kode_tiket: "TKT-004", nomor_kursi: "C1", id_pesanan: 3 },
  { id_tiket: 5, kode_tiket: "TKT-005", nomor_kursi: "D1", id_pesanan: 4 },
  { id_tiket: 6, kode_tiket: "TKT-006", nomor_kursi: "D2", id_pesanan: 4 },
  { id_tiket: 7, kode_tiket: "TKT-007", nomor_kursi: "E1", id_pesanan: 5 },
];

// Tabel 6: pembayaran (id_pembayaran, tanggal_pembayaran, metode_pembayaran, total_bayar, status_pembayaran, id_pesanan UNIQUE)
const SEED_PEMBAYARAN = [
  { id_pembayaran: 1, tanggal_pembayaran: "2026-12-10", metode_pembayaran: "Transfer Bank", total_bayar: 360000, status_pembayaran: "Menunggu", id_pesanan: 1 },
  { id_pembayaran: 2, tanggal_pembayaran: "2026-12-10", metode_pembayaran: "QRIS", total_bayar: 220000, status_pembayaran: "Berhasil", id_pesanan: 2 },
  { id_pembayaran: 3, tanggal_pembayaran: "2026-12-11", metode_pembayaran: "Tunai", total_bayar: 90000, status_pembayaran: "Menunggu", id_pesanan: 3 },
  { id_pembayaran: 4, tanggal_pembayaran: "2026-12-11", metode_pembayaran: "Transfer Bank", total_bayar: 500000, status_pembayaran: "Berhasil", id_pesanan: 4 },
  { id_pembayaran: 5, tanggal_pembayaran: "2026-12-12", metode_pembayaran: "QRIS", total_bayar: 75000, status_pembayaran: "Menunggu", id_pesanan: 5 },
];

function getList(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return structuredClone(fallback);
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error("Gagal membaca localStorage:", err);
    return structuredClone(fallback);
  }
}

function saveList(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

const getAgen = () => getList(STORAGE_KEYS.agen, SEED_AGEN);
const saveAgen = (d) => saveList(STORAGE_KEYS.agen, d);

const getPelanggan = () => getList(STORAGE_KEYS.pelanggan, SEED_PELANGGAN);
const savePelanggan = (d) => saveList(STORAGE_KEYS.pelanggan, d);

const getJadwal = () => getList(STORAGE_KEYS.jadwal, SEED_JADWAL);
const saveJadwal = (d) => saveList(STORAGE_KEYS.jadwal, d);

const getPesanan = () => getList(STORAGE_KEYS.pesanan, SEED_PESANAN);
const savePesanan = (d) => saveList(STORAGE_KEYS.pesanan, d);

const getTiket = () => getList(STORAGE_KEYS.tiket, SEED_TIKET);
const saveTiket = (d) => saveList(STORAGE_KEYS.tiket, d);

const getPembayaran = () => getList(STORAGE_KEYS.pembayaran, SEED_PEMBAYARAN);
const savePembayaran = (d) => saveList(STORAGE_KEYS.pembayaran, d);

function resetDemoData() {
  saveAgen(SEED_AGEN);
  savePelanggan(SEED_PELANGGAN);
  saveJadwal(SEED_JADWAL);
  savePesanan(SEED_PESANAN);
  saveTiket(SEED_TIKET);
  savePembayaran(SEED_PEMBAYARAN);
}

function nextAutoId(list, key) {
  if (!list.length) return 1;
  return Math.max(...list.map((item) => Number(item[key]) || 0)) + 1;
}

function nextKodeTiket(tiketList) {
  const nums = tiketList.map((t) => {
    const parts = String(t.kode_tiket || "").split("-");
    return parseInt(parts[1], 10) || 0;
  });
  const next = (nums.length ? Math.max(...nums) : 0) + 1;
  return `TKT-${String(next).padStart(3, "0")}`;
}

function formatRupiah(angka) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(angka) || 0);
}

function formatTanggal(isoDate) {
  if (!isoDate) return "-";
  const d = new Date(isoDate + "T00:00:00");
  if (isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatJam(timeStr) {
  if (!timeStr) return "-";
  return String(timeStr).slice(0, 5);
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text == null ? "" : String(text);
  return div.innerHTML;
}

function getModaBadgeClass(jenis) {
  if (jenis === "Bus") return "badge-bus";
  if (jenis === "Kereta") return "badge-kereta";
  return "badge-travel";
}

function getModaIcon(jenis) {
  if (jenis === "Bus") return "bi-bus-front-fill";
  if (jenis === "Kereta") return "bi-train-front-fill";
  return "bi-car-front-fill";
}

function getStatusBadgeClass(status) {
  if (status === "Lunas" || status === "Berhasil") return "badge-status-lunas";
  if (status === "Diproses") return "badge-status-diproses";
  if (status === "Menunggu") return "badge-status-menunggu";
  return "badge-status-dibatalkan";
}

// Implementasi ekspresi CASE WHEN dari laporan SBD (Gambar 29)
function getKategoriHarga(harga) {
  const h = Number(harga) || 0;
  if (h >= 250000) return { label: "Mahal", cls: "badge-kat-mahal" };
  if (h >= 150000) return { label: "Menengah", cls: "badge-kat-menengah" };
  return { label: "Ekonomis", cls: "badge-kat-ekonomis" };
}

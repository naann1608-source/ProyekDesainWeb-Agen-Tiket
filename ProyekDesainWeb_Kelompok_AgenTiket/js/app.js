/**
 * Sistem Agen Tiket (db_agen_tiket) - Logika Interaksi JavaScript
 * Mensimulasikan relasi 6 tabel (agen, pelanggan, jadwal, pesanan, tiket, pembayaran),
 * JOIN seperti v_detail_pesanan, agregasi laporan, pencarian/filter, dan validasi form.
 */

function showToast(message, type = "success") {
  let container = document.getElementById("tnToastContainer");
  if (!container) {
    container = document.createElement("div");
    container.id = "tnToastContainer";
    container.className = "toast-container position-fixed bottom-0 end-0 p-3 no-print";
    container.style.zIndex = "1080";
    document.body.appendChild(container);
  }
  const bgMap = {
    success: "text-bg-success",
    danger: "text-bg-danger",
    warning: "text-bg-warning",
    info: "text-bg-primary",
  };
  const toastEl = document.createElement("div");
  toastEl.className = `toast align-items-center ${bgMap[type] || bgMap.success} border-0`;
  toastEl.setAttribute("role", "alert");
  toastEl.innerHTML = `
    <div class="d-flex">
      <div class="toast-body fw-medium">${escapeHtml(message)}</div>
      <button type="button" class="btn-close ${type === "warning" ? "" : "btn-close-white"} me-2 m-auto" data-bs-dismiss="toast" aria-label="Tutup"></button>
    </div>`;
  container.appendChild(toastEl);
  const toast = new bootstrap.Toast(toastEl, { delay: 3200 });
  toast.show();
  toastEl.addEventListener("hidden.bs.toast", () => toastEl.remove());
}

document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page;

  document.getElementById("btnResetDemo")?.addEventListener("click", () => {
    if (confirm("Kembalikan seluruh 6 tabel ke data awal laporan SBD?")) {
      resetDemoData();
      showToast("Data simulasi dikembalikan ke data awal db_agen_tiket.", "info");
      setTimeout(() => window.location.reload(), 650);
    }
  });

  if (page === "beranda") initBeranda();
  if (page === "master") initMaster();
  if (page === "transaksi") initTransaksi();
  if (page === "formulir") initFormulir();
  if (page === "laporan") initLaporan();
});

// Helper JOIN 4 tabel seperti v_detail_pesanan di SQL (Gambar 22 & 30)
function getJoinedPesanan() {
  const agenMap = Object.fromEntries(getAgen().map((a) => [a.id_agen, a]));
  const plgMap = Object.fromEntries(getPelanggan().map((p) => [p.id_pelanggan, p]));
  const jdwMap = Object.fromEntries(getJadwal().map((j) => [j.id_jadwal, j]));
  const payByPesanan = Object.fromEntries(getPembayaran().map((b) => [b.id_pesanan, b]));
  const tiketList = getTiket();

  return getPesanan().map((p) => {
    const a = agenMap[p.id_agen] || {};
    const pl = plgMap[p.id_pelanggan] || {};
    const j = jdwMap[p.id_jadwal] || {};
    const pay = payByPesanan[p.id_pesanan] || null;
    const tickets = tiketList.filter((t) => t.id_pesanan === p.id_pesanan);
    return {
      ...p,
      nama_agen: a.nama_agen || "-",
      nama_pelanggan: pl.nama_pelanggan || "-",
      email_pelanggan: pl.email || "-",
      jenis_transportasi: j.jenis_transportasi || "-",
      asal: j.asal || "-",
      tujuan: j.tujuan || "-",
      tanggal_berangkat: j.tanggal_berangkat || "",
      jam_berangkat: j.jam_berangkat || "",
      harga: Number(j.harga) || 0,
      pembayaran: pay,
      tickets,
    };
  });
}

// ---------------------------------------------------------------------------
// 1. BERANDA (index.html)
// ---------------------------------------------------------------------------
function initBeranda() {
  const setText = (id, v) => {
    const el = document.getElementById(id);
    if (el) el.textContent = v;
  };
  const pembayaran = getPembayaran();
  const totalBerhasil = pembayaran
    .filter((b) => b.status_pembayaran === "Berhasil")
    .reduce((s, b) => s + Number(b.total_bayar || 0), 0);

  setText("statAgen", getAgen().length);
  setText("statPelanggan", getPelanggan().length);
  setText("statJadwal", getJadwal().length);
  setText("statPesanan", getPesanan().length);
  setText("statTiket", getTiket().length);
  setText("statTotalBayar", formatRupiah(totalBerhasil));

  const container = document.getElementById("popularRoutesContainer");
  if (!container) return;

  container.innerHTML = getJadwal()
    .map((j) => {
      const kat = getKategoriHarga(j.harga);
      return `
      <div class="col-md-6 col-lg-4">
        <div class="tn-card tn-card-hover p-3 h-100 d-flex flex-column">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <span class="badge-moda ${getModaBadgeClass(j.jenis_transportasi)}">
              <i class="bi ${getModaIcon(j.jenis_transportasi)} me-1"></i>${escapeHtml(j.jenis_transportasi)}
            </span>
            <span class="badge rounded-pill ${kat.cls}">${kat.label}</span>
          </div>
          <h6 class="fw-bold mb-1 text-dark">${escapeHtml(j.asal)} <i class="bi bi-arrow-right mx-1 text-muted"></i> ${escapeHtml(j.tujuan)}</h6>
          <div class="small text-muted mb-3">
            <i class="bi bi-calendar3 me-1"></i>${formatTanggal(j.tanggal_berangkat)} &bull; ${formatJam(j.jam_berangkat)} WIB
          </div>
          <div class="mt-auto d-flex justify-content-between align-items-center pt-2 border-top">
            <span class="fw-bold text-primary">${formatRupiah(j.harga)}</span>
            <a href="formulir.html?jadwal=${j.id_jadwal}" class="btn btn-sm btn-tn-primary">Pesan</a>
          </div>
        </div>
      </div>`;
    })
    .join("");
}

// ---------------------------------------------------------------------------
// 2. DATA MASTER (master.html) — agen, pelanggan, jadwal
// ---------------------------------------------------------------------------
function initMaster() {
  const searchAgen = document.getElementById("searchAgen");
  const searchPlg = document.getElementById("searchPelanggan");
  const searchJdw = document.getElementById("searchJadwal");
  const filterJenis = document.getElementById("filterJenis");

  const renderAgen = () => {
    const tbody = document.getElementById("tbodyAgen");
    const countEl = document.getElementById("countAgen");
    if (!tbody) return;
    const kw = (searchAgen?.value || "").trim().toLowerCase();
    const list = getAgen().filter((a) => `${a.id_agen} ${a.nama_agen} ${a.alamat} ${a.no_telepon}`.toLowerCase().includes(kw));
    if (countEl) countEl.textContent = `${list.length} agen`;
    tbody.innerHTML = list.length
      ? list
          .map(
            (a) => `
        <tr>
          <td class="fw-bold text-muted">${a.id_agen}</td>
          <td class="fw-semibold text-dark">${escapeHtml(a.nama_agen)}</td>
          <td>${escapeHtml(a.alamat)}</td>
          <td>${escapeHtml(a.no_telepon)}</td>
          <td class="text-end text-nowrap">
            <button class="btn btn-sm btn-outline-primary me-1" onclick="openEditAgen(${a.id_agen})" title="Ubah"><i class="bi bi-pencil-square"></i></button>
            <button class="btn btn-sm btn-outline-danger" onclick="deleteAgen(${a.id_agen})" title="Hapus"><i class="bi bi-trash"></i></button>
          </td>
        </tr>`
          )
          .join("")
      : `<tr><td colspan="5" class="text-center py-4 text-muted">Tidak ada data agen.</td></tr>`;
  };

  const renderPelanggan = () => {
    const tbody = document.getElementById("tbodyPelanggan");
    const countEl = document.getElementById("countPelanggan");
    if (!tbody) return;
    const kw = (searchPlg?.value || "").trim().toLowerCase();
    const list = getPelanggan().filter((p) => `${p.id_pelanggan} ${p.nama_pelanggan} ${p.no_telepon} ${p.email}`.toLowerCase().includes(kw));
    if (countEl) countEl.textContent = `${list.length} pelanggan`;
    tbody.innerHTML = list.length
      ? list
          .map(
            (p) => `
        <tr>
          <td class="fw-bold text-muted">${p.id_pelanggan}</td>
          <td class="fw-semibold text-dark">${escapeHtml(p.nama_pelanggan)}</td>
          <td>${escapeHtml(p.no_telepon)}</td>
          <td>${escapeHtml(p.email)}</td>
          <td class="text-end text-nowrap">
            <button class="btn btn-sm btn-outline-primary me-1" onclick="openEditPelanggan(${p.id_pelanggan})" title="Ubah"><i class="bi bi-pencil-square"></i></button>
            <button class="btn btn-sm btn-outline-danger" onclick="deletePelanggan(${p.id_pelanggan})" title="Hapus"><i class="bi bi-trash"></i></button>
          </td>
        </tr>`
          )
          .join("")
      : `<tr><td colspan="5" class="text-center py-4 text-muted">Tidak ada data pelanggan.</td></tr>`;
  };

  const renderJadwal = () => {
    const tbody = document.getElementById("tbodyJadwal");
    const countEl = document.getElementById("countJadwal");
    if (!tbody) return;
    const kw = (searchJdw?.value || "").trim().toLowerCase();
    const jenis = filterJenis?.value || "";
    const list = getJadwal().filter((j) => {
      const matchJ = !jenis || j.jenis_transportasi === jenis;
      return matchJ && `${j.id_jadwal} ${j.jenis_transportasi} ${j.asal} ${j.tujuan}`.toLowerCase().includes(kw);
    });
    if (countEl) countEl.textContent = `${list.length} jadwal`;
    tbody.innerHTML = list.length
      ? list
          .map((j) => {
            const kat = getKategoriHarga(j.harga);
            return `
        <tr>
          <td class="fw-bold text-muted">${j.id_jadwal}</td>
          <td>
            <span class="badge-moda ${getModaBadgeClass(j.jenis_transportasi)}">
              <i class="bi ${getModaIcon(j.jenis_transportasi)} me-1"></i>${escapeHtml(j.jenis_transportasi)}
            </span>
          </td>
          <td class="fw-medium">${escapeHtml(j.asal)} &rarr; ${escapeHtml(j.tujuan)}</td>
          <td>
            <div>${formatTanggal(j.tanggal_berangkat)}</div>
            <small class="text-muted">${formatJam(j.jam_berangkat)} WIB</small>
          </td>
          <td class="text-end fw-semibold">${formatRupiah(j.harga)}</td>
          <td class="text-center"><span class="badge rounded-pill ${kat.cls}">${kat.label}</span></td>
          <td class="text-end text-nowrap">
            <a href="formulir.html?jadwal=${j.id_jadwal}" class="btn btn-sm btn-outline-success me-1" title="Pesan Tiket"><i class="bi bi-ticket-perforated"></i></a>
            <button class="btn btn-sm btn-outline-primary me-1" onclick="openEditJadwal(${j.id_jadwal})" title="Ubah"><i class="bi bi-pencil-square"></i></button>
            <button class="btn btn-sm btn-outline-danger" onclick="deleteJadwal(${j.id_jadwal})" title="Hapus"><i class="bi bi-trash"></i></button>
          </td>
        </tr>`;
          })
          .join("")
      : `<tr><td colspan="7" class="text-center py-4 text-muted">Tidak ada data jadwal yang cocok.</td></tr>`;
  };

  searchAgen?.addEventListener("input", renderAgen);
  searchPlg?.addEventListener("input", renderPelanggan);
  searchJdw?.addEventListener("input", renderJadwal);
  filterJenis?.addEventListener("change", renderJadwal);

  // Modal Edit Agen
  document.getElementById("formEditAgen")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.target;
    if (!form.checkValidity()) return form.classList.add("was-validated");
    const id = Number(document.getElementById("editAgenId").value);
    const list = getAgen();
    const idx = list.findIndex((a) => a.id_agen === id);
    if (idx === -1) return;
    list[idx].nama_agen = document.getElementById("editAgenNama").value.trim();
    list[idx].alamat = document.getElementById("editAgenAlamat").value.trim();
    list[idx].no_telepon = document.getElementById("editAgenTelp").value.trim();
    saveAgen(list);
    bootstrap.Modal.getInstance(document.getElementById("modalEditAgen")).hide();
    renderAgen();
    showToast(`Data agen "${list[idx].nama_agen}" berhasil diperbarui.`);
  });

  // Modal Edit Pelanggan
  document.getElementById("formEditPelanggan")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.target;
    if (!form.checkValidity()) return form.classList.add("was-validated");
    const id = Number(document.getElementById("editPlgId").value);
    const list = getPelanggan();
    const idx = list.findIndex((p) => p.id_pelanggan === id);
    if (idx === -1) return;
    list[idx].nama_pelanggan = document.getElementById("editPlgNama").value.trim();
    list[idx].no_telepon = document.getElementById("editPlgTelepon").value.trim();
    list[idx].email = document.getElementById("editPlgEmail").value.trim();
    savePelanggan(list);
    bootstrap.Modal.getInstance(document.getElementById("modalEditPelanggan")).hide();
    renderPelanggan();
    showToast(`Data pelanggan "${list[idx].nama_pelanggan}" berhasil diperbarui.`);
  });

  // Modal Edit Jadwal
  document.getElementById("formEditJadwal")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.target;
    if (!form.checkValidity()) return form.classList.add("was-validated");
    const id = Number(document.getElementById("editJdwId").value);
    const list = getJadwal();
    const idx = list.findIndex((j) => j.id_jadwal === id);
    if (idx === -1) return;
    list[idx].jenis_transportasi = document.getElementById("editJdwJenis").value;
    list[idx].asal = document.getElementById("editJdwAsal").value.trim();
    list[idx].tujuan = document.getElementById("editJdwTujuan").value.trim();
    list[idx].tanggal_berangkat = document.getElementById("editJdwTanggal").value;
    list[idx].harga = Number(document.getElementById("editJdwHarga").value);
    saveJadwal(list);
    bootstrap.Modal.getInstance(document.getElementById("modalEditJadwal")).hide();
    renderJadwal();
    showToast(`Jadwal #${id} berhasil diperbarui.`);
  });

  window.openEditAgen = (id) => {
    const a = getAgen().find((x) => x.id_agen === id);
    if (!a) return;
    document.getElementById("editAgenId").value = a.id_agen;
    document.getElementById("editAgenNama").value = a.nama_agen;
    document.getElementById("editAgenAlamat").value = a.alamat;
    document.getElementById("editAgenTelp").value = a.no_telepon;
    document.getElementById("formEditAgen").classList.remove("was-validated");
    new bootstrap.Modal(document.getElementById("modalEditAgen")).show();
  };
  window.deleteAgen = (id) => {
    const list = getAgen();
    const a = list.find((x) => x.id_agen === id);
    if (!a || !confirm(`Hapus agen "${a.nama_agen}"?`)) return;
    saveAgen(list.filter((x) => x.id_agen !== id));
    renderAgen();
    showToast(`Agen "${a.nama_agen}" dihapus.`, "warning");
  };

  window.openEditPelanggan = (id) => {
    const p = getPelanggan().find((x) => x.id_pelanggan === id);
    if (!p) return;
    document.getElementById("editPlgId").value = p.id_pelanggan;
    document.getElementById("editPlgNama").value = p.nama_pelanggan;
    document.getElementById("editPlgTelepon").value = p.no_telepon;
    document.getElementById("editPlgEmail").value = p.email;
    document.getElementById("formEditPelanggan").classList.remove("was-validated");
    new bootstrap.Modal(document.getElementById("modalEditPelanggan")).show();
  };
  window.deletePelanggan = (id) => {
    const list = getPelanggan();
    const p = list.find((x) => x.id_pelanggan === id);
    if (!p || !confirm(`Hapus pelanggan "${p.nama_pelanggan}"?`)) return;
    savePelanggan(list.filter((x) => x.id_pelanggan !== id));
    renderPelanggan();
    showToast(`Pelanggan "${p.nama_pelanggan}" dihapus.`, "warning");
  };

  window.openEditJadwal = (id) => {
    const j = getJadwal().find((x) => x.id_jadwal === id);
    if (!j) return;
    document.getElementById("editJdwId").value = j.id_jadwal;
    document.getElementById("editJdwJenis").value = j.jenis_transportasi;
    document.getElementById("editJdwAsal").value = j.asal;
    document.getElementById("editJdwTujuan").value = j.tujuan;
    document.getElementById("editJdwTanggal").value = j.tanggal_berangkat;
    document.getElementById("editJdwHarga").value = j.harga;
    document.getElementById("formEditJadwal").classList.remove("was-validated");
    new bootstrap.Modal(document.getElementById("modalEditJadwal")).show();
  };
  window.deleteJadwal = (id) => {
    const list = getJadwal();
    const j = list.find((x) => x.id_jadwal === id);
    if (!j || !confirm(`Hapus jadwal #${j.id_jadwal} (${j.asal} → ${j.tujuan})?`)) return;
    saveJadwal(list.filter((x) => x.id_jadwal !== id));
    renderJadwal();
    showToast(`Jadwal #${j.id_jadwal} dihapus.`, "warning");
  };

  renderAgen();
  renderPelanggan();
  renderJadwal();
}

// ---------------------------------------------------------------------------
// 3. DATA TRANSAKSI (transaksi.html) — pesanan, tiket, pembayaran
// ---------------------------------------------------------------------------
function initTransaksi() {
  const searchPesanan = document.getElementById("searchPesanan");
  const filterStatus = document.getElementById("filterStatusPesanan");
  const filterJenis = document.getElementById("filterJenisPesanan");

  const renderAll = () => {
    const joined = getJoinedPesanan();
    const tiketList = getTiket();
    const bayarList = getPembayaran();

    const setEl = (id, v) => {
      const el = document.getElementById(id);
      if (el) el.textContent = v;
    };
    setEl("kpiPesanan", joined.length);
    setEl("kpiTiket", tiketList.length);
    setEl("kpiBayarCount", bayarList.length);
    setEl(
      "kpiTotalBayar",
      formatRupiah(bayarList.reduce((s, b) => s + Number(b.total_bayar || 0), 0))
    );

    // Tab 1: Pesanan (v_detail_pesanan)
    const tbodyPesanan = document.getElementById("tbodyPesanan");
    const kw = (searchPesanan?.value || "").trim().toLowerCase();
    const st = filterStatus?.value || "";
    const jn = filterJenis?.value || "";

    const filtered = joined.filter((p) => {
      const matchSt = !st || p.status_pesanan === st;
      const matchJn = !jn || p.jenis_transportasi === jn;
      const hay = `${p.id_pesanan} ${p.nama_pelanggan} ${p.nama_agen} ${p.asal} ${p.tujuan}`.toLowerCase();
      return matchSt && matchJn && hay.includes(kw);
    });

    if (tbodyPesanan) {
      tbodyPesanan.innerHTML = filtered.length
        ? filtered
            .map(
              (p) => `
          <tr>
            <td>
              <div class="fw-bold text-primary">#${p.id_pesanan}</div>
              <small class="text-muted">${formatTanggal(p.tanggal_pesanan)}</small>
            </td>
            <td>
              <div class="fw-semibold">${escapeHtml(p.nama_pelanggan)}</div>
              <small class="text-muted">${escapeHtml(p.nama_agen)}</small>
            </td>
            <td>
              <span class="badge-moda ${getModaBadgeClass(p.jenis_transportasi)} me-1">${escapeHtml(p.jenis_transportasi)}</span>
              <div class="small fw-medium mt-1">${escapeHtml(p.asal)} &rarr; ${escapeHtml(p.tujuan)}</div>
            </td>
            <td class="text-center fw-semibold">${p.jumlah_tiket}</td>
            <td class="text-end fw-semibold">${p.pembayaran ? formatRupiah(p.pembayaran.total_bayar) : formatRupiah(p.harga * p.jumlah_tiket)}</td>
            <td class="text-center"><span class="badge rounded-pill ${getStatusBadgeClass(p.status_pesanan)}">${escapeHtml(p.status_pesanan)}</span></td>
            <td class="text-end text-nowrap">
              <button class="btn btn-sm btn-outline-info me-1" onclick="showDetailPesanan(${p.id_pesanan})" title="Lihat E-Ticket"><i class="bi bi-eye"></i></button>
              <button class="btn btn-sm btn-outline-primary me-1" onclick="openEditStatusPesanan(${p.id_pesanan})" title="Ubah Status"><i class="bi bi-pencil-square"></i></button>
              <button class="btn btn-sm btn-outline-danger" onclick="deletePesanan(${p.id_pesanan})" title="Hapus"><i class="bi bi-trash"></i></button>
            </td>
          </tr>`
            )
            .join("")
        : `<tr><td colspan="7" class="text-center py-4 text-muted">Tidak ada pesanan yang cocok.</td></tr>`;
    }

    // Tab 2: Tiket
    const tbodyTiket = document.getElementById("tbodyTiket");
    if (tbodyTiket) {
      const joinedMap = Object.fromEntries(joined.map((p) => [p.id_pesanan, p]));
      tbodyTiket.innerHTML = tiketList.length
        ? tiketList
            .map((t) => {
              const p = joinedMap[t.id_pesanan] || {};
              return `
          <tr>
            <td class="fw-bold text-muted">${t.id_tiket}</td>
            <td class="fw-bold text-primary">${escapeHtml(t.kode_tiket)}</td>
            <td class="text-center"><span class="badge bg-light text-dark border">${escapeHtml(t.nomor_kursi)}</span></td>
            <td>#${t.id_pesanan}</td>
            <td>${escapeHtml(p.nama_pelanggan || "-")}</td>
            <td>${escapeHtml(p.asal || "-")} &rarr; ${escapeHtml(p.tujuan || "-")}</td>
            <td class="text-center"><span class="badge rounded-pill ${getStatusBadgeClass(p.status_pesanan || "Menunggu")}">${escapeHtml(p.status_pesanan || "-")}</span></td>
          </tr>`;
            })
            .join("")
        : `<tr><td colspan="7" class="text-center py-4 text-muted">Belum ada data tiket.</td></tr>`;
    }

    // Tab 3: Pembayaran
    const tbodyBayar = document.getElementById("tbodyPembayaran");
    if (tbodyBayar) {
      const joinedMap = Object.fromEntries(joined.map((p) => [p.id_pesanan, p]));
      tbodyBayar.innerHTML = bayarList.length
        ? bayarList
            .map((b) => {
              const p = joinedMap[b.id_pesanan] || {};
              return `
          <tr>
            <td class="fw-bold text-muted">${b.id_pembayaran}</td>
            <td>${formatTanggal(b.tanggal_pembayaran)}</td>
            <td>#${b.id_pesanan} — ${escapeHtml(p.nama_pelanggan || "-")}</td>
            <td><span class="badge bg-light text-dark border">${escapeHtml(b.metode_pembayaran)}</span></td>
            <td class="text-end fw-bold">${formatRupiah(b.total_bayar)}</td>
            <td class="text-center"><span class="badge rounded-pill ${getStatusBadgeClass(b.status_pembayaran)}">${escapeHtml(b.status_pembayaran)}</span></td>
            <td class="text-end text-nowrap">
              <button class="btn btn-sm btn-outline-danger" onclick="deletePembayaran(${b.id_pembayaran})" title="Hapus Pembayaran"><i class="bi bi-trash"></i></button>
            </td>
          </tr>`;
            })
            .join("")
        : `<tr><td colspan="7" class="text-center py-4 text-muted">Belum ada data pembayaran.</td></tr>`;
    }
  };

  searchPesanan?.addEventListener("input", renderAll);
  filterStatus?.addEventListener("change", renderAll);
  filterJenis?.addEventListener("change", renderAll);

  // Save Edit Status
  document.getElementById("formEditStatus")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = Number(document.getElementById("editPesananId").value);
    const stPesanan = document.getElementById("editStatusPesanan").value;
    const stBayar = document.getElementById("editStatusBayar").value;

    const pList = getPesanan();
    const pIdx = pList.findIndex((p) => p.id_pesanan === id);
    if (pIdx !== -1) {
      pList[pIdx].status_pesanan = stPesanan;
      savePesanan(pList);
    }

    const bList = getPembayaran();
    const bIdx = bList.findIndex((b) => b.id_pesanan === id);
    if (bIdx !== -1) {
      bList[bIdx].status_pembayaran = stBayar;
      savePembayaran(bList);
    }

    bootstrap.Modal.getInstance(document.getElementById("modalEditStatus")).hide();
    renderAll();
    showToast(`Status pesanan #${id} dan pembayaran diperbarui.`);
  });

  window.showDetailPesanan = (id) => {
    const p = getJoinedPesanan().find((x) => x.id_pesanan === id);
    if (!p) return;
    const ticketsHtml = p.tickets.length
      ? p.tickets
          .map(
            (t) =>
              `<span class="badge bg-primary-subtle text-primary border me-1 mb-1">${escapeHtml(t.kode_tiket)} &bull; Kursi ${escapeHtml(t.nomor_kursi)}</span>`
          )
          .join("")
      : `<span class="text-muted small">Belum ada tiket diterbitkan</span>`;

    document.getElementById("detailPesananBody").innerHTML = `
      <div class="tn-eticket">
        <div class="tn-eticket-header d-flex justify-content-between align-items-center">
          <div class="d-flex align-items-center gap-2">
            <img src="assets/logo-tiketnusa.svg" alt="Logo" width="32" height="32">
            <div>
              <div class="fw-bold lh-sm">E-TIKET SISTEM AGEN TIKET</div>
              <small class="opacity-75">${escapeHtml(p.nama_agen)} &bull; ${escapeHtml(p.jenis_transportasi)}</small>
            </div>
          </div>
          <div class="text-end">
            <div class="small opacity-75">ID Pesanan</div>
            <div class="fw-bold fs-5">#${p.id_pesanan}</div>
          </div>
        </div>
        <div class="p-3 p-md-4">
          <div class="row g-3">
            <div class="col-md-6">
              <div class="small text-muted">Pelanggan</div>
              <div class="fw-bold">${escapeHtml(p.nama_pelanggan)}</div>
              <small class="text-muted">${escapeHtml(p.email_pelanggan)}</small>
            </div>
            <div class="col-md-6">
              <div class="small text-muted">Status Pesanan &amp; Pembayaran</div>
              <span class="badge rounded-pill ${getStatusBadgeClass(p.status_pesanan)} me-1">Pesanan: ${escapeHtml(p.status_pesanan)}</span>
              ${p.pembayaran ? `<span class="badge rounded-pill ${getStatusBadgeClass(p.pembayaran.status_pembayaran)}">Bayar: ${escapeHtml(p.pembayaran.status_pembayaran)}</span>` : ""}
            </div>
            <div class="col-12">
              <div class="p-3 rounded-3 bg-light border">
                <div class="small text-muted mb-1">Rute Perjalanan</div>
                <div class="fw-bold fs-5">${escapeHtml(p.asal)} &rarr; ${escapeHtml(p.tujuan)}</div>
                <div class="small text-muted mt-1">
                  Berangkat: <strong>${formatTanggal(p.tanggal_berangkat)}</strong> pukul <strong>${formatJam(p.jam_berangkat)} WIB</strong>
                </div>
              </div>
            </div>
            <div class="col-12">
              <div class="small text-muted mb-1">Tiket Diterbitkan (tabel <code>tiket</code>)</div>
              <div>${ticketsHtml}</div>
            </div>
            <div class="col-6 col-md-4">
              <div class="small text-muted">Jumlah Tiket</div>
              <div class="fw-semibold">${p.jumlah_tiket} tiket</div>
            </div>
            <div class="col-6 col-md-4">
              <div class="small text-muted">Metode Bayar</div>
              <div class="fw-semibold">${escapeHtml(p.pembayaran?.metode_pembayaran || "-")}</div>
            </div>
            <div class="col-12 col-md-4">
              <div class="small text-muted">Total Bayar</div>
              <div class="fw-bold text-primary fs-5">${formatRupiah(p.pembayaran?.total_bayar ?? p.harga * p.jumlah_tiket)}</div>
            </div>
          </div>
        </div>
      </div>`;
    new bootstrap.Modal(document.getElementById("modalDetailPesanan")).show();
  };

  window.openEditStatusPesanan = (id) => {
    const p = getJoinedPesanan().find((x) => x.id_pesanan === id);
    if (!p) return;
    document.getElementById("editPesananId").value = p.id_pesanan;
    document.getElementById("editPesananInfo").textContent = `#${p.id_pesanan} — ${p.nama_pelanggan} (${p.asal} → ${p.tujuan})`;
    document.getElementById("editStatusPesanan").value = p.status_pesanan;
    document.getElementById("editStatusBayar").value = p.pembayaran?.status_pembayaran || "Menunggu";
    new bootstrap.Modal(document.getElementById("modalEditStatus")).show();
  };

  window.deletePesanan = (id) => {
    if (!confirm(`Hapus pesanan #${id} beserta tiket dan pembayarannya?`)) return;
    savePesanan(getPesanan().filter((p) => p.id_pesanan !== id));
    saveTiket(getTiket().filter((t) => t.id_pesanan !== id));
    savePembayaran(getPembayaran().filter((b) => b.id_pesanan !== id));
    renderAll();
    showToast(`Pesanan #${id} dihapus.`, "warning");
  };

  window.deletePembayaran = (id) => {
    if (!confirm(`Hapus catatan pembayaran #${id}?`)) return;
    savePembayaran(getPembayaran().filter((b) => b.id_pembayaran !== id));
    renderAll();
    showToast(`Pembayaran #${id} dihapus.`, "warning");
  };

  renderAll();
}

// ---------------------------------------------------------------------------
// 4. FORMULIR INPUT (formulir.html)
// ---------------------------------------------------------------------------
function initFormulir() {
  const selAgen = document.getElementById("psnAgen");
  const selPlg = document.getElementById("psnPelanggan");
  const selJdw = document.getElementById("psnJadwal");
  const inputQty = document.getElementById("psnJumlah");
  const summaryEl = document.getElementById("psnSummary");

  const populate = () => {
    if (selAgen) {
      selAgen.innerHTML =
        `<option value="">-- Pilih Agen --</option>` +
        getAgen().map((a) => `<option value="${a.id_agen}">${escapeHtml(a.nama_agen)}</option>`).join("");
    }
    if (selPlg) {
      selPlg.innerHTML =
        `<option value="">-- Pilih Pelanggan --</option>` +
        getPelanggan().map((p) => `<option value="${p.id_pelanggan}">${escapeHtml(p.nama_pelanggan)} (${escapeHtml(p.email)})</option>`).join("");
    }
    if (selJdw) {
      selJdw.innerHTML =
        `<option value="">-- Pilih Jadwal Keberangkatan --</option>` +
        getJadwal()
          .map(
            (j) =>
              `<option value="${j.id_jadwal}">[${escapeHtml(j.jenis_transportasi)}] ${escapeHtml(j.asal)} → ${escapeHtml(j.tujuan)} (${formatTanggal(j.tanggal_berangkat)} | ${formatRupiah(j.harga)})</option>`
          )
          .join("");
    }
    const preset = new URLSearchParams(window.location.search).get("jadwal");
    if (preset && selJdw) selJdw.value = preset;
    updateSummary();
  };

  const updateSummary = () => {
    if (!summaryEl || !selJdw || !inputQty) return;
    const j = getJadwal().find((x) => x.id_jadwal === Number(selJdw.value));
    const qty = Math.max(parseInt(inputQty.value, 10) || 1, 1);
    if (!j) {
      summaryEl.innerHTML = `<div class="small text-muted">Pilih jadwal untuk melihat rincian biaya otomatis dan estimasi tiket yang diterbitkan.</div>`;
      return;
    }
    const kat = getKategoriHarga(j.harga);
    summaryEl.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="badge-moda ${getModaBadgeClass(j.jenis_transportasi)}">${escapeHtml(j.jenis_transportasi)}</span>
        <span class="badge rounded-pill ${kat.cls}">${kat.label}</span>
      </div>
      <div class="fw-bold">${escapeHtml(j.asal)} &rarr; ${escapeHtml(j.tujuan)}</div>
      <div class="small text-muted mb-2">${formatTanggal(j.tanggal_berangkat)} &bull; ${formatJam(j.jam_berangkat)} WIB</div>
      <div class="d-flex justify-content-between small border-top pt-2">
        <span>Harga satuan</span><span>${formatRupiah(j.harga)}</span>
      </div>
      <div class="d-flex justify-content-between small">
        <span>Jumlah tiket diterbitkan</span><span>&times; ${qty}</span>
      </div>
      <div class="d-flex justify-content-between fw-bold fs-5 text-primary border-top mt-2 pt-2">
        <span>Total Bayar</span><span>${formatRupiah(j.harga * qty)}</span>
      </div>`;
  };

  selJdw?.addEventListener("change", updateSummary);
  inputQty?.addEventListener("input", updateSummary);

  // Submit Form Pesanan Baru (insert pesanan + tiket + pembayaran 1:1)
  document.getElementById("formPesananBaru")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.target;
    if (!form.checkValidity()) return form.classList.add("was-validated");

    const jdwList = getJadwal();
    const j = jdwList.find((x) => x.id_jadwal === Number(selJdw.value));
    const qty = Math.max(parseInt(inputQty.value, 10) || 1, 1);
    const today = new Date().toISOString().slice(0, 10);

    const psnList = getPesanan();
    const tktList = getTiket();
    const payList = getPembayaran();

    const newPesananId = nextAutoId(psnList, "id_pesanan");
    const seatRow = String.fromCharCode(65 + ((newPesananId - 1) % 26));
    let firstTiketId = null;

    for (let i = 1; i <= qty; i++) {
      const idT = nextAutoId(tktList, "id_tiket");
      const kodeT = nextKodeTiket(tktList);
      if (i === 1) firstTiketId = idT;
      tktList.push({
        id_tiket: idT,
        kode_tiket: kodeT,
        nomor_kursi: `${seatRow}${i}`,
        id_pesanan: newPesananId,
      });
    }

    const statusPsn = document.getElementById("psnStatus").value;
    psnList.push({
      id_pesanan: newPesananId,
      tanggal_pesanan: today,
      jumlah_tiket: qty,
      status_pesanan: statusPsn,
      id_agen: Number(selAgen.value),
      id_pelanggan: Number(selPlg.value),
      id_jadwal: j.id_jadwal,
      id_tiket: firstTiketId,
    });

    payList.push({
      id_pembayaran: nextAutoId(payList, "id_pembayaran"),
      tanggal_pembayaran: today,
      metode_pembayaran: document.getElementById("psnMetode").value,
      total_bayar: j.harga * qty,
      status_pembayaran: statusPsn === "Lunas" ? "Berhasil" : "Menunggu",
      id_pesanan: newPesananId,
    });

    saveTiket(tktList);
    savePesanan(psnList);
    savePembayaran(payList);

    form.reset();
    form.classList.remove("was-validated");
    populate();
    showToast(`Pesanan #${newPesananId} tersimpan (${qty} tiket & pembayaran dibuat).`);
  });

  // Submit Form Tambah Agen
  document.getElementById("formAgenBaru")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.target;
    if (!form.checkValidity()) return form.classList.add("was-validated");
    const list = getAgen();
    list.push({
      id_agen: nextAutoId(list, "id_agen"),
      nama_agen: document.getElementById("agnNama").value.trim(),
      alamat: document.getElementById("agnAlamat").value.trim(),
      no_telepon: document.getElementById("agnTelp").value.trim(),
    });
    saveAgen(list);
    form.reset();
    form.classList.remove("was-validated");
    populate();
    showToast("Agen baru berhasil ditambahkan ke tabel agen.");
  });

  // Submit Form Tambah Pelanggan
  document.getElementById("formPelangganBaru")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.target;
    if (!form.checkValidity()) return form.classList.add("was-validated");
    const list = getPelanggan();
    list.push({
      id_pelanggan: nextAutoId(list, "id_pelanggan"),
      nama_pelanggan: document.getElementById("plgNama").value.trim(),
      no_telepon: document.getElementById("plgTelepon").value.trim(),
      email: document.getElementById("plgEmail").value.trim(),
    });
    savePelanggan(list);
    form.reset();
    form.classList.remove("was-validated");
    populate();
    showToast("Pelanggan baru berhasil ditambahkan ke tabel pelanggan.");
  });

  // Submit Form Tambah Jadwal
  document.getElementById("formJadwalBaru")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.target;
    if (!form.checkValidity()) return form.classList.add("was-validated");
    const list = getJadwal();
    const jamRaw = document.getElementById("jdwJam").value;
    list.push({
      id_jadwal: nextAutoId(list, "id_jadwal"),
      jenis_transportasi: document.getElementById("jdwJenis").value,
      asal: document.getElementById("jdwAsal").value.trim(),
      tujuan: document.getElementById("jdwTujuan").value.trim(),
      tanggal_berangkat: document.getElementById("jdwTanggal").value,
      jam_berangkat: jamRaw.length === 5 ? `${jamRaw}:00` : jamRaw,
      harga: Number(document.getElementById("jdwHarga").value),
    });
    saveJadwal(list);
    form.reset();
    form.classList.remove("was-validated");
    populate();
    showToast("Jadwal baru berhasil ditambahkan ke tabel jadwal.");
  });

  populate();
}

// ---------------------------------------------------------------------------
// 5. LAPORAN & AGREGASI SQL (laporan.html)
// ---------------------------------------------------------------------------
function initLaporan() {
  document.getElementById("btnPrintLaporan")?.addEventListener("click", () => window.print());
  const filterStatus = document.getElementById("lapFilterStatus");

  const render = () => {
    const stFilter = filterStatus?.value || "Semua";
    const jadwal = getJadwal();
    const pembayaran = getPembayaran();
    const joined = getJoinedPesanan();
    const data = stFilter === "Semua" ? joined : joined.filter((p) => p.status_pesanan === stFilter);

    // Agregasi seperti Gambar 25 laporan SBD
    const prices = jadwal.map((j) => Number(j.harga) || 0);
    const avgHarga = prices.length ? prices.reduce((a, b) => a + b, 0) / prices.length : 0;
    const maxHarga = prices.length ? Math.max(...prices) : 0;
    const minHarga = prices.length ? Math.min(...prices) : 0;
    const sumBayar = pembayaran.reduce((s, b) => s + Number(b.total_bayar || 0), 0);

    const setEl = (id, v) => {
      const el = document.getElementById(id);
      if (el) el.textContent = v;
    };
    setEl("aggJumlahPesanan", joined.length);
    setEl("aggAvgHarga", formatRupiah(avgHarga));
    setEl("aggMinMax", `${formatRupiah(minHarga)} – ${formatRupiah(maxHarga)}`);
    setEl("aggTotalBayar", formatRupiah(sumBayar));

    // GROUP BY status_pesanan (Gambar 26)
    const statusBox = document.getElementById("chartStatusContainer");
    if (statusBox) {
      const total = Math.max(joined.length, 1);
      const groups = [
        { label: "Lunas", color: "#16a34a" },
        { label: "Diproses", color: "#2563eb" },
        { label: "Menunggu", color: "#f59e0b" },
        { label: "Dibatalkan", color: "#dc2626" },
      ];
      statusBox.innerHTML = groups
        .map((g) => {
          const count = joined.filter((p) => p.status_pesanan === g.label).length;
          const pct = Math.round((count / total) * 100);
          return `
            <div class="mb-3">
              <div class="d-flex justify-content-between small mb-1">
                <span class="fw-semibold">${g.label}</span>
                <span><strong>${count}</strong> pesanan (${pct}%)</span>
              </div>
              <div class="tn-bar-track"><div class="tn-bar-fill" style="width:${pct}%; background-color:${g.color};"></div></div>
            </div>`;
        })
        .join("");
    }

    // GROUP BY metode_pembayaran (Gambar 26)
    const metodeBox = document.getElementById("chartMetodeContainer");
    if (metodeBox) {
      const methods = ["Transfer Bank", "QRIS", "Tunai"];
      const mColors = { "Transfer Bank": "#0f2942", QRIS: "#0e7c86", Tunai: "#f59e0b" };
      const sums = methods.map((m) => ({
        metode: m,
        total: pembayaran.filter((b) => b.metode_pembayaran === m).reduce((s, b) => s + Number(b.total_bayar || 0), 0),
      }));
      const maxS = Math.max(...sums.map((x) => x.total), 1);
      metodeBox.innerHTML = sums
        .map((x) => {
          const pct = Math.round((x.total / maxS) * 100);
          return `
            <div class="mb-3">
              <div class="d-flex justify-content-between small mb-1">
                <span class="fw-semibold">${x.metode}</span>
                <span class="fw-bold">${formatRupiah(x.total)}</span>
              </div>
              <div class="tn-bar-track"><div class="tn-bar-fill" style="width:${pct}%; background-color:${mColors[x.metode]};"></div></div>
            </div>`;
        })
        .join("");
    }

    // Tabel v_detail_pesanan
    const tbody = document.getElementById("tbodyLaporan");
    if (tbody) {
      tbody.innerHTML = data.length
        ? data
            .map(
              (p) => `
          <tr>
            <td class="fw-bold text-primary">#${p.id_pesanan}</td>
            <td>${escapeHtml(p.nama_pelanggan)}</td>
            <td>${escapeHtml(p.nama_agen)}</td>
            <td>${escapeHtml(p.jenis_transportasi)}</td>
            <td>${escapeHtml(p.asal)} &rarr; ${escapeHtml(p.tujuan)}</td>
            <td class="text-center">${p.jumlah_tiket}</td>
            <td class="text-center"><span class="badge rounded-pill ${getStatusBadgeClass(p.status_pesanan)}">${escapeHtml(p.status_pesanan)}</span></td>
          </tr>`
            )
            .join("")
        : `<tr><td colspan="7" class="text-center py-4 text-muted">Tidak ada data untuk filter ini.</td></tr>`;
    }

    // Tanggal cetak
    const tglEl = document.getElementById("tanggalCetakLaporan");
    if (tglEl) {
      tglEl.textContent = new Date().toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    }
  };

  filterStatus?.addEventListener("change", render);
  render();
}

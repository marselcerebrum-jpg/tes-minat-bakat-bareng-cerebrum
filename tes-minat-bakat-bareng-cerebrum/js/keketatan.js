(function () {
  "use strict";
  const D = window.KETAT_DATA, K = window.KETAT;
  const $ = (id) => document.getElementById(id);
  const UKURAN = 30;
  let hasil = [], tampil = UKURAN, namaSaja = false;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const num = (n) => n.toLocaleString("id-ID");
  const persen = (p) => (p === null ? "-" : p.toLocaleString("id-ID", { maximumFractionDigits: 2 }) + "%");
  const kelas = (p) => (p === null ? "" : p <= 5 ? "k-high" : p <= 10 ? "k-mid" : "k-low");

  function alternatif(b) {
    const alt = K.alternatif(D, b, 5);
    const isi = alt.length
      ? `<ul class="alt">${alt.map((x) => `<li><span>${esc(x.ptn)}</span> <span class="${kelas(x.kini.pct)}">${persen(x.kini.pct)} diterima (${K.pita(x.kini.pct)})</span>, kuota ${D.tahunKuota}: ${num(x.kuota)} <button class="btn ghost" type="button" data-pilih="${esc(x.kode)}">Pilih</button></li>`).join("")}</ul>`
      : `<p style="margin:8px 0 0">Tidak ada prodi yang sama di PTN lain dengan peluang diterima minimal 1,5 kali lipat (dengan minimal 20 peminat).</p>`;
    return `<details><summary>Prodi sama di PTN lain dengan peluang lebih besar</summary>
        <p style="margin:8px 0 0">Peluang diterimanya minimal 1,5 kali lipat. Nama prodi sama berarti mata pelajaran pendukung SNBP-nya juga sama.</p>${isi}</details>`;
  }

  function kartu(b) {
    const k = b.kini;
    const baris = b.tahun.map((x) => (x.peminat || x.dt ? `<tr><td>${x.t}</td><td>${num(x.peminat)}</td><td>${num(x.dt)}</td><td>${persen(x.pct)}</td></tr>` : `<tr><td>${x.t}</td><td colspan="3">Belum ada data (prodi baru)</td></tr>`)).join("");
    return `<li>
      <p class="nama">${esc(b.nama)}</p>
      <p class="sub">${esc(b.ptn)} · ${esc(b.jenjang)}</p>
      <p class="angka"><span class="${kelas(k.pct)}">${persen(k.pct)} diterima (${K.pita(k.pct)})</span> pada ${k.t}</p>
      <p class="angka">Peminat ${k.t}: ${num(k.peminat)}. Daya tampung ${k.t}: ${num(k.dt)}. Kuota ${D.tahunKuota}: ${num(b.kuota)}.</p>
      <button class="btn ghost" type="button" data-pilih="${esc(b.kode)}" style="margin-top:10px">Pilih untuk strategi SNBP</button>
      ${alternatif(b)}
      <details><summary>Riwayat 2021 sampai 2025</summary>
        <p style="margin:8px 0 0">${esc(K.tren(b))}</p>
        <div class="scroll-x"><table><thead><tr><th scope="col">Tahun</th><th scope="col">Peminat</th><th scope="col">Kuota</th><th scope="col">Diterima</th></tr></thead><tbody>${baris}</tbody></table></div>
      </details>
    </li>`;
  }

  function gambar() {
    const n = hasil.length;
    $("status").textContent = n ? `${num(n)} prodi ditemukan${n > tampil ? `, menampilkan ${tampil} pertama` : ""}.` : "Tidak ada prodi yang cocok. Coba kata yang lebih pendek atau ubah filter.";
    $("hasil").innerHTML = hasil.slice(0, tampil).map(kartu).join("");
    $("lagi").classList.toggle("hidden", n <= tampil);
  }

  function cari() {
    hasil = K.cari(D, { q: $("q").value, jenjang: $("jenjang").value, jenis: $("jenis").value, namaSaja }, $("urut").value);
    tampil = UKURAN;
    gambar();
  }

  $("hasil").addEventListener("click", (e) => {
    const kode = e.target.dataset.pilih; if (!kode) return;
    const b = hasil.find((x) => x.kode === kode) || K.byKode(D, kode);
    let st = null; try { st = JSON.parse(localStorage.getItem("tmb_strategi")); } catch (x) {}
    const r = K.keStrategi(st, b);
    if (r.ok) { try { localStorage.setItem("tmb_strategi", JSON.stringify(r.st)); } catch (x) { r.ok = false; r.pesan = "Penyimpanan di perangkat ini ditolak browser, jadi pilihan belum tersimpan."; } }
    $("pesan").innerHTML = esc(r.pesan) + (r.ok ? ' <a href="strategi.html">Buka Strategi</a>' : "");
  });

  let t;
  $("q").addEventListener("input", () => { namaSaja = false; clearTimeout(t); t = setTimeout(cari, 150); });
  ["jenjang", "jenis", "urut"].forEach((id) => $(id).addEventListener("change", cari));
  $("lagi").addEventListener("click", () => { tampil += UKURAN; gambar(); });
  const ps = new URLSearchParams(location.search), awal = ps.get("q");
  if (awal) { $("q").value = awal.slice(0, 120); namaSaja = ps.get("p") === "1"; }
  $("yr").textContent = new Date().getFullYear();
  cari();
})();

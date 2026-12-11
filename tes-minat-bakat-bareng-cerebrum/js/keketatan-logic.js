/* Logika murni Cek Keketatan: cari prodi, hitung persen diterima, baca tren. Dipakai halaman dan tes. */
(function (root) {
  "use strict";
  const K = {};

  /* Persen diterima = daya tampung / peminat di tahun yang sama (kecil = ketat). */
  K.pct = function (peminat, dt) {
    return peminat > 0 ? Math.min(100, Math.round((dt / peminat) * 10000) / 100) : null;
  };

  /* Pita sama dengan Strategi Jurusan. */
  K.pita = function (k) {
    return k === null ? "Belum ada data" : k <= 5 ? "Sangat ketat" : k <= 10 ? "Ketat" : k <= 15 ? "Sedang" : "Lebih longgar";
  };

  /* Baris mentah data -> objek. tahun[i] = {t, peminat, dt, pct} */
  K.baris = function (r, D) {
    const tahun = D.tahun.map((t, i) => ({ t, peminat: r[6 + i * 2], dt: r[7 + i * 2], pct: K.pct(r[6 + i * 2], r[7 + i * 2]) }));
    return { kode: r[0], nama: r[1], ptn: D.ptn[r[2]] || r[2], jenjang: D.jenjang[r[3]] || r[3], jenis: D.jenis[r[4]] || r[4], kuota: r[5], tahun, kini: tahun[tahun.length - 1] };
  };

  /* Cari. q boleh berisi beberapa alternatif dipisah "|". Tiap alternatif: setiap kata harus ada di nama
     prodi atau nama PTN (f.namaSaja: hanya nama prodi); diawali "=" berarti nama prodi harus persis sama. */
  K.cari = function (D, f, urut) {
    const alt = String((f && f.q) || "").toLowerCase().split("|").map((a) => a.trim()).map((a) => (a[0] === "=" ? { persis: a.slice(1).trim() } : { kata: a.split(/\s+/).filter(Boolean) }));
    const out = [];
    for (const r of D.prodi) {
      if (f.jenjang && r[3] !== f.jenjang) continue;
      if (f.jenis && r[4] !== f.jenis) continue;
      const nama = r[1].toLowerCase(), hay = f.namaSaja ? nama : nama + " " + (D.ptn[r[2]] || "").toLowerCase();
      if (alt.some((a) => (a.persis !== undefined ? nama === a.persis : a.kata.every((w) => hay.includes(w))))) out.push(K.baris(r, D));
    }
    const nilai = (b) => (b.kini.pct === null ? 1e9 : b.kini.pct);
    if (urut === "ketat") out.sort((a, b) => nilai(a) - nilai(b));
    else if (urut === "longgar") out.sort((a, b) => (b.kini.pct === null ? -1 : b.kini.pct) - (a.kini.pct === null ? -1 : a.kini.pct));
    else out.sort((a, b) => a.nama.localeCompare(b.nama) || a.ptn.localeCompare(b.ptn));
    return out;
  };

  /* Tren persen diterima: tahun terakhir dibanding tahun pertama yang punya data. */
  K.tren = function (b) {
    const ada = b.tahun.filter((x) => x.pct !== null);
    if (ada.length < 2) return "Data tahun lain belum cukup untuk melihat tren.";
    const a = ada[0], z = ada[ada.length - 1], s = Math.round((z.pct - a.pct) * 10) / 10, f = (n) => String(n).replace(".", ",");
    if (s <= -2) return `Makin ketat: persen diterima turun dari ${f(a.pct)}% (${a.t}) ke ${f(z.pct)}% (${z.t}).`;
    if (s >= 2) return `Makin longgar: persen diterima naik dari ${f(a.pct)}% (${a.t}) ke ${f(z.pct)}% (${z.t}).`;
    return `Relatif stabil: ${f(a.pct)}% (${a.t}) dan ${f(z.pct)}% (${z.t}).`;
  };

  /* Kata pencarian per rumpun hasil tes minat (kunci = kunci di js/riasec.js). Yang tidak ada di sini memakai labelnya. */
  K.RUMPUN_Q = {
    kedokteran: "=kedokteran|=pendidikan dokter", informatika: "informatika|ilmu komputer|teknik komputer", elektro: "teknik elektro|telekomunikasi",
    kelautan: "kelautan|perikanan", statistika: "statistika|sains data", sains: "=biologi|=kimia|=fisika", desain: "desain", seni: "seni|musik|film|televisi",
    pgsd: "guru sekolah dasar", sastra_indo: "sastra indonesia", olahraga: "jasmani|olahraga", bisnis_digital: "bisnis digital|kewirausahaan",
    politik: "ilmu politik|ilmu pemerintahan", sisfo: "sistem informasi", ekonomi: "ilmu ekonomi|ekonomi pembangunan"
  };
  K.tautan = function (kunci, label) {
    return "keketatan.html?p=1&q=" + encodeURIComponent(K.RUMPUN_Q[kunci] || label);
  };

  K.byKode = function (D, kode) {
    const r = D.prodi.find((x) => x[0] === kode);
    return r ? K.baris(r, D) : null;
  };

  /* Alternatif: prodi dengan nama dan jenjang sama di PTN lain yang persen diterimanya minimal 1,5 kali lipat
     (selisih tipis tidak dianggap alternatif), minimal 20 peminat agar angkanya tidak menyesatkan. Nama sama berarti mapel pendukung SNBP sama. */
  K.alternatif = function (D, b, n) {
    if (b.kini.pct === null) return [];
    return D.prodi.filter((r) => r[1] === b.nama && r[0] !== b.kode && D.jenjang[r[3]] === b.jenjang)
      .map((r) => K.baris(r, D))
      .filter((x) => x.kini.pct !== null && x.kini.peminat >= 20 && x.kini.pct >= b.kini.pct * 1.5)
      .sort((a, c) => a.kini.pct - c.kini.pct)
      .slice(0, n || 5);
  };

  /* Masukkan prodi ke state Strategi (localStorage tmb_strategi), jalur SNBP, maksimal 2 pilihan.
     Kolom: nama, k (% diterima tahun terakhir), ini (kuota tahun ini), lalu (daya tampung tahun lalu). */
  K.keStrategi = function (st, b) {
    st = Object.assign({ jalur: "", pil: {}, skor: "" }, st || {});
    st.pil = Object.assign({ snbp: [{}], snbt: [{ jenjang: "S1" }] }, st.pil);
    const nama = (b.nama + ", " + b.ptn).slice(0, 80);
    const daftar = st.pil.snbp;
    if (daftar.some((v) => v.nama === nama)) return { ok: false, pesan: nama + " sudah ada di strategi SNBP-mu.", st };
    let i = daftar.findIndex((v) => !(v.nama || "").trim() && (v.k === "" || v.k == null));
    if (i < 0) {
      if (daftar.length >= 2) return { ok: false, pesan: "Pilihan SNBP sudah penuh (maksimal 2). Hapus satu di halaman Strategi dulu.", st };
      i = daftar.length;
    }
    const lalu = b.tahun[b.tahun.length - 1];
    daftar[i] = Object.assign({}, daftar[i], { nama, k: b.kini.pct === null ? "" : b.kini.pct, ini: b.kuota, lalu: lalu.dt });
    st.jalur = "SNBP";
    return { ok: true, pesan: nama + " masuk sebagai pilihan " + (i + 1) + " di strategi SNBP-mu.", st };
  };

  if (typeof module !== "undefined" && module.exports) module.exports = K; else root.KETAT = K;
})(typeof window !== "undefined" ? window : globalThis);

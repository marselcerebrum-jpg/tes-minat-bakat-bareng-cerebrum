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

  /* Cari: setiap kata di q harus ada di nama prodi atau nama PTN. */
  K.cari = function (D, f, urut) {
    const kata = String((f && f.q) || "").toLowerCase().split(/\s+/).filter(Boolean);
    const out = [];
    for (const r of D.prodi) {
      if (f.jenjang && r[3] !== f.jenjang) continue;
      if (f.jenis && r[4] !== f.jenis) continue;
      const hay = (r[1] + " " + (D.ptn[r[2]] || "")).toLowerCase();
      if (kata.every((w) => hay.includes(w))) out.push(K.baris(r, D));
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

  if (typeof module !== "undefined" && module.exports) module.exports = K; else root.KETAT = K;
})(typeof window !== "undefined" ? window : globalThis);

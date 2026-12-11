/*
 * Mencocokkan nilai rapor per mapel dengan kelompok program studi (tanpa DOM, diuji di scripts/test-mapel.js).
 * Skor kelompok = rata-rata nilai mapel pendukungnya yang diisi siswa. Ini panduan arah, bukan rumus resmi SNBP:
 * bobot dan komposisi nilai ditentukan tiap PTN. Ambang 87 dan 90 mengikuti panduan strategi SNBP, bukan aturan resmi.
 */
(function (root) {
  const M = {};

  /* mentah: { idMapel: teks atau angka }. Kosong = dilewati; di luar 0 sampai 100 = galat. */
  M.validasi = function (mentah) {
    const nilai = {}, galat = [];
    Object.keys(mentah || {}).forEach((id) => {
      const t = String(mentah[id]).trim().replace(",", ".");
      if (t === "") return;
      const n = Number(t);
      if (!(n >= 0 && n <= 100)) galat.push(id); else nilai[id] = n;
    });
    return { nilai, galat };
  };

  M.tingkat = (skor) => (skor >= 90 ? "kuat" : skor >= 87 ? "kompetitif" : "perlu");

  /* Mengembalikan { dinilai: [...urut skor turun], belum: [...butuh mapel yang belum diisi], khusus: [...] } */
  M.cocok = function (nilai, kelompok) {
    const dinilai = [], belum = [], khusus = [];
    kelompok.forEach((k) => {
      if (!k.opsi.length) return khusus.push(k);
      const ada = k.opsi.filter((id) => nilai[id] >= 0);
      if (!ada.length) return belum.push(k);
      const skor = ada.reduce((s, id) => s + nilai[id], 0) / ada.length;
      dinilai.push(Object.assign({}, k, { skor: Math.round(skor * 10) / 10, dipakai: ada, tingkat: M.tingkat(skor) }));
    });
    dinilai.sort((a, b) => b.skor - a.skor || b.dipakai.length - a.dipakai.length || a.no - b.no);
    return { dinilai, belum, khusus };
  };

  /* atas: label rumpun hasil tes minat; rumpun: riasec.rumpun; peta: MAPEL_DATA.RUMPUN.
     Tiap rumpun menunjuk ke kelompok Kepmen; hasilnya skor (atau null bila mapelnya belum diisi) per rumpun. */
  M.gabung = function (nilai, atas, rumpun, peta, kelompok) {
    return (atas || []).map((label) => {
      const kunci = Object.keys(rumpun).find((k) => rumpun[k].label === label);
      const nos = (kunci && peta[kunci]) || [];
      const r = M.cocok(nilai, kelompok.filter((k) => nos.includes(k.no)));
      const terbaik = r.dinilai[0] || null;
      return { label, kelompok: nos.map((n) => kelompok[n - 1]), skor: terbaik ? terbaik.skor : null, tingkat: terbaik ? terbaik.tingkat : null,
        perlu: r.belum.concat(r.khusus).map((k) => k.teks) };
    });
  };

  if (typeof module !== "undefined" && module.exports) module.exports = M; else root.MAPEL = M;
})(typeof window !== "undefined" ? window : globalThis);

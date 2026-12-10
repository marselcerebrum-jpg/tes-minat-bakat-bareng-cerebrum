/*
 * Logika Peta Subtes Prioritas dan Roadmap Belajar (tanpa DOM, diuji di scripts/test-belajar.js).
 * SNBT memakai rerata 7 subtes yang sama untuk semua jurusan, jadi prioritas dihitung dari
 * selisih skor target dan skor saat ini, bukan dari bobot per jurusan.
 */
(function (root) {
  const B = {};
  const FAKTOR = { belum: 1, sedang: 0.5, kuat: 0.1 };

  /* skor: { idSubtes: angka }. Mengembalikan subtes diurutkan dari selisih terbesar. */
  B.prioritas = function (subtes, skor, target) {
    const daftar = subtes
      .map((s) => ({ id: s.id, nama: s.nama, skor: skor[s.id], gap: Math.max(0, Math.round(target - skor[s.id])) }))
      .sort((a, b) => b.gap - a.gap);
    let fokus = 0;
    daftar.forEach((s) => {
      if (s.gap <= 0) s.tingkat = "jaga";
      else if (fokus < 3) { s.tingkat = "fokus"; fokus++; }
      else s.tingkat = "perkuat";
    });
    const potensi = Math.round(daftar.reduce((a, s) => a + s.gap, 0) / daftar.length);
    return { daftar, potensi, rata: Math.round(daftar.reduce((a, s) => a + s.skor, 0) / daftar.length) };
  };

  /* Roadmap: topik di subtes yang masih di bawah target, diurutkan menurut
     dampak x selisih subtes x kebutuhan (belum 1, sedang 0,5, kuat 0,1).
     Tahap 1 = 40% teratas, tahap 2 = berikutnya, tahap 3 = sisanya dan semua topik yang sudah kuat. */
  B.roadmap = function (topik, prio, status) {
    const gapMaks = Math.max(...prio.daftar.map((s) => s.gap), 0);
    if (gapMaks <= 0) return [];
    const gap = Object.fromEntries(prio.daftar.map((s) => [s.id, s.gap]));
    const item = topik
      .filter((t) => gap[t.subtes] > 0)
      .map((t) => {
        const st = FAKTOR[status[t.id]] != null ? status[t.id] : "belum";
        return Object.assign({}, t, { status: st, nilai: t.dampak * (gap[t.subtes] / gapMaks) * FAKTOR[st] });
      })
      .sort((a, b) => b.nilai - a.nilai || a.nama.localeCompare(b.nama));
    const aktif = item.filter((t) => t.status !== "kuat");
    const batas1 = Math.ceil(aktif.length * 0.4), batas2 = Math.ceil(aktif.length * 0.75);
    item.forEach((t) => {
      const i = aktif.indexOf(t);
      t.tahap = i < 0 ? 3 : i < batas1 ? 1 : i < batas2 ? 2 : 3;
    });
    return item;
  };

  /* Validasi masukan: 7 skor angka wajar dan target. Mengembalikan pesan galat atau "". */
  B.cekMasukan = function (subtes, skor, target) {
    if (!(target >= 200 && target <= 1000)) return "Isi target skor rata-rata (200–1000).";
    const salah = subtes.filter((s) => !(skor[s.id] >= 0 && skor[s.id] <= 1000));
    return salah.length ? "Isi skor untuk: " + salah.map((s) => s.nama).join(", ") + "." : "";
  };

  if (typeof module !== "undefined" && module.exports) module.exports = B; else root.BELAJAR = B;
})(typeof window !== "undefined" ? window : globalThis);

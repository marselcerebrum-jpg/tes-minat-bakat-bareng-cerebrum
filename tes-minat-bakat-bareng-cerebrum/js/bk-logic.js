/*
 * Logika tampilan guru BK (tanpa DOM, diuji di scripts/test-bk.js).
 * Masukan: daftar siswa dari backend (hanya yang memberi izin). Semua penanda "perlu perhatian"
 * dibaca dari teks yang tersimpan, jadi ini panduan awal untuk percakapan, bukan penilaian.
 */
(function (root) {
  const B = {};
  const TIPE = { R: "Praktisi", I: "Pemikir", A: "Kreator", S: "Penolong", E: "Penggerak", C: "Pengatur" };

  /* Alasan siswa perlu ditindaklanjuti; array kosong = tidak ada */
  B.alasan = function (s) {
    const a = [];
    if (!s.kode) return ["Belum mengerjakan tes minat"];
    if (!s.stratJalur) return ["Belum menyusun strategi jurusan"];
    if (s.stratJalur === "SNBP" && /^lemah/.test(s.posisi)) a.push("Posisi SNBP masih lemah");
    if (s.stratJalur === "SNBT" && /\(rendah\)/.test(s.posisi)) a.push("Rata-rata tryout masih di zona rendah");
    const n = s.pilihan ? s.pilihan.split("\n").filter(Boolean).length : 0;
    if (n === 1) a.push("Baru 1 pilihan, belum ada cadangan");
    return a;
  };

  B.ringkas = function (data) {
    const siswa = data.siswa || [];
    const sebaran = Object.keys(TIPE).map((k) => ({ tipe: k, nama: TIPE[k], jumlah: siswa.filter((s) => s.kode && s.kode[0] === k).length }));
    const rumpun = {};
    siswa.forEach((s) => { const r = (s.atas || "").split("|")[0].trim(); if (r) rumpun[r] = (rumpun[r] || 0) + 1; });
    const perhatian = siswa.map((s) => ({ nama: s.nama, alasan: B.alasan(s) })).filter((x) => x.alasan.length);
    return {
      total: data.total || 0, izin: siswa.length, tanpaIzin: Math.max(0, (data.total || 0) - siswa.length),
      sudahTes: siswa.filter((s) => s.kode).length, sudahStrategi: siswa.filter((s) => s.stratJalur).length,
      sebaran, rumpun: Object.entries(rumpun).sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0])).map(([nama, jumlah]) => ({ nama, jumlah })),
      perhatian
    };
  };

  if (typeof module !== "undefined" && module.exports) module.exports = B; else root.BK = B;
})(typeof window !== "undefined" ? window : globalThis);

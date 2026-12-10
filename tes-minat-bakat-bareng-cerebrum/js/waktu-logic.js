/*
 * Logika planner belajar dan timer latihan (tanpa DOM, diuji di scripts/test-waktu.js).
 * Tanggal memakai teks "YYYY-MM-DD" dan hitungan UTC supaya zona waktu tidak menggeser hari.
 */
(function (root) {
  const W = {};
  const HARI = 864e5, pad = (n) => String(n).padStart(2, "0");
  const ms = (s) => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d); };
  const teks = (t) => { const d = new Date(t); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`; };

  /* Banyak sesi (1 sesi = 1 jam) untuk satu topik: dampak 3 = 4 sesi, 2 = 3, 1 = 2.
     Sudah "sedang" = separuh, sudah "kuat" = tidak dijadwalkan. */
  W.sesiTopik = function (t) {
    const dasar = { 1: 2, 2: 3, 3: 4 }[t.dampak] || 3;
    return t.status === "kuat" ? 0 : t.status === "sedang" ? Math.ceil(dasar / 2) : dasar;
  };

  /* antrian: topik berurutan menurut roadmap. selesai: { "idTopik#n": true }.
     jam: { wk, sab, min } jam belajar per hari. 7 hari terakhir sebelum ujian = revisi,
     hari Minggu di luar masa revisi = tryout dan evaluasi (tidak ada topik baru). */
  W.jadwal = function ({ mulai, ujian, jam, antrian, selesai }) {
    const awal = ms(mulai), akhir = ms(ujian);
    if (!(akhir > awal)) return { galat: "Tanggal ujian harus setelah hari ini." };
    const sesi = [];
    antrian.forEach((t) => {
      const total = W.sesiTopik(t);
      for (let n = 1; n <= total; n++) if (!selesai[`${t.id}#${n}`]) sesi.push({ key: `${t.id}#${n}`, topikId: t.id, nama: t.nama, subtes: t.subtes, n, dari: total });
    });
    const hari = [];
    let i = 0;
    for (let t = awal; t < akhir; t += HARI) {
      const dow = new Date(t).getUTCDay();
      const kap = Math.floor(dow === 0 ? jam.min : dow === 6 ? jam.sab : jam.wk) || 0;
      const sisaHari = (akhir - t) / HARI;
      const jenis = kap <= 0 ? "libur" : sisaHari <= 7 ? "revisi" : dow === 0 ? "tryout" : "belajar";
      const isi = [];
      if (jenis === "belajar") while (isi.length < kap && i < sesi.length) isi.push(sesi[i++]);
      hari.push({ tanggal: teks(t), dow, jenis, jam: kap, sesi: isi });
    }
    const sisa = {};
    sesi.slice(i).forEach((s) => { sisa[s.topikId] = sisa[s.topikId] || { nama: s.nama, sesi: 0 }; sisa[s.topikId].sesi++; });
    return { hari, tidakMuat: Object.values(sisa), totalSesi: sesi.length, terjadwal: i };
  };

  /* Ringkasan satu sesi latihan. detik[i] = waktu soal ke-i, lewati[i] = soal dilewati. */
  W.ringkasSesi = function ({ detik, lewati, menit, soal }) {
    const target = (menit * 60) / soal;
    const total = detik.reduce((a, b) => a + b, 0);
    const kelamaan = detik.map((d, k) => (d > target * 1.5 ? k : -1)).filter((k) => k >= 0);
    const terlama = detik.map((d, k) => [d, k]).sort((a, b) => b[0] - a[0]).slice(0, 3).filter((x) => x[0] > 0).map((x) => x[1]);
    return {
      target, total, avg: detik.length ? total / detik.length : 0, rasio: detik.length ? total / detik.length / target : 0,
      kelamaan, terlama, dilewati: (lewati || []).filter(Boolean).length, dikerjakan: detik.length
    };
  };

  /* Tren rasio (rata-rata waktu / target) dari sesi-sesi pada subtes yang sama, urut waktu.
     Rasio dipakai agar perubahan jumlah soal atau menit tidak merusak perbandingan. */
  W.tren = function (riwayat) {
    if (riwayat.length < 2) return null;
    const a = riwayat[0].rasio, b = riwayat[riwayat.length - 1].rasio;
    return { n: riwayat.length, pertama: a, terakhir: b, membaik: b < a - 0.02, memburuk: b > a + 0.02 };
  };

  /* 83 detik -> "1:23" */
  W.format = function (detik) {
    const s = Math.max(0, Math.round(detik));
    return `${Math.floor(s / 60)}:${pad(s % 60)}`;
  };

  if (typeof module !== "undefined" && module.exports) module.exports = W; else root.WAKTU = W;
})(typeof window !== "undefined" ? window : globalThis);

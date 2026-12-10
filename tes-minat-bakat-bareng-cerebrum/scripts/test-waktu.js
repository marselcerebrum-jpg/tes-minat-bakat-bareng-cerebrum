// Jalankan: node scripts/test-waktu.js
const assert = require("assert");
const W = require("../js/waktu-logic.js");

// Sesi per topik
assert.strictEqual(W.sesiTopik({ dampak: 3, status: "belum" }), 4);
assert.strictEqual(W.sesiTopik({ dampak: 2 }), 3);
assert.strictEqual(W.sesiTopik({ dampak: 1, status: "belum" }), 2);
assert.strictEqual(W.sesiTopik({ dampak: 3, status: "sedang" }), 2);
assert.strictEqual(W.sesiTopik({ dampak: 2, status: "sedang" }), 2);
assert.strictEqual(W.sesiTopik({ dampak: 3, status: "kuat" }), 0);

const antrian = [
  { id: "a", nama: "A", subtes: "pu", dampak: 3, status: "belum" },   // 4 sesi
  { id: "b", nama: "B", subtes: "pk", dampak: 2, status: "belum" },   // 3 sesi
  { id: "c", nama: "C", subtes: "pm", dampak: 3, status: "kuat" }     // 0 sesi
];
const jam = { wk: 2, sab: 3, min: 0 };

// Mulai Senin 2027-03-01, ujian jauh (ada tryout di hari Minggu bila jam minggu > 0)
let j = W.jadwal({ mulai: "2027-03-01", ujian: "2027-04-30", jam, antrian, selesai: {} });
assert.strictEqual(j.totalSesi, 7, "topik kuat tidak dijadwalkan");
assert.strictEqual(j.tidakMuat.length, 0);
assert.strictEqual(j.hari[0].tanggal, "2027-03-01");
assert.strictEqual(j.hari[0].sesi.length, 2, "Senin kapasitas 2 jam");
assert.strictEqual(j.hari[0].sesi[0].key, "a#1");
assert.strictEqual(j.hari.find((h) => h.dow === 0).jenis, "libur", "Minggu 0 jam = libur");

// Minggu dengan jam: jadi tryout, tanpa topik baru
j = W.jadwal({ mulai: "2027-03-01", ujian: "2027-04-30", jam: { wk: 1, sab: 1, min: 2 }, antrian, selesai: {} });
const minggu = j.hari.find((h) => h.dow === 0);
assert.strictEqual(minggu.jenis, "tryout");
assert.strictEqual(minggu.sesi.length, 0);

// 7 hari terakhir = revisi, tanpa topik baru
const hariTerakhir = j.hari[j.hari.length - 1];
assert.strictEqual(hariTerakhir.tanggal, "2027-04-29", "hari ujian tidak ikut");
assert.strictEqual(hariTerakhir.jenis, "revisi");
assert.strictEqual(hariTerakhir.sesi.length, 0);

// Sesi yang sudah selesai tidak dijadwalkan lagi dan sisanya bergeser maju
j = W.jadwal({ mulai: "2027-03-01", ujian: "2027-04-30", jam, antrian, selesai: { "a#1": true, "a#2": true } });
assert.strictEqual(j.totalSesi, 5);
assert.strictEqual(j.hari[0].sesi[0].key, "a#3");

// Tidak muat: ujian 10 hari lagi, 1 jam per hari, padahal butuh 7 sesi, 7 hari terakhir revisi
j = W.jadwal({ mulai: "2027-03-01", ujian: "2027-03-11", jam: { wk: 1, sab: 1, min: 1 }, antrian, selesai: {} });
assert(j.terjadwal < j.totalSesi && j.tidakMuat.length > 0, "harus melaporkan topik yang tidak muat");
assert.strictEqual(j.tidakMuat.reduce((a, t) => a + t.sesi, 0), j.totalSesi - j.terjadwal);

// Tanggal tidak valid
assert(W.jadwal({ mulai: "2027-03-01", ujian: "2027-03-01", jam, antrian, selesai: {} }).galat);
assert(W.jadwal({ mulai: "2027-03-05", ujian: "2027-03-01", jam, antrian, selesai: {} }).galat);

// Lintas pergantian bulan dan tahun
j = W.jadwal({ mulai: "2026-12-30", ujian: "2027-01-03", jam: { wk: 1, sab: 1, min: 1 }, antrian: [], selesai: {} });
assert.deepStrictEqual(j.hari.map((h) => h.tanggal), ["2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02"]);

// Ringkasan sesi: 4 soal, 2 menit total = target 30 detik/soal
let r = W.ringkasSesi({ detik: [20, 100, 25, 30], lewati: [false, false, true, false], menit: 2, soal: 4 });
assert.strictEqual(r.target, 30);
assert.strictEqual(r.total, 175);
assert.deepStrictEqual(r.kelamaan, [1], "hanya soal ke-2 melebihi 1,5x target (45 detik)");
assert.deepStrictEqual(r.terlama, [1, 3, 2]);
assert.strictEqual(r.dilewati, 1);
assert(Math.abs(r.rasio - 175 / 4 / 30) < 1e-9);
r = W.ringkasSesi({ detik: [], lewati: [], menit: 2, soal: 4 });
assert.strictEqual(r.avg, 0);

// Tren memakai rasio
assert.strictEqual(W.tren([{ rasio: 1.4 }]), null);
assert.strictEqual(W.tren([{ rasio: 1.4 }, { rasio: 1.2 }, { rasio: 1.0 }]).membaik, true);
assert.strictEqual(W.tren([{ rasio: 1.0 }, { rasio: 1.3 }]).memburuk, true);
assert.strictEqual(W.tren([{ rasio: 1.0 }, { rasio: 1.01 }]).membaik, false);

// Format
assert.strictEqual(W.format(83), "1:23");
assert.strictEqual(W.format(5), "0:05");
assert.strictEqual(W.format(-3), "0:00");

console.log("waktu-logic: semua uji lolos");

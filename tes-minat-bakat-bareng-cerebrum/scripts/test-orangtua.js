// Jalankan: node scripts/test-orangtua.js
const assert = require("assert"), O = require("../js/orangtua-logic.js");
const tipe = { I: { id: "Pemikir" }, S: { id: "Penolong" }, A: { id: "Kreator" } };
const subtes = [{ id: "pu", nama: "Penalaran Umum" }, { id: "pm", nama: "Penalaran Matematika" }, { id: "lbi", nama: "Literasi Indonesia" }];
const t = (r) => O.teks(r);

// Kosong: tidak error, semua bagian menyatakan belum ada
let r = O.ringkas({ subtes, tipe, hariIni: "2026-12-10" });
assert.ok(t(r).includes("Belum mengerjakan tes minat.") && t(r).includes("Belum menyusun pilihan jurusan.") && t(r).includes("Belum mencatat skor tryout."));
assert.strictEqual(r.bagian.length, 5);
assert.ok(t(r).includes("Belum mengisi nilai rapor per mapel."));

// Terisi
r = O.ringkas({ tipe, subtes, hariIni: "2026-12-10",
  hasil: { kode: "ISA", atas: ["Psikologi", "Pendidikan"] },
  strategi: { jalur: "snbt", pil: { snbp: [{}], snbt: [{ nama: "Psikologi UI", jenjang: "S1", k: 3.05 }, { nama: "", jenjang: "S1" }] } },
  belajar: { target: 640, skor: { pu: 560, pm: 500, lbi: 650 } },
  planner: { ujian: "2027-04-20", selesai: { a: true, b: false, c: true } }, mapel: [{ nama: "Ilmu atau Sains Kedokteran", skor: 89 }] });
const x = t(r);
assert.ok(x.includes("Kode minat ISA: Pemikir, Penolong, Kreator."));
assert.ok(x.includes("Pilihan 1: Psikologi UI (S1), keketatan 3,05%.") && !x.includes("Pilihan 2"), "entri tanpa nama dibuang");
assert.ok(x.includes("Penalaran Matematika (kurang 140), Penalaran Umum (kurang 80)") && !x.includes("Literasi Indonesia ("), "urut dari selisih terbesar, yang sudah lewat target tidak masuk");
assert.ok(x.includes("dalam 131 hari") && x.includes("dicentang: 2"));
assert.ok(x.includes("Ilmu atau Sains Kedokteran (89)"));
assert.ok(O.ringkas({ subtes, tipe, hariIni: "2027-05-01", planner: { ujian: "2027-04-20" } }).bagian[3].baris.some((b) => b.includes("sudah lewat")));
assert.ok(O.ringkas({ subtes, tipe, hariIni: "2027-04-20", planner: { ujian: "2027-04-20" } }).bagian[3].baris.some((b) => b.includes("hari ini")));
// Data rusak tidak membuat error
assert.doesNotThrow(() => O.ringkas({ subtes, tipe, hariIni: "x", hasil: { kode: "??" }, strategi: { jalur: "snbp" }, belajar: {}, planner: { ujian: "salah" } }));
console.log("orangtua-logic: semua uji lolos");

// Jalankan: node scripts/test-strategi.js
const assert = require("assert");
const S = require("../js/strategi-logic.js");

// Komposisi SNBT
const ok = (j) => S.cekKomposisi(j).ok;
assert(ok(["S1"]) && ok(["D3"]) && ok(["S1", "D4"]) && ok(["D3", "D3"]));
assert(ok(["S1", "S1", "D4"]) && ok(["S1", "D4", "D3"]) && ok(["D3", "D4", "D4"]));
assert(!ok(["S1", "S1", "S1"]), "3 S1 tidak boleh");
assert(!ok(["D4", "D4", "D4"]), "3 vokasi tanpa D3 tidak boleh");
assert(ok(["S1", "S1", "D4", "D3"]) && ok(["S1", "D4", "D4", "D3"]));
assert(!ok(["S1", "S1", "D4", "D4"]), "4 pilihan tanpa D3 tidak boleh");
assert(!ok(["S1", "S1", "S1", "D3"]), "3 akademik + 1 vokasi tidak boleh");
assert(!ok([]) && !ok(["S1", "S1", "D4", "D3", "D3"]));

// Zona skor
assert.strictEqual(S.zonaSnbt([660, 670, 655]).zona, "tinggi");
assert.strictEqual(S.zonaSnbt([610, 640]).zona, "menengah");
assert.strictEqual(S.zonaSnbt([590, 599, 580]).zona, "rendah");
assert.strictEqual(S.zonaSnbt([650]).zona, "tinggi");
assert.strictEqual(S.zonaSnbt([560, 640, 600]).stabil, false, "rentang 80 = belum stabil");
assert.strictEqual(S.zonaSnbt([]), null);

// Urutan: contoh dari panduan (UI 3,05 -> UB 9,36 -> D4 UB 8,03)
const u = S.cekUrutan([{ k: 3.05, nama: "UI" }, { k: 9.36, nama: "UB" }, { k: 8.03, nama: "D4" }]);
assert.strictEqual(u.length, 1);
assert.strictEqual(u[0].jenis, "info");
assert.strictEqual(S.cekUrutan([{ k: 9, nama: "A" }, { k: 3, nama: "B" }])[0].jenis, "salah");

// SNBP
assert(!S.cekSnbp([]).ok && !S.cekSnbp([{}, {}, {}]).ok);
assert(S.cekSnbp([{}]).ok);
assert(!S.cekSnbp([{}, {}]).ok);
assert(S.cekSnbp([{}, { provinsiSama: true }]).ok);

const kuat = S.nilaiSnbp({ rapor: 92, tren: "naik", ranking: 5, akreditasi: "A", prestasi: true, alumni: true, lintas: false, tka: 90, pesaing: false });
assert.strictEqual(kuat.hasil, "kuat");
const lemah = S.nilaiSnbp({ rapor: 80, tren: "turun", ranking: 80, akreditasi: "C", prestasi: false, alumni: false, lintas: true, tka: 70, pesaing: true });
assert.strictEqual(lemah.hasil, "lemah");
assert.strictEqual(S.nilaiSnbp({ rapor: 88, tren: "stabil", ranking: 10, akreditasi: "A", prestasi: false, alumni: true, lintas: false, tka: NaN, pesaing: false }).netral.some((x) => x.label === "Skor TKA"), true, "TKA kosong dilewati");

// Pita, tren, saran
assert.strictEqual(S.pita(3.05), "Sangat ketat");
assert.strictEqual(S.pita(10), "Ketat");
assert.strictEqual(S.pita(15), "Sedang");
assert.strictEqual(S.pita(15.1), "Lebih longgar");
assert.strictEqual(S.tren(23, 24).arah, "turun");
assert.strictEqual(S.tren(63, 63), null);
assert.strictEqual(S.saranZona("rendah", [{ k: 9 }]).length, 1);
assert.strictEqual(S.saranZona("rendah", [{ k: 30 }]).length, 0);

console.log("strategi-logic: semua uji lolos");

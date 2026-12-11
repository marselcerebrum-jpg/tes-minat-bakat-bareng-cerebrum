// Jalankan: node scripts/test-belajar.js
const assert = require("assert");
const B = require("../js/belajar-logic.js");
const { SUBTES, TOPIK } = require("../js/belajar-data.js");

// Data: 7 subtes, id topik unik, tiap topik menunjuk subtes yang ada, dampak 1-3, tiap subtes punya topik
assert.strictEqual(SUBTES.length, 7);
assert.strictEqual(new Set(TOPIK.map((t) => t.id)).size, TOPIK.length, "id topik unik");
TOPIK.forEach((t) => { assert(SUBTES.some((s) => s.id === t.subtes), t.id); assert(t.dampak >= 1 && t.dampak <= 3, t.id); });
SUBTES.forEach((s) => assert(TOPIK.some((t) => t.subtes === s.id), "topik untuk " + s.id));

const skor = { pu: 560, ppu: 640, pbm: 600, pk: 520, lbi: 650, lbe: 580, pm: 500 };

// Prioritas: urut dari selisih terbesar, 3 fokus, yang di atas target = jaga
const p = B.prioritas(SUBTES, skor, 640);
assert.deepStrictEqual(p.daftar.map((s) => s.id), ["pm", "pk", "pu", "lbe", "pbm", "ppu", "lbi"]);
assert.deepStrictEqual(p.daftar.map((s) => s.tingkat), ["fokus", "fokus", "fokus", "perkuat", "perkuat", "jaga", "jaga"]);
assert.strictEqual(p.daftar[0].gap, 140);
assert.strictEqual(p.potensi, Math.round((140 + 120 + 80 + 60 + 40) / 7));

// Roadmap: hanya subtes di bawah target, subtes "jaga" tidak muncul
const r = B.roadmap(TOPIK, p, {});
assert(r.length > 0 && r.every((t) => t.subtes !== "ppu" && t.subtes !== "lbi"));
assert.strictEqual(r[0].subtes, "pm", "subtes dengan selisih terbesar dan topik berdampak 3 di depan");
assert(r.filter((t) => t.tahap === 1).every((t) => t.nilai >= r.filter((x) => x.tahap === 3).reduce((m, x) => Math.max(m, x.nilai), 0)));

// Topik yang sudah kuat turun ke tahap 3
const kuat = B.roadmap(TOPIK, p, { [r[0].id]: "kuat" });
assert.strictEqual(kuat.find((t) => t.id === r[0].id).tahap, 3);
assert.strictEqual(kuat.find((t) => t.id === r[0].id).status, "kuat");
// Status tak dikenal dianggap "belum"
assert.strictEqual(B.roadmap(TOPIK, p, { [r[0].id]: "ngawur" })[0].id, r[0].id);

// Semua di atas target: tidak ada roadmap
assert.deepStrictEqual(B.roadmap(TOPIK, B.prioritas(SUBTES, skor, 400), {}), []);

// Validasi masukan
assert.strictEqual(B.cekMasukan(SUBTES, skor, 640), "");
assert(B.cekMasukan(SUBTES, skor, NaN).includes("target"));
assert(B.cekMasukan(SUBTES, Object.assign({}, skor, { pk: NaN }), 640).includes("Pengetahuan Kuantitatif"));

console.log("belajar-logic: semua uji lolos");

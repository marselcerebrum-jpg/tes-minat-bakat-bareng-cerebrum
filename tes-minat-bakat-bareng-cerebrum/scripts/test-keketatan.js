const assert = require("assert");
const K = require("../js/keketatan-logic.js");
global.window = global; require("../js/keketatan-data.js");
const D = window.KETAT_DATA;

assert.strictEqual(D.prodi.length, 5142);
assert.strictEqual(Object.keys(D.ptn).length, 146);
assert.strictEqual(D.prodi.reduce((s, r) => s + r[5], 0), 189017, "total daya tampung 2026 = paparan resmi");
assert(D.prodi.every((r) => r.length === 16 && D.ptn[r[2]] && D.jenjang[r[3]] && D.jenis[r[4]]), "format baris");

assert.strictEqual(K.pct(391, 55), 14.07);
assert.strictEqual(K.pct(0, 10), null);
assert.strictEqual(K.pct(10, 50), 100);
assert.strictEqual(K.pita(5), "Sangat ketat");
assert.strictEqual(K.pita(15), "Sedang");
assert.strictEqual(K.pita(15.01), "Lebih longgar");
assert.strictEqual(K.pita(null), "Belum ada data");

/* Prodi pertama di data = Pendidikan Dokter Hewan USK: 2021 peminat 391, kuota 55 */
const b = K.baris(D.prodi[0], D);
assert.strictEqual(b.nama, "PENDIDIKAN DOKTER HEWAN");
assert.strictEqual(b.ptn, "UNIVERSITAS SYIAH KUALA");
assert.strictEqual(b.tahun[0].pct, 14.07);
assert.strictEqual(b.tahun.length, 5);

const kedok = K.cari(D, { q: "kedokteran universitas indonesia" }, "ketat");
assert(kedok.length > 0 && kedok.every((x) => /KEDOKTERAN/.test(x.nama) && /INDONESIA/.test(x.ptn)), "cari multi-kata");
for (let i = 1; i < kedok.length; i++) assert((kedok[i - 1].kini.pct ?? 1e9) <= (kedok[i].kini.pct ?? 1e9), "urut ketat");
assert.strictEqual(K.cari(D, { q: "" }, "nama").length, 5142);
assert(K.cari(D, { q: "", jenjang: "D" }, "nama").every((x) => x.jenjang === "Diploma Tiga"));
assert.strictEqual(K.cari(D, { q: "zzzzqx" }, "nama").length, 0);

assert(/Makin ketat/.test(K.tren({ tahun: [{ t: 2021, pct: 20 }, { t: 2025, pct: 10 }] })));
assert(/Makin longgar/.test(K.tren({ tahun: [{ t: 2021, pct: 5 }, { t: 2025, pct: 9 }] })));
assert(/stabil/.test(K.tren({ tahun: [{ t: 2021, pct: 5 }, { t: 2025, pct: 6 }] })));
assert(/belum cukup/.test(K.tren({ tahun: [{ t: 2021, pct: null }, { t: 2025, pct: 6 }] })));


assert(/1,45%/.test(K.tren({ tahun: [{ t: 2024, pct: 1.45 }, { t: 2025, pct: 1.56 }] })), "koma desimal");

/* keStrategi: isi slot kosong, tambah pilihan 2, tolak ke-3 dan duplikat */
const ugm = K.cari(D, { q: "kedokteran gadjah mada" }, "nama")[0];
const ui = K.cari(D, { q: "kedokteran universitas indonesia" }, "nama")[0];
const itb = K.cari(D, { q: "teknik sipil institut teknologi bandung" }, "nama")[0];
let r = K.keStrategi(null, ugm);
assert(r.ok && r.st.jalur === "SNBP" && r.st.pil.snbp[0].nama.startsWith("KEDOKTERAN, UNIVERSITAS GADJAH MADA"));
assert.strictEqual(r.st.pil.snbp[0].k, ugm.kini.pct);
assert.strictEqual(r.st.pil.snbp[0].ini, ugm.kuota);
assert.strictEqual(r.st.pil.snbp[0].lalu, ugm.kini.dt);
assert.deepStrictEqual(r.st.pil.snbt, [{ jenjang: "S1" }], "SNBT tidak disentuh");
assert(!K.keStrategi(r.st, ugm).ok, "duplikat ditolak");
r = K.keStrategi(r.st, ui); assert(r.ok && r.st.pil.snbp.length === 2 && /pilihan 2/.test(r.pesan));
assert(!K.keStrategi(r.st, itb).ok && /penuh/.test(K.keStrategi(r.st, itb).pesan), "ke-3 ditolak");
const lama = { jalur: "SNBT", pil: { snbp: [{ nama: "", k: "" }], snbt: [{ nama: "X" }] }, skor: "600" };
r = K.keStrategi(lama, ugm); assert(r.ok && r.st.jalur === "SNBP" && r.st.skor === "600" && r.st.pil.snbp.length === 1 && r.st.pil.snbt[0].nama === "X");



/* alternatif: nama+jenjang sama, PTN lain, lebih longgar, urut dari yang paling mendekati */
const kd = K.cari(D, { q: "kedokteran gadjah mada" }, "nama")[0];
const alt = K.alternatif(D, kd, 5);
assert(alt.length > 0 && alt.length <= 5);
assert(alt.every((x) => x.nama === kd.nama && x.jenjang === kd.jenjang && x.kode !== kd.kode && x.kini.pct >= kd.kini.pct * 1.5 && x.kini.peminat >= 20));
for (let i = 1; i < alt.length; i++) assert(alt[i - 1].kini.pct <= alt[i].kini.pct, "urut naik");
assert.deepStrictEqual(K.alternatif(D, Object.assign({}, kd, { kini: { pct: null } })), []);
assert.strictEqual(K.byKode(D, kd.kode).nama, kd.nama);
assert.strictEqual(K.byKode(D, "xxx"), null);



/* tautan rumpun: setiap rumpun hasil tes punya prodi, dan pencocokan hanya pada nama prodi */
global.window = global; require("../js/riasec.js");
const R = window.RIASEC.rumpun;
for (const k of Object.keys(R)) {
  const url = K.tautan(k, R[k].label);
  assert(/^keketatan\.html\?p=1&q=/.test(url), k);
  const q = decodeURIComponent(url.split("q=")[1]);
  assert(K.cari(D, { q, namaSaja: true }, "nama").length > 0, "rumpun tanpa prodi: " + k);
}
const elektro = K.cari(D, { q: decodeURIComponent(K.tautan("elektro", "x").split("q=")[1]), namaSaja: true }, "nama");
assert(elektro.every((x) => /ELEKTRO|TELEKOMUNIKASI/.test(x.nama)), "tidak ada prodi lain yang ikut");
assert(K.cari(D, { q: "=kedokteran" }, "nama").every((x) => x.nama === "KEDOKTERAN"), "pencocokan persis");
assert(K.cari(D, { q: "teknik elektro|ilmu hukum" }, "nama").length > K.cari(D, { q: "ilmu hukum" }, "nama").length, "alternatif |");

console.log("test-keketatan: lolos");

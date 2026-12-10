// Jalankan: node scripts/test-mapel.js
const assert = require("assert"), D = require("../js/mapel-data.js"), M = require("../js/mapel-logic.js");

// Data: 59 kelompok berurutan, semua id mapel dikenal, hanya baris 32 yang tanpa mapel
assert.strictEqual(D.KELOMPOK.length, 59);
D.KELOMPOK.forEach((k, i) => assert.strictEqual(k.no, i + 1));
const id = new Set(D.MAPEL.map((m) => m.id));
D.KELOMPOK.forEach((k) => k.opsi.forEach((o) => assert.ok(id.has(o), k.nama + ": mapel tak dikenal " + o)));
assert.deepStrictEqual(D.KELOMPOK.filter((k) => !k.opsi.length).map((k) => k.no), [32]);
// Cuplikan yang dicek ke dokumen: Kedokteran, Hukum, Psikologi, Teknik
const per = (n) => D.KELOMPOK[n - 1].opsi.join(",");
assert.strictEqual(per(36), "biologi,kimia"); assert.strictEqual(per(46), "sosiologi,pancasila");
assert.strictEqual(per(9), "sosiologi,mat"); assert.strictEqual(per(33), "fisika,kimia,mat-tl");

// Kurikulum 2013: 59 baris per peminatan, id dikenal, beda dengan Merdeka di baris yang memang beda
["ipa", "ips", "bahasa"].forEach((kur) => { const L = D.untuk(kur); assert.strictEqual(L.length, 59); L.forEach((k, i) => { assert.strictEqual(k.no, i + 1); k.opsi.forEach((o) => assert.ok(id.has(o), kur + " " + k.no + " " + o)); }); });
assert.strictEqual(D.untuk("merdeka"), D.KELOMPOK);
assert.strictEqual(D.untuk("ips")[10].teks, "Fisika dan/atau Geografi"); assert.strictEqual(D.untuk("ipa")[10].teks, "Fisika dan/atau Matematika dari kelompok peminatan MIPA");
assert.strictEqual(D.untuk("bahasa")[4].teks, "Antropologi"); assert.strictEqual(D.untuk("ipa")[4].teks, "Sejarah Indonesia");
assert.deepStrictEqual(D.untuk("ips").filter((k) => !k.opsi.length).map((k) => k.no), [32]);
assert.strictEqual(M.cocok({ biologi: 80, kimia: 90 }, D.untuk("ips")).dinilai.find((k) => k.no === 41).skor, 80, "IPS Kesmas: Sosiologi dan/atau Biologi, hanya Biologi diisi");

// Validasi
const v = M.validasi({ mat: "88,5", kimia: "", fisika: "101", biologi: "abc", ekonomi: " 90 " });
assert.deepStrictEqual(v.nilai, { mat: 88.5, ekonomi: 90 });
assert.deepStrictEqual(v.galat.sort(), ["biologi", "fisika"]);

// Pencocokan
const r = M.cocok({ biologi: 92, kimia: 86, mat: 80 }, D.KELOMPOK);
const top = r.dinilai.map((k) => k.nama);
assert.ok(r.dinilai.filter((k) => k.skor === 92).some((k) => k.nama === "Biologi"), "kelompok berbasis Biologi (92) di puncak");
assert.strictEqual(r.dinilai[0].skor, 92); assert.ok(r.dinilai.every((k, i, a) => !i || a[i - 1].skor >= k.skor), "urut dari skor tertinggi");
assert.strictEqual(r.dinilai[0].tingkat, "kuat");
const med = r.dinilai.find((k) => k.no === 36);
assert.strictEqual(med.skor, 89, "Kedokteran = rata-rata biologi dan kimia");
assert.strictEqual(med.tingkat, "kompetitif");
assert.strictEqual(r.dinilai.find((k) => k.no === 9).skor, 80, "Psikologi hanya memakai mat yang diisi");
assert.ok(r.belum.some((k) => k.no === 17), "butuh Matematika Tingkat Lanjut yang belum diisi");
assert.ok(!r.dinilai.some((k) => k.no === 17));
assert.deepStrictEqual(r.khusus.map((k) => k.no), [32]);
assert.strictEqual(r.dinilai.length + r.belum.length + r.khusus.length, 59, "semua kelompok terhitung sekali");
assert.strictEqual(M.cocok({}, D.KELOMPOK).dinilai.length, 0, "tanpa nilai tidak ada yang dinilai");
assert.strictEqual(M.tingkat(86.9), "perlu"); assert.strictEqual(M.tingkat(87), "kompetitif"); assert.strictEqual(M.tingkat(90), "kuat");
// Gabungan dengan tes minat
const RI = { kedokteran: { label: "Kedokteran" }, informatika: { label: "Informatika & Ilmu Komputer" }, pgsd: { label: "Pendidikan Guru SD" } };
Object.keys(D.RUMPUN).forEach((k) => D.RUMPUN[k].forEach((n) => assert.ok(n >= 1 && n <= 59, k)));
const gb = M.gabung({ biologi: 92, kimia: 86 }, ["Kedokteran", "Informatika & Ilmu Komputer", "Pendidikan Guru SD", "Tak dikenal"], RI, D.RUMPUN, D.KELOMPOK);
assert.strictEqual(gb[0].skor, 89); assert.strictEqual(gb[0].tingkat, "kompetitif");
assert.strictEqual(gb[1].skor, null); assert.deepStrictEqual(gb[1].perlu, ["Matematika Tingkat Lanjut"]);
assert.strictEqual(gb[2].skor, null); assert.strictEqual(gb[2].perlu.length, 1, "Pendidikan: mengikuti prodi");
assert.deepStrictEqual(gb[3].kelompok, [], "label tak dikenal tidak membuat galat");
console.log("mapel-logic: semua uji lolos");

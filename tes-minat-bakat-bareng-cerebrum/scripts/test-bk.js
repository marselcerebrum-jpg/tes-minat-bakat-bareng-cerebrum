// Jalankan: node scripts/test-bk.js
const assert = require("assert"), B = require("../js/bk-logic.js");
const s = (o) => Object.assign({ nama: "X", kode: "", atas: "", stratJalur: "", posisi: "", pilihan: "" }, o);

assert.deepStrictEqual(B.alasan(s({})), ["Belum mengerjakan tes minat"]);
assert.deepStrictEqual(B.alasan(s({ kode: "ISA" })), ["Belum menyusun strategi jurusan"]);
assert.deepStrictEqual(B.alasan(s({ kode: "ISA", stratJalur: "SNBP", posisi: "lemah: 1 pendukung, 3 tantangan", pilihan: "1. a\n2. b" })), ["Posisi SNBP masih lemah"]);
assert.deepStrictEqual(B.alasan(s({ kode: "ISA", stratJalur: "SNBT", posisi: "tryout rata-rata 560 (rendah)", pilihan: "1. a" })), ["Rata-rata tryout masih di zona rendah", "Baru 1 pilihan, belum ada cadangan"]);
assert.deepStrictEqual(B.alasan(s({ kode: "ISA", stratJalur: "SNBP", posisi: "kuat: 4 pendukung, 1 tantangan", pilihan: "1. a\n2. b" })), []);

const r = B.ringkas({ total: 5, siswa: [
  s({ nama: "A", kode: "ISA", atas: "Psikologi | Pendidikan", stratJalur: "SNBP", posisi: "seimbang: 2 pendukung, 2 tantangan", pilihan: "1. a\n2. b" }),
  s({ nama: "B", kode: "IRC", atas: "Teknik" }),
  s({ nama: "C" }),
] });
assert.strictEqual(r.total, 5); assert.strictEqual(r.izin, 3); assert.strictEqual(r.tanpaIzin, 2);
assert.strictEqual(r.sudahTes, 2); assert.strictEqual(r.sudahStrategi, 1);
assert.strictEqual(r.sebaran.find((x) => x.tipe === "I").jumlah, 2);
assert.deepStrictEqual(r.rumpun, [{ nama: "Psikologi", jumlah: 1 }, { nama: "Teknik", jumlah: 1 }]);
assert.deepStrictEqual(r.perhatian.map((x) => x.nama), ["B", "C"]);
assert.deepStrictEqual(B.ringkas({}).perhatian, [], "data kosong tidak error");
console.log("bk-logic: semua uji lolos");

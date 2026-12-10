// Jalankan: node scripts/test-code-gs.js
// Menguji simpanHasil_ dan simpanStrategi_ di Code.gs dengan Sheet tiruan (tanpa menyentuh Google).
const fs = require("fs"), vm = require("vm"), assert = require("assert"), path = require("path");

const ID = "TMB-261210-ABC123";
const rows = [["Waktu Daftar", "ID Peserta", "Nama", "NPSN", "Izin Guru BK", "WhatsApp"], ["t", ID, "Budi", "20100001", "Ya", "0812"],
  ["t", "TMB-261210-AAAAAA", "Sari", "20100001", "Tidak", "0813"], ["t", "TMB-261210-BBBBBB", "Lain", "20999999", "Ya", "0814"]];
const sekolahRows = [["NPSN", "Nama Sekolah", "PIN BK"], ["20100001", "SMAN 1 Contoh", "4821"], ["20200002", "SMAN 2 Tanpa PIN", ""]];
const cacheMem = {};
const sheetDari = (r) => ({ getLastColumn: () => r[0].length, getLastRow: () => r.length,
  getRange: () => ({ getValues: () => [r[0].slice()], getDisplayValues: () => r.slice(1) }) });
const sh = {
  getLastColumn: () => rows[0].length, getLastRow: () => rows.length,
  getRange: (r, c) => ({
    getValues: () => [rows[0].slice()], getDisplayValues: () => rows.slice(1),
    setValue: (v) => { rows[r - 1][c - 1] = v; return { setFontWeight() {} }; }, setFontWeight() {}
  })
};
const ctx = {
  Utilities: { formatDate: () => "NOW" }, LockService: {}, CacheService: { getScriptCache: () => ({ get: (k) => cacheMem[k] || null, put: (k, v) => { cacheMem[k] = v; }, remove: (k) => { delete cacheMem[k]; } }) },
  SpreadsheetApp: { getActive: () => ({ getSheetByName: (n) => n === "Sekolah" ? sheetDari(sekolahRows) : sh }) },
  ContentService: { createTextOutput: (s) => ({ s, setMimeType() { return this; } }), MimeType: { JSON: 1 } }
};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, "../apps-script/Code.gs"), "utf8"), ctx);
const lock = { waitLock() {} };
const nilai = (k) => rows[1][rows[0].indexOf(k)];
const j = (o) => JSON.parse(o.s);

// Hasil tes
const skor = { R: 10, I: 90, A: 70, S: 60, E: 20, C: 30 };
assert.strictEqual(j(ctx.simpanHasil_({ id: ID, kode: "ISA", skor, jalur: "SNBT", atas: ["Psikologi"] }, lock)).ok, true);
assert.strictEqual(nilai("Kode Holland"), "ISA");
assert.strictEqual(nilai("Skor I"), 90);
assert.strictEqual(j(ctx.simpanHasil_({ id: ID, kode: "XXX", skor }, lock)).ok, false);
assert.strictEqual(j(ctx.simpanHasil_({ id: "TMB-261210-ZZZZZZ", kode: "ISA", skor }, lock)).ok, false);

// Strategi
const baris = rows.length;
assert.strictEqual(j(ctx.simpanStrategi_({ id: ID, jalur: "SNBT", posisi: "tryout rata-rata 640 (menengah)", pilihan: ["Ilmu Politik UI | S1 | keketatan 3,05%", "=HYPERLINK(1)", ""] }, lock)).ok, true);
assert.strictEqual(nilai("Strategi Jalur"), "SNBT");
assert.strictEqual(nilai("Strategi Pilihan"), "1. Ilmu Politik UI | S1 | keketatan 3,05%\n2. '=HYPERLINK(1)", "rumus diamankan, entri kosong dibuang");
assert.strictEqual(nilai("Strategi Diperbarui"), "NOW");
assert.strictEqual(j(ctx.simpanStrategi_({ id: ID, jalur: "SNBP", posisi: "", pilihan: ["Hukum UB"] }, lock)).ok, true, "boleh disimpan ulang");
assert.strictEqual(nilai("Strategi Pilihan"), "1. Hukum UB", "menimpa, bukan menambah");
assert.strictEqual(rows.length, baris, "tidak membuat baris baru");
assert.strictEqual(j(ctx.simpanStrategi_({ id: ID, jalur: "UTBK", pilihan: ["x"] }, lock)).ok, false);
assert.strictEqual(j(ctx.simpanStrategi_({ id: ID, jalur: "SNBP", pilihan: [] }, lock)).ok, false);
assert.strictEqual(j(ctx.simpanStrategi_({ id: ID, jalur: "SNBP", pilihan: [" "] }, lock)).ok, false);
assert.strictEqual(j(ctx.simpanStrategi_({ id: "salah", jalur: "SNBP", pilihan: ["x"] }, lock)).ok, false);
assert.strictEqual(j(ctx.simpanStrategi_({ id: "TMB-261210-ZZZZZZ", jalur: "SNBP", pilihan: ["x"] }, lock)).ok, false);

// Guru BK: NPSN + PIN, hanya siswa berizin, tanpa WhatsApp
const bk = (npsn, pin) => j(ctx.bkLihat_({ npsn, pin }));
let r = bk("20100001", "4821");
assert.strictEqual(r.ok, true); assert.strictEqual(r.sekolah, "SMAN 1 Contoh");
assert.strictEqual(r.total, 2, "dua pendaftar dari sekolah ini"); assert.strictEqual(r.siswa.length, 1, "hanya yang berizin");
assert.strictEqual(r.siswa[0].nama, "Budi"); assert.ok(!JSON.stringify(r).includes("0812"), "WhatsApp tidak bocor");
assert.ok(!JSON.stringify(r).includes("Lain"), "siswa sekolah lain tidak tampil");
assert.strictEqual(bk("20100001", "0000").ok, false, "PIN salah");
assert.strictEqual(bk("20200002", "").ok, false, "PIN kosong ditolak");
assert.strictEqual(bk("20200002", "x").ok, false, "sekolah tanpa PIN tidak bisa dibuka");
assert.strictEqual(bk("123", "4821").ok, false, "NPSN harus 8 angka");
for (let i = 0; i < 5; i++) bk("20100001", "salah");
assert.strictEqual(bk("20100001", "4821").ok, false, "terkunci setelah 5 kali gagal, bahkan dengan PIN benar");
assert.ok(bk("20100001", "4821").pesan.includes("Terlalu banyak"));

// Pencabutan izin: hanya arah cabut, menimpa kolom, tidak membuat baris baru
const n0 = rows.length;
assert.strictEqual(j(ctx.cabutIzin_({ id: ID, izin: false }, lock)).ok, true);
assert.strictEqual(nilai("Izin Guru BK"), "Tidak"); assert.strictEqual(nilai("Izin Dicabut"), "NOW"); assert.strictEqual(rows.length, n0);
for (const k in cacheMem) delete cacheMem[k];   // buka kunci dari uji sebelumnya
assert.strictEqual(bk("20100001", "4821").siswa.length, 0, "setelah dicabut tidak tampil lagi");
assert.strictEqual(j(ctx.cabutIzin_({ id: ID, izin: true }, lock)).ok, false, "tidak bisa membuka izin lewat ID");
assert.strictEqual(j(ctx.cabutIzin_({ id: ID }, lock)).ok, false);
assert.strictEqual(j(ctx.cabutIzin_({ id: "salah", izin: false }, lock)).ok, false);
assert.strictEqual(j(ctx.cabutIzin_({ id: "TMB-261210-ZZZZZZ", izin: false }, lock)).ok, false);

console.log("Code.gs: semua uji lolos");

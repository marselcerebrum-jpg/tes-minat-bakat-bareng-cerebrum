/**
 * Backend Tes Minat & Bakat Bareng Cerebrum (Google Apps Script)
 *
 * Cara pasang (detail di README.md):
 * 1. Buka Google Sheet > Extensions > Apps Script, tempel seluruh isi file ini.
 * 2. Pilih fungsi "setup" lalu klik Run (sekali saja, izinkan akses).
 * 3. Deploy > New deployment > Web app
 *      Execute as: Me   |   Who has access: Anyone
 * 4. Salin URL Web App ke js/config.js (APPS_SCRIPT_URL).
 *
 * Tab yang dipakai:
 *   Peserta : data pendaftar (diisi otomatis oleh web)
 *   Syarat  : daftar syarat yang tampil di pop-up. EDIT DI SINI untuk mengubah syarat.
 *   Sekolah : daftar sekolah untuk pilihan "Asal sekolah" (diisi dari export Centil)
 */

var VERSI_BACKEND = '2026.10.14';
var SHEET_PESERTA = 'Peserta';
var SHEET_SYARAT = 'Syarat';
var SHEET_SEKOLAH = 'Sekolah';
var SHEET_PENGATURAN = 'Pengaturan';
var NAMA_FOLDER = 'Bukti Syarat - Tes Minat & Bakat Bareng Cerebrum';
var TZ = 'Asia/Jakarta';
var MAX_FILE_BYTES = 5 * 1024 * 1024;

var HEADER_PESERTA = ['Waktu Daftar', 'ID Peserta', 'Nama', 'WhatsApp', 'Asal Sekolah', 'NPSN', 'Persetujuan', 'Bukti Syarat'];
var HEADER_SYARAT = ['No', 'Syarat', 'Link (opsional)', 'Aktif (Ya/Tidak)'];
var HEADER_SEKOLAH = ['NPSN', 'Nama Sekolah', 'Kabupaten/Kota', 'Provinsi'];
var HEADER_PENGATURAN = ['Kunci (jangan diubah)', 'Nilai', 'Keterangan'];
var ISI_PENGATURAN = [
  ['grup_umum', '', 'Link grup untuk semua peserta: link grup WhatsApp (https://chat.whatsapp.com/...) atau halaman pilihan grup (misalnya https://app.cerebrum.id/link). Dipakai jika grup per rumpun di bawah kosong.'],
  ['grup_saintek', '', 'Link grup WhatsApp untuk peserta yang rekomendasi utamanya rumpun Saintek (opsional)'],
  ['grup_soshum', '', 'Link grup WhatsApp untuk peserta yang rekomendasi utamanya rumpun Soshum (opsional)'],
  ['grup_campuran', '', 'Link grup WhatsApp untuk rumpun campuran, misalnya Psikologi, DKV, Pendidikan (opsional)'],
  ['wa_sales', '', 'Nomor WhatsApp tim sales untuk tombol konsultasi. Lebih dari satu? Pisahkan dengan koma. Peserta dibagi bergiliran secara otomatis.'],
  ['link_tryout', 'https://app.cerebrum.id', 'Link aplikasi atau web untuk tombol Tryout SNBT'],
  ['teks_tryout', 'Ikut Tryout SNBT 2027 GRATIS', 'Teks tombol tryout'],
  ['link_strategi', '', 'Opsional. Link tombol Strategi Pemilihan Jurusan di halaman hasil. Kosong = memakai halaman bawaan (strategi.html).'],
  ['teks_referral', '', 'Teks ajakan di bagian "Ajak teman" pada halaman hasil, misalnya info hadiah referral. Kosongkan untuk teks bawaan.'],
  ['teks_konsultasi', '', 'Teks ajakan di kartu "Konsultasi gratis". Kosongkan untuk teks bawaan.']
];
var POLA_ID = /^TMB-\d{6}-[A-Z0-9]{6}$/;

/* ---------- Setup (jalankan sekali) ---------- */
function setup() {
  var ss = SpreadsheetApp.getActive();

  var peserta = getOrCreateSheet_(ss, SHEET_PESERTA, HEADER_PESERTA);
  peserta.getRange('D:D').setNumberFormat('@');   // WhatsApp sebagai teks
  peserta.getRange('F:F').setNumberFormat('@');   // NPSN sebagai teks

  var syarat = getOrCreateSheet_(ss, SHEET_SYARAT, HEADER_SYARAT);
  if (syarat.getLastRow() < 2) {
    syarat.getRange(2, 1, 2, 4).setValues([
      [1, 'Follow Instagram @cerebrum.id', 'https://www.instagram.com/cerebrum.id/', 'Ya'],
      [2, 'Like, save, repost, dan tag 3 teman kamu di kolom komentar postingan Cerebrum', '', 'Ya']
    ]);
  }

  var sekolah = getOrCreateSheet_(ss, SHEET_SEKOLAH, HEADER_SEKOLAH);
  sekolah.getRange('A:A').setNumberFormat('@');

  var pengaturan = getOrCreateSheet_(ss, SHEET_PENGATURAN, HEADER_PENGATURAN);
  var kunciAda = pengaturan.getLastRow() > 1 ? pengaturan.getRange(2, 1, pengaturan.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0]); }) : [];
  ISI_PENGATURAN.forEach(function (row) { if (kunciAda.indexOf(row[0]) === -1) pengaturan.appendRow(row); });
  pengaturan.getRange('B:B').setNumberFormat('@');
  pengaturan.setColumnWidth(1, 160); pengaturan.setColumnWidth(2, 320); pengaturan.setColumnWidth(3, 520);
  if (!pengaturan.getProtections(SpreadsheetApp.ProtectionType.RANGE).some(function (p) { return p.getRange().getColumn() === 1 && p.getRange().getNumRows() > 1; })) {
    pengaturan.getRange(1, 1, Math.max(pengaturan.getLastRow(), 2), 1).protect().setDescription('Kunci pengaturan, jangan diubah').setWarningOnly(true);
  }

  getFolder_();

  /* Poka-yoke: baris judul diberi peringatan bila ada yang mencoba mengubahnya */
  [peserta, syarat, sekolah, pengaturan].forEach(function (sh) {
    var ada = sh.getProtections(SpreadsheetApp.ProtectionType.RANGE).some(function (p) { return p.getRange().getRow() === 1; });
    if (!ada) sh.getRange(1, 1, 1, sh.getLastColumn()).protect().setDescription('Judul kolom, jangan diubah').setWarningOnly(true);
  });

  var def = ss.getSheetByName('Sheet1');
  if (def && def.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(def);

  Logger.log('Setup selesai. Folder bukti: ' + getFolder_().getUrl());
}

/* ---------- GET: syarat & pencarian sekolah ---------- */
function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) || '';
  try {
    if (action === 'syarat') return json_({ ok: true, syarat: getSyarat_() });
    if (action === 'cek') return json_(cek_());
    if (action === 'pengaturan') return json_({ ok: true, pengaturan: getPengaturan_() });
    if (action === 'referral') return json_(jumlahReferral_(String(e.parameter.id || '').toUpperCase()));
    if (action === 'sekolah') return json_(cariSekolah_(e.parameter.q || ''));
    return json_({ ok: true, pesan: 'Backend Tes Minat & Bakat Bareng Cerebrum aktif.' });
  } catch (err) {
    return json_({ ok: false, pesan: String(err) });
  }
}

function getSyarat_() {
  var cache = CacheService.getScriptCache();
  var c = cache.get('syarat');
  if (c) return JSON.parse(c);
  var sh = SpreadsheetApp.getActive().getSheetByName(SHEET_SYARAT);
  if (!sh || sh.getLastRow() < 2) return [];
  var out = sh.getRange(2, 1, sh.getLastRow() - 1, 4).getValues()
    .filter(function (r) { return String(r[1]).trim() && String(r[3]).trim().toLowerCase() !== 'tidak'; })
    .map(function (r) {
      var link = String(r[2]).trim();
      if (link && !/^https?:\/\//i.test(link)) link = 'https://' + link;   /* poka-yoke: link tanpa https */
      return { teks: String(r[1]).trim(), link: link };
    });
  cache.put('syarat', JSON.stringify(out), 60);
  return out;
}

/* Hapus cache otomatis begitu tab Syarat diedit (trigger onEdit sederhana) */
function onEdit(e) {
  if (!e || !e.range) return;
  var n = e.range.getSheet().getName();
  if (n === SHEET_SYARAT) CacheService.getScriptCache().remove('syarat');
  if (n === SHEET_PENGATURAN) CacheService.getScriptCache().remove('pengaturan');
}

/* Pengaturan langkah lanjut (grup, sales, tryout), dengan poka-yoke format */
function getPengaturan_() {
  var cache = CacheService.getScriptCache();
  var c = cache.get('pengaturan');
  if (c) return JSON.parse(c);
  var out = { grup: {}, wa_sales: [], link_tryout: '', teks_tryout: '', masalah: [] };
  var sh = SpreadsheetApp.getActive().getSheetByName(SHEET_PENGATURAN);
  if (sh && sh.getLastRow() > 1) {
    sh.getRange(2, 1, sh.getLastRow() - 1, 2).getDisplayValues().forEach(function (r) {
      var k = String(r[0]).trim(), v = String(r[1]).trim();
      if (!v) return;
      if (/^grup_/.test(k)) {
        /* Boleh link grup WhatsApp langsung ATAU halaman pilihan grup (misalnya app.cerebrum.id/link) */
        var u = /^https?:\/\//i.test(v) ? v : 'https://' + v;
        if (/^https?:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(u)) out.grup[k.slice(5)] = u;
        else out.masalah.push(k + ': bukan link yang valid');
      } else if (k === 'wa_sales') {
        v.split(/[,;\n]+/).forEach(function (n) {
          var w = normalisasiWA_(n);
          if (w) out.wa_sales.push(w); else if (n.trim()) out.masalah.push('wa_sales: nomor tidak valid (' + n.trim() + ')');
        });
      } else if (k === 'link_tryout') {
        out.link_tryout = /^https?:\/\//.test(v) ? v : 'https://' + v;
      } else if (k === 'link_strategi') {
        out.link_strategi = /^https?:\/\//.test(v) ? v : 'https://' + v;
      } else if (k === 'teks_tryout') {
        out.teks_tryout = v.slice(0, 60);
      } else if (k === 'teks_referral') {
        out.teks_referral = v.slice(0, 200);
      } else if (k === 'teks_konsultasi') {
        out.teks_konsultasi = v.slice(0, 200);
      }
    });
  }
  cache.put('pengaturan', JSON.stringify(out), 60);
  return out;
}

function cek_() {
  var ss = SpreadsheetApp.getActive();
  var hitung = function (n) { var sh = ss.getSheetByName(n); return sh ? Math.max(0, sh.getLastRow() - 1) : -1; };
  var folderOk = false;
  try { folderOk = !!getFolder_(); } catch (e) {}
  return { ok: true, versi: VERSI_BACKEND, syarat: getSyarat_().length, sekolah: hitung(SHEET_SEKOLAH), peserta: hitung(SHEET_PESERTA), folder: folderOk, pengaturan: getPengaturan_() };
}

function cariSekolah_(q) {
  var sh = SpreadsheetApp.getActive().getSheetByName(SHEET_SEKOLAH);
  var tersedia = !!sh && sh.getLastRow() > 1;
  q = String(q).toLowerCase().trim();
  if (!tersedia || q.length < 3) return { ok: true, tersedia: tersedia, data: [] };

  var words = q.split(/\s+/);
  var rows = sh.getRange(2, 1, sh.getLastRow() - 1, 4).getDisplayValues();
  var out = [];
  for (var i = 0; i < rows.length && out.length < 10; i++) {
    var hay = (rows[i][1] + ' ' + rows[i][2] + ' ' + rows[i][0]).toLowerCase();
    var hit = words.every(function (w) { return hay.indexOf(w) > -1; });
    if (hit) out.push({ npsn: rows[i][0], nama: rows[i][1], kota: rows[i][2], prov: rows[i][3] });
  }
  return { ok: true, tersedia: true, data: out };
}

/* ---------- POST: pendaftaran ---------- */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var d = JSON.parse(e.postData.contents);
    if (d.action === 'hasil') return simpanHasil_(d, lock);
    if (d.action === 'strategi') return simpanStrategi_(d, lock);
    if (d.action === 'bk') return bkLihat_(d);
    if (d.action === 'izin') return cabutIzin_(d, lock);
    if (d.action !== 'daftar') return json_({ ok: false, pesan: 'Aksi tidak dikenal.' });

    /* Poka-yoke anti-bot: kolom jebakan harus kosong */
    if (d.hp) return json_({ ok: true, id: 'TMB-X' });

    /* Poka-yoke anti-dobel: kunci sekali-kirim dari browser peserta. Mencegah baris
       dobel kalau koneksi gagal lalu web mencoba kirim ulang otomatis. */
    var idem = String(d.idem || '').slice(0, 64);
    var cache = CacheService.getScriptCache();
    if (idem) {
      var sudah = cache.get('idem_' + idem);
      if (sudah) return json_({ ok: true, id: sudah, duplikat: true });
    }

    var nama = String(d.nama || '').trim();
    var sekolah = String(d.sekolah || '').trim();
    if (nama.length < 2 || nama.length > 60) return json_({ ok: false, pesan: 'Nama tidak valid.' });
    if (!sekolah) return json_({ ok: false, pesan: 'Asal sekolah wajib diisi.' });
    if (d.setuju !== true) return json_({ ok: false, pesan: 'Persetujuan wajib dicentang.' });

    var files = Array.isArray(d.bukti) ? d.bukti : [];
    var jumlahSyarat = getSyarat_().length;
    if (files.length < jumlahSyarat) return json_({ ok: false, pesan: 'Bukti syarat belum lengkap.' });

    var id = 'TMB-' + Utilities.formatDate(new Date(), TZ, 'yyMMdd') + '-' + Utilities.getUuid().slice(0, 6).toUpperCase();
    var folder = getFolder_();
    var links = files.map(function (f, i) {
      var bytes = Utilities.base64Decode(String(f.data || ''));
      if (bytes.length > MAX_FILE_BYTES) throw new Error('Ukuran file terlalu besar.');
      var mime = /^image\/(jpeg|png|webp)$/.test(f.mime) ? f.mime : 'image/jpeg';
      var blob = Utilities.newBlob(bytes, mime, id + '_syarat-' + (i + 1) + '.jpg');
      var file = folder.createFile(blob);
      return 'Syarat ' + (i + 1) + ': ' + file.getUrl();
    });

    lock.waitLock(20000);
    if (idem) {   /* cek ulang di dalam kunci, untuk kiriman yang bersamaan */
      var sudah2 = cache.get('idem_' + idem);
      if (sudah2) return json_({ ok: true, id: sudah2, duplikat: true });
    }
    /* Referral: hanya dihitung bila ID pengajak valid dan benar-benar ada */
    var ref = String(d.ref || '').toUpperCase().trim();
    var barisPengajak = 0;
    if (POLA_ID.test(ref) && ref !== id) {
      var pj = cariBarisById_(ref);
      if (pj) barisPengajak = pj.baris; else ref = '';
    } else ref = '';

    tulisBaris_({
      'Referral Dari': ref,
      'Waktu Daftar': Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm:ss'),
      'ID Peserta': id,
      'Nama': aman_(nama),
      'Asal Sekolah': aman_(sekolah),
      'NPSN': aman_(String(d.npsn || '')),
      'Persetujuan': 'Ya',
      'Izin Guru BK': d.izinBk === true ? 'Ya' : 'Tidak',
      'Bukti Syarat': links.join('\n')
    });
    if (idem) cache.put('idem_' + idem, id, 21600);
    if (barisPengajak) tambahReferral_(barisPengajak);
    return json_({ ok: true, id: id });
  } catch (err) {
    return json_({ ok: false, pesan: 'Gagal menyimpan: ' + err.message });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

/* ---------- POST: hasil tes (dikirim setelah peserta melihat hasil) ----------
   Menimpa kolom hasil pada baris peserta yang sama, jadi aman dikirim berulang. */
var TIPE_RIASEC = ['R', 'I', 'A', 'S', 'E', 'C'];
function simpanHasil_(d, lock) {
  var id = String(d.id || '').toUpperCase().trim();
  if (!POLA_ID.test(id)) return json_({ ok: false, pesan: 'ID peserta tidak valid.' });
  var kode = String(d.kode || '').toUpperCase();
  if (!/^[RIASEC]{3}$/.test(kode)) return json_({ ok: false, pesan: 'Kode hasil tidak valid.' });
  var skor = d.skor || {};
  var isi = { 'Kode Holland': kode };
  for (var i = 0; i < TIPE_RIASEC.length; i++) {
    var v = Number(skor[TIPE_RIASEC[i]]);
    if (!(v >= 0 && v <= 100)) return json_({ ok: false, pesan: 'Skor tidak valid.' });
    isi['Skor ' + TIPE_RIASEC[i]] = Math.round(v);
  }
  var jalur = String(d.jalur || '');
  isi['Jalur'] = /^(SNBP|SNBT|Belum tahu)$/.test(jalur) ? jalur : '';
  var atas = Array.isArray(d.atas) ? d.atas.slice(0, 3).map(function (s) { return aman_(String(s).slice(0, 80)); }) : [];
  isi['Rumpun Teratas'] = atas.join(' | ');
  isi['Waktu Hasil'] = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm:ss');

  return tulisKolom_(id, isi, lock);
}

/* ---------- POST: strategi jurusan (dari strategi.html) ---------- */
function simpanStrategi_(d, lock) {
  var id = String(d.id || '').toUpperCase().trim();
  if (!POLA_ID.test(id)) return json_({ ok: false, pesan: 'ID peserta tidak valid.' });
  var jalur = String(d.jalur || '');
  if (!/^(SNBP|SNBT)$/.test(jalur)) return json_({ ok: false, pesan: 'Jalur tidak valid.' });
  var pilihan = Array.isArray(d.pilihan) ? d.pilihan.slice(0, 4).map(function (s) { return aman_(String(s).trim().slice(0, 160)); }).filter(String) : [];
  if (!pilihan.length) return json_({ ok: false, pesan: 'Isi minimal 1 pilihan.' });
  return tulisKolom_(id, {
    'Strategi Jalur': jalur,
    'Strategi Posisi': aman_(String(d.posisi || '').slice(0, 160)),
    'Strategi Pilihan': pilihan.map(function (s, i) { return (i + 1) + '. ' + s; }).join('\n'),
    'Strategi Diperbarui': Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm:ss')
  }, lock);
}

/* ---------- POST: siswa mencabut izin guru BK ----------
   Hanya arah "cabut" yang ada: ID peserta bukan rahasia kuat, jadi tidak boleh dipakai untuk membuka izin. */
function cabutIzin_(d, lock) {
  var id = String(d.id || '').toUpperCase().trim();
  if (!POLA_ID.test(id)) return json_({ ok: false, pesan: 'ID peserta tidak valid.' });
  if (d.izin !== false) return json_({ ok: false, pesan: 'Hanya pencabutan izin yang didukung.' });
  return tulisKolom_(id, { 'Izin Guru BK': 'Tidak', 'Izin Dicabut': Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm:ss') }, lock);
}

/* ---------- POST: guru BK melihat siswa sekolahnya (NPSN + PIN) ----------
   PIN diisi manual di tab Sekolah, kolom "PIN BK". Yang tampil hanya siswa dengan "Izin Guru BK" = Ya,
   tanpa nomor WhatsApp dan tanpa tautan bukti. PIN dikirim lewat POST (bukan URL). */
var BK_MAKS_GAGAL = 5, BK_KUNCI_DETIK = 900;
function bkLihat_(d) {
  var npsn = String(d.npsn || '').trim(), pin = String(d.pin || '').trim();
  if (!/^\d{8}$/.test(npsn) || !pin) return json_({ ok: false, pesan: 'Isi NPSN (8 angka) dan PIN.' });
  var cache = CacheService.getScriptCache(), kunci = 'bk_gagal_' + npsn;
  var gagal = Number(cache.get(kunci) || 0);
  if (gagal >= BK_MAKS_GAGAL) return json_({ ok: false, pesan: 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.' });
  var namaSekolah = bkCekPin_(npsn, pin);
  if (namaSekolah === null) { cache.put(kunci, String(gagal + 1), BK_KUNCI_DETIK); return json_({ ok: false, pesan: 'NPSN atau PIN salah.' }); }
  cache.remove(kunci);

  var sh = SpreadsheetApp.getActive().getSheetByName(SHEET_PESERTA);
  var siswa = [], total = 0;
  if (sh && sh.getLastRow() > 1) {
    var h = headerPeserta_(sh), data = sh.getRange(2, 1, sh.getLastRow() - 1, h.length).getDisplayValues();
    var ambil = function (r, n) { var i = h.indexOf(n); return i < 0 ? '' : String(r[i]); };
    data.forEach(function (r) {
      if (ambil(r, 'NPSN') !== npsn) return;
      total++;
      if (ambil(r, 'Izin Guru BK') !== 'Ya') return;
      siswa.push({ nama: ambil(r, 'Nama'), daftar: ambil(r, 'Waktu Daftar'), jalur: ambil(r, 'Jalur'), kode: ambil(r, 'Kode Holland'),
        atas: ambil(r, 'Rumpun Teratas'), stratJalur: ambil(r, 'Strategi Jalur'), posisi: ambil(r, 'Strategi Posisi'),
        pilihan: ambil(r, 'Strategi Pilihan'), diperbarui: ambil(r, 'Strategi Diperbarui') });
    });
  }
  return json_({ ok: true, sekolah: namaSekolah, total: total, siswa: siswa });
}

/* Mengembalikan nama sekolah bila NPSN + PIN cocok, selain itu null. PIN kosong = akses guru BK belum dibuka. */
function bkCekPin_(npsn, pin) {
  var sh = SpreadsheetApp.getActive().getSheetByName(SHEET_SEKOLAH);
  if (!sh || sh.getLastRow() < 2) return null;
  var h = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0].map(String);
  var cN = h.indexOf('NPSN'), cP = h.indexOf('PIN BK'), cNama = h.indexOf('Nama Sekolah');
  if (cN < 0 || cP < 0) return null;
  var data = sh.getRange(2, 1, sh.getLastRow() - 1, h.length).getDisplayValues();
  for (var i = 0; i < data.length; i++) {
    if (String(data[i][cN]).trim() === npsn) {
      var p = String(data[i][cP]).trim();
      return p && p === pin ? (String(data[i][cNama] || '') || npsn) : null;
    }
  }
  return null;
}

/* Menimpa kolom (berdasarkan nama) pada baris peserta; kolom baru dibuat otomatis */
function tulisKolom_(id, isi, lock) {
  lock.waitLock(20000);
  var r = cariBarisById_(id);
  if (!r) return json_({ ok: false, pesan: 'Peserta tidak ditemukan.' });
  var sh = SpreadsheetApp.getActive().getSheetByName(SHEET_PESERTA);
  var header = headerPeserta_(sh);
  Object.keys(isi).forEach(function (k) {
    var c = header.indexOf(k);
    if (c < 0) { c = header.length; header.push(k); sh.getRange(1, c + 1).setValue(k).setFontWeight('bold'); }
    sh.getRange(r.baris, c + 1).setValue(isi[k]);
  });
  return json_({ ok: true });
}

/* ---------- Helpers ---------- */

/* Tulis berdasarkan NAMA kolom, jadi aman walau urutan kolom diubah atau kolom baru ditambahkan */
function tulisBaris_(obj) {
  var sh = SpreadsheetApp.getActive().getSheetByName(SHEET_PESERTA) || getOrCreateSheet_(SpreadsheetApp.getActive(), SHEET_PESERTA, HEADER_PESERTA);
  var header = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0].map(String);
  Object.keys(obj).forEach(function (k) {
    if (header.indexOf(k) === -1) { header.push(k); sh.getRange(1, header.length).setValue(k).setFontWeight('bold'); }
  });
  var row = header.map(function (h) { return obj.hasOwnProperty(h) ? obj[h] : ''; });
  sh.appendRow(row);
}

function headerPeserta_(sh) {
  return sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0].map(String);
}

function cariBarisById_(idCari) {
  var sh = SpreadsheetApp.getActive().getSheetByName(SHEET_PESERTA);
  if (!sh || sh.getLastRow() < 2) return null;
  var h = headerPeserta_(sh), cId = h.indexOf('ID Peserta');
  if (cId < 0) return null;
  var data = sh.getRange(2, 1, sh.getLastRow() - 1, h.length).getDisplayValues();
  for (var i = 0; i < data.length; i++) if (data[i][cId] === idCari) return { baris: i + 2 };
  return null;
}

/* Tambah 1 di kolom "Jumlah Referral" milik pengajak (kolom dibuat otomatis bila belum ada) */
function tambahReferral_(baris) {
  var sh = SpreadsheetApp.getActive().getSheetByName(SHEET_PESERTA);
  var h = headerPeserta_(sh), c = h.indexOf('Jumlah Referral');
  if (c < 0) { c = h.length; sh.getRange(1, c + 1).setValue('Jumlah Referral').setFontWeight('bold'); }
  var sel = sh.getRange(baris, c + 1);
  sel.setValue((Number(sel.getValue()) || 0) + 1);
}

function jumlahReferral_(idCari) {
  if (!POLA_ID.test(idCari)) return { ok: false, jumlah: 0 };
  var r = cariBarisById_(idCari);
  if (!r) return { ok: true, jumlah: 0 };
  var sh = SpreadsheetApp.getActive().getSheetByName(SHEET_PESERTA);
  var c = headerPeserta_(sh).indexOf('Jumlah Referral');
  return { ok: true, jumlah: c < 0 ? 0 : (Number(sh.getRange(r.baris, c + 1).getValue()) || 0) };
}

function normalisasiWA_(v) {
  var s = String(v || '').replace(/[^\d+]/g, '');
  if (s.indexOf('+') === 0) s = s.slice(1);
  if (s.indexOf('0') === 0) s = '62' + s.slice(1);
  if (s.indexOf('8') === 0) s = '62' + s;
  return /^628\d{7,12}$/.test(s) ? s : '';
}

/* Cegah teks diperlakukan sebagai rumus di Sheets */
function aman_(s) { return /^[=+\-@]/.test(s) ? "'" + s : s; }

function getOrCreateSheet_(ss, name, header) {
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, header.length).setValues([header]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function getFolder_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  var folder = DriveApp.createFolder(NAMA_FOLDER);
  props.setProperty('FOLDER_ID', folder.getId());
  return folder;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

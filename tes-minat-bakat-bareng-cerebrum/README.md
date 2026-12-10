# Tes Minat & Bakat Bareng Cerebrum

Web tes minat berbasis teori RIASEC (Holland Code) yang merekomendasikan rumpun program studi PTN, lengkap dengan data resmi daya tampung, peminat, dan keketatan dari SNPMB.

## Fitur

- **Pop-up syarat di awal**: peserta wajib mengunggah screenshot bukti untuk setiap syarat. Daftar syarat diatur dari tab "Syarat" di Google Sheet.
- **Data diri**: nama, nomor WhatsApp, dan asal sekolah (dengan pencarian dari tab "Sekolah"), plus centang persetujuan. Data dan bukti tersimpan otomatis ke Google Sheet dan Google Drive.
- **Tes minat 39 pernyataan** dengan skala 1–5. Grafik baru muncul di halaman hasil.
- **Hasil tes tersimpan** di tab Peserta (kolom Jalur, Kode Holland, Skor R/I/A/S/E/C, Rumpun Teratas, Waktu Hasil). Dikirim otomatis setelah peserta membuka halaman hasil. Kolom dibuat sendiri saat data pertama masuk; tidak perlu menjalankan `setup` lagi.
- **Peta Subtes & Roadmap (`belajar.html`):** peserta mengisi target skor dan skor tryout terakhir per 7 subtes. Halaman menampilkan subtes diurutkan dari selisih terbesar (3 teratas = Fokus utama) dan roadmap topik dalam 3 tahap (dampak × selisih subtes × penguasaan). Tanpa backend; tersimpan di browser. Daftar topik dan bobot dampak ada di `js/belajar-data.js` (draf editorial, perlu divalidasi tutor). Uji: `node scripts/test-belajar.js`.
- **Arah desain (`DESIGN.md`):** palet, font, dial, dan aturan komponen. Baca sebelum menambah halaman atau mengubah tampilan.
- **Ruang guru BK (`bk.html`):** guru memasukkan NPSN + PIN, lalu melihat siswa sekolahnya yang memberi izin: jumlah, sebaran tipe Holland, siapa yang belum tes atau strategi, dan penanda perlu ditindaklanjuti. Tanpa nomor WhatsApp dan tanpa tautan bukti. Cara membuka akses sekolah:
  1. Di tab `Sekolah`, tambahkan kolom berjudul persis `PIN BK` (sekali saja).
  2. Isi PIN (teks, misalnya 6 angka) di baris sekolah itu, lalu berikan ke guru BK-nya. PIN kosong = belum dibuka.
  3. Siswa hanya tampil bila mencentang izin di formulir pendaftaran (kolom `Izin Guru BK` = Ya). Pendaftar sebelum izin ini ada tidak akan tampil.
  4. Deploy ulang Code.gs sebagai New version. Lima PIN salah mengunci sekolah itu 15 menit. Uji: `node scripts/test-bk.js` dan `node scripts/test-code-gs.js`.
- **Cabut izin (`izin.html`, ditautkan dari footer halaman awal):** siswa mencabut izin guru BK dari perangkat yang menyimpan ID pendaftarannya. Hanya arah cabut (kolom `Izin Guru BK` jadi Tidak, `Izin Dicabut` berisi waktunya). Membuka kembali izin harus lewat tim Cerebrum atau pendaftaran baru. Siswa tanpa ID di perangkat diarahkan menghubungi tim.
- **Jurusan dari nilai rapor (`jurusan.html`):** siswa mengisi rata-rata nilai per mapel (17 mapel Kurikulum Merdeka), lalu aplikasi mengurutkan 58 kelompok program studi SNBP menurut rata-rata mapel pendukungnya, dan menandai kelompok yang butuh mapel yang belum diisi. Data: `js/mapel-data.js`, dari Kepmen Pendidikan Dasar dan Menengah No. 102/M/2025 (Lampiran, kolom Kurikulum Merdeka, 59 baris; baris 32 Pendidikan tanpa mapel tertentu). Kolom Kurikulum 2013 (IPA, IPS, Bahasa) juga ada (`K13`, dipilih lewat `untuk(kur)`); "dari kelompok peminatan MIPA" dipetakan ke Matematika biasa. Jika Kemendikdasmen menerbitkan keputusan baru, ganti isi `BARIS` di berkas itu dan jalankan `node scripts/test-mapel.js`.
- **Ringkasan untuk orang tua (`orangtua.html`):** merangkum minat, pilihan jurusan, skor tryout, dan jadwal dari data di perangkat siswa, lalu siswa menyalin atau mencetaknya. Sengaja tanpa akun orang tua dan tanpa server: tidak ada data anak yang berpindah kecuali siswa sendiri yang membagikannya. Uji: `node scripts/test-orangtua.js`.
- **Jadwal belajar (`planner.html`):** membagi topik roadmap ke hari-hari sampai tanggal ujian (1 sesi = 1 jam; dampak 3/2/1 = 4/3/2 sesi; "sedang" separuh; "kuat" tidak dijadwalkan). Minggu = tryout dan evaluasi, 7 hari terakhir = revisi. Melaporkan sesi yang tidak muat. Centang sesi, lalu "Susun ulang dari hari ini" menggeser sisanya maju. Butuh data Peta Subtes (`tmb_belajar`). Tersimpan di browser.
- **Timer latihan (`timer.html`):** sisa waktu per subtes (bawaan mengikuti perkiraan struktur SNBT 2025, bisa diubah), waktu tiap soal, jeda, lewati, ringkasan soal yang melewati 1,5x target, dan tren antar sesi. Tersimpan di browser (30 sesi terakhir). Uji logika kedua halaman: `node scripts/test-waktu.js`.
- **Strategi Jurusan (`strategi.html`):** pengecek posisi SNBP (9 indikator), penyusun 2 pilihan SNBP, zona skor tryout SNBT, dan penyusun 4 pilihan SNBT (validasi komposisi akademik/vokasi, urutan keketatan). Tanpa login: data diketik peserta dari snpmb.id dan tersimpan di browser. Tombol "Simpan strategi ke Cerebrum" menulis jalur, posisi, dan pilihan ke tab Peserta (kolom Strategi Jalur, Strategi Posisi, Strategi Pilihan, Strategi Diperbarui) pada baris peserta yang sama; hanya bisa jika peserta sudah ikut tes di perangkat itu. Disimpan ulang = menimpa. Uji backend: `node scripts/test-code-gs.js`. Logika di `js/strategi-logic.js`, uji dengan `node scripts/test-strategi.js`. Tombolnya di halaman hasil; `link_strategi` di tab Pengaturan opsional untuk mengganti tujuan.
- **Hasil**: kode Holland tiga huruf, grafik segi enam, dan penjelasan tiap tipe.
- **Bagikan ke Instagram Story**: gambar 1080×1920 bergaya Cerebrum, bisa langsung dibagikan dari HP atau diunduh.
- **Rekomendasi prodi**: 46 rumpun prodi diurutkan berdasarkan kecocokan, lengkap dengan data resmi SNBP.

## Sumber data

| Data | Sumber | Diperbarui |
|---|---|---|
| Daya tampung 2026, peminat 2025, daya tampung 2025 (jalur SNBP) | Portal SNPMB, diimpor ke Centil Cerebrum (data source `cerejur`, tabel `snpmb_prodi` dan `snpmb_sebaran`) | 29 April 2026 |

Data sudah divalidasi: total daya tampung SNBP 2026 sama persis dengan paparan resmi Panitia SNPMB (Akademik 151.079, Vokasi 26.929, PTKIN 11.009; total 189.017 kursi di 146 PTN).

**Keketatan** dihitung dari peminat dan daya tampung di tahun yang sama (2025), bukan mencampur tahun yang berbeda.

Pernyataan tes dan pemetaan rumpun prodi ke kode RIASEC adalah konten editorial tim Cerebrum, bukan data statistik.

**Belum tersedia:** data jalur SNBT. Lihat bagian "Memperbarui data".

## Struktur

```
index.html               Halaman utama
css/style.css            Tampilan (warna mengikuti logo Cerebrum)
js/config.js             PENGATURAN: URL Apps Script, Instagram, teks persetujuan
js/riasec.js             Tipe RIASEC, pernyataan tes, pemetaan rumpun prodi
js/data-snbp.js          Data resmi SNBP (hasil export dari Centil)
js/story.js              Pembuat gambar Instagram Story
js/app.js                Logika aplikasi
apps-script/Code.gs      Backend Google Sheet (ditempel ke Apps Script, bukan di-deploy ke Vercel)
assets/                  Logo dan favicon Cerebrum
scripts/export-snbp.sql  Query untuk export ulang data SNBP dari Centil
```

## Setup Google Sheet (sekali saja)

Lakukan dengan akun Google pemilik spreadsheet.

1. Buka spreadsheet **Tes Minat & Bakat Bareng Cerebrum**.
2. Klik **Extensions → Apps Script**. Hapus isi editor, lalu tempel seluruh isi `apps-script/Code.gs`. Klik ikon simpan.
3. Di bagian atas editor, pilih fungsi **setup**, lalu klik **Run**. Saat diminta, klik **Review permissions**, pilih akun, lalu **Allow**. (Jika muncul "Google hasn't verified this app", klik **Advanced → Go to … (unsafe)**. Ini normal untuk script milik sendiri.)
   Hasilnya: tab **Peserta**, **Syarat**, dan **Sekolah** terbentuk, beserta folder Drive **Bukti Syarat - Tes Minat & Bakat Bareng Cerebrum**.
4. Klik **Deploy → New deployment**. Klik ikon roda gigi, pilih **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
   Klik **Deploy**, lalu salin **Web app URL** (berakhiran `/exec`).
5. Buka `js/config.js`, tempel URL tadi ke `APPS_SCRIPT_URL`, lalu commit dan push ke GitHub.

Selama `APPS_SCRIPT_URL` masih kosong, web berjalan dalam **mode demo** (ada label di atas halaman) dan data tidak disimpan.

**Jika `Code.gs` diubah di kemudian hari:** buka **Deploy → Manage deployments → ikon pensil → Version: New version → Deploy**. URL tetap sama.

## Mengelola dari Google Sheet

- **Mengubah syarat:** edit tab **Syarat**. Kolom "Syarat" berisi teks yang tampil, "Link" opsional (misalnya link postingan yang harus di-like), dan "Aktif" diisi `Tidak` untuk menyembunyikan syarat. Perubahan langsung berlaku tanpa deploy ulang. Hanya orang yang punya akses edit ke spreadsheet yang bisa mengubah syarat.
- **Melihat peserta:** tab **Peserta**. Kolom "Bukti Syarat" berisi link file di Google Drive (hanya bisa dibuka akun pemilik dan yang diberi akses).
- **Daftar sekolah:** isi tab **Sekolah** (kolom NPSN, Nama Sekolah, Kabupaten/Kota, Provinsi) dari export Centil. Selama tab ini kosong, kolom asal sekolah menjadi isian bebas.

## Klimaks halaman hasil

Tepat di bawah hasil tes, ada blok maroon **"Jangan berhenti di sini!"** berisi 3 langkah bernomor dengan tombol besar:
1. **Pamerin hasilmu**: Bagikan ke Instagram Story (tombol utama, berdenyut halus)
2. **Gabung Grup Pejuang PTN**: ke link grup di tab Pengaturan. Boleh link grup WhatsApp langsung atau halaman pilihan grup seperti `https://app.cerebrum.id/link`.
3. **Ukur peluangmu**: ke link tryout di tab Pengaturan

Saat peserta menggulir ke daftar prodi, muncul **bilah lengket** di bawah layar berisi tombol "Bagikan Story" dan "Tryout GRATIS", supaya ajakan tetap terlihat. Konsultasi dengan Kakak Mentor ditampilkan sebagai ajakan sekunder di bawah blok klimaks.

## Langkah selanjutnya (grup, tryout, konsultasi sales)

Di halaman hasil, peserta melihat 3 tombol:

| Tombol | Mengarah ke | Diatur di |
|---|---|---|
| Gabung grup WhatsApp | Grup sesuai rumpun prodi teratas peserta (Saintek/Soshum/Campuran), atau grup umum | tab **Pengaturan**: `grup_umum`, `grup_saintek`, `grup_soshum`, `grup_campuran` |
| Ikut Tryout SNBT | Aplikasi/web tryout | tab **Pengaturan**: `link_tryout`, `teks_tryout` |
| Chat Kakak Mentor | WhatsApp tim sales, dengan pesan otomatis berisi nama, sekolah, hasil tes, 3 prodi teratas, jalur, dan ID peserta | tab **Pengaturan**: `wa_sales` (boleh lebih dari satu nomor, pisahkan dengan koma; peserta dibagi bergiliran dan tetap ke sales yang sama) |

Isi kolom **Nilai** saja; kolom **Kunci** jangan diubah. Tombol yang nilainya kosong otomatis disembunyikan. Perubahan berlaku dalam beberapa detik tanpa perlu menyentuh GitHub. Isian yang salah format (misalnya link bukan grup WhatsApp, atau nomor tidak valid) ditandai di halaman `?cek=1`.

## Data diri peserta

Sejak versi 2026.10.13, yang dikumpulkan dari peserta hanya **nama lengkap, asal sekolah, dan rencana jalur masuk**. Nomor WhatsApp tidak lagi diminta di formulir pendaftaran, supaya gesekan untuk mulai tes lebih kecil.

Konsekuensinya: tanpa nomor WA, sistem tidak bisa lagi mendeteksi orang yang sama mendaftar dua kali dari perangkat berbeda (dulu dicegah lewat pencocokan WA). Yang masih dicegah:
- **Kiriman dobel karena retry jaringan atau refresh halaman di tengah pendaftaran**, lewat kunci sekali-kirim (`idem`) yang dibuat otomatis oleh browser peserta.
- **Bot**, lewat jebakan poka-yoke yang sudah ada.

Kalau nomor WA peserta tetap dibutuhkan di kemudian hari (misalnya tim sales ingin tahu siapa yang mendaftar tanpa menunggu mereka chat duluan), paling mudah ditambahkan kembali sebagai field opsional, bukan wajib.

## Konsultasi gratis (trigger chat admin)

Kartu "Konsultasi strategi jurusan" di halaman hasil memakai pesan yang konkret, bukan ajakan umum "chat admin" atau "konsultasi" tanpa topik jelas:

> *"Masih mikir pilih [2 prodi teratas hasil tes] yang mana? Kakak Mentor bisa bantu susun strategi pilihan 1 & 2 di [jalur pilihan peserta], sesuai peluang keterimamu. Gratis, 15 menit aja."*

Topiknya spesifik (strategi pilihan 1 vs 2, berdasarkan data keketatan yang sudah dihitung web) supaya peserta tahu persis apa yang akan dibahas, bukan sekadar "tanya-tanya". Teks ini bisa diganti dari tab **Pengaturan**, kunci `teks_konsultasi`, tanpa perlu ubah kode.

## Ajak teman & referral

Di halaman hasil ada bagian **Ajak teman ikut tes** dengan tombol **Bagikan ke WhatsApp** dan **Salin link**. Pesan yang dibagikan berisi tipe minat peserta dan **link referral unik**, misalnya `…vercel.app/?ref=TMB-261009-ABC123`.

- Teman yang mendaftar lewat link itu tercatat di kolom **Referral Dari** pada tab Peserta.
- Pengajak mendapat tambahan 1 di kolom **Jumlah Referral**. Urutkan kolom ini untuk melihat peserta dengan ajakan terbanyak.
- Referral hanya dihitung kalau teman benar-benar mendaftar (mengisi data dan mengunggah bukti syarat). Kode palsu, ID yang tidak ada, mengajak diri sendiri, dan nomor WA yang sudah terdaftar tidak dihitung.
- Teks ajakan (misalnya info hadiah) diatur di tab **Pengaturan**, kunci `teks_referral`.
- Sebelum memberikan hadiah, sebaiknya tim memverifikasi nomor-nomor yang diajak pemenang, untuk mengantisipasi nomor fiktif.

## Poka-yoke (pencegah kesalahan)

**Sisi peserta**
- Pertanyaan tidak bisa terlewat: hasil hanya muncul setelah semua pertanyaan terjawab.
- Ketukan ganda tidak akan menjawab pertanyaan berikutnya tanpa sengaja.
- Progres tersimpan di perangkat. Kalau halaman ter-refresh atau tertutup, peserta ditawari melanjutkan tes (berlaku 24 jam).
- Muncul peringatan kalau peserta menutup halaman di tengah tes.
- Screenshot bukti yang sama untuk dua syarat berbeda akan ditolak.
- Nama wajib berisi huruf, nomor WA divalidasi dan dirapikan ke format 62xxx.
- Data dikirim di latar dengan coba ulang otomatis, dan dikirim ulang begitu HP kembali online. Kalau tetap gagal, ada tombol "Coba kirim lagi" di halaman hasil.
- Saat dibuka dari browser bawaan Instagram/TikTok, peserta diberi petunjuk cara menyimpan gambar Story.
- Font gambar Story disimpan di `assets/fonts` (bukan dari Google Fonts) dan gambar baru dibuat setelah font dipastikan siap. Hasilnya selalu identik di semua HP, browser bawaan Instagram, maupun sinyal lemah.

**Sisi admin dan pengelolaan**
- Kalau ada file yang hilang atau rusak, peserta melihat pesan "Sedang ada gangguan" beserta kode untuk admin, bukan layar kosong.
- Kalau `config.js` salah ketik atau `APPS_SCRIPT_URL` salah format, muncul bilah merah peringatan bahwa data tidak tersimpan.
- Kalau `riasec.js` diedit dan ada tipe minat tanpa pertanyaan (atau huruf tipe salah), web menolak berjalan dan menunjukkan letak kesalahannya.
- Setiap file punya penanda versi. Halaman cek kesehatan memberi tahu file mana yang belum diperbarui atau salah folder.

**Sisi server (Code.gs)**
- Nomor WA yang sama tidak membuat baris baru (anti data dobel), termasuk kiriman yang bersamaan.
- Data ditulis berdasarkan nama kolom, jadi aman walaupun urutan kolom di tab Peserta diubah atau kolom baru ditambahkan.
- Baris judul di setiap tab diberi peringatan saat ada yang mencoba mengubahnya.
- Link syarat tanpa `https://` dilengkapi otomatis.
- Teks yang diawali `=`, `+`, `-`, `@` diamankan supaya tidak terbaca sebagai rumus.
- Ada jebakan sederhana untuk menolak kiriman bot.
- Daftar syarat disimpan sementara (cache) supaya cepat, dan otomatis diperbarui begitu tab Syarat diedit.

## Cek kesehatan sistem (wajib sebelum event dibagikan)

Buka alamat situs dengan tambahan `?cek=1`, misalnya:

```
https://tes-minat-bakat-bareng-cerebrum.vercel.app/?cek=1
```

Semua baris harus ✅. Kalau ada ❌, keterangannya menjelaskan apa yang perlu diperbaiki.

## Cara update yang aman

1. Di GitHub, masuk ke folder tempat `index.html` situs berada (folder yang dipakai sebagai Root Directory di Vercel).
2. **Add file → Upload files**, lalu drag **isi** folder update (bukan foldernya). Folder `js` dan lainnya akan digabung otomatis.
3. **Jangan upload `config.js`** kecuali memang ingin mengubah pengaturan, karena file itu berisi URL Apps Script.
4. Commit, tunggu Vercel selesai, lalu buka `?cek=1` dan pastikan "Semua file versi …" sudah ✅.

**Kalau `Code.gs` diperbarui:** di editor Apps Script buka **Deploy → Manage deployments → ikon pensil → Version: New version → Deploy**. **Jangan pilih "New deployment"**, karena itu membuat URL baru dan web akan terputus dari spreadsheet.

## Menjalankan di komputer

Buka `index.html` langsung di browser, atau jalankan server lokal:

```bash
npx serve .
# atau
python3 -m http.server 8000
```

## Push ke GitHub

```bash
git init
git add .
git commit -m "Initial commit: Tes Minat & Bakat Bareng Cerebrum"
git branch -M main
git remote add origin https://github.com/USERNAME/tes-minat-bakat-bareng-cerebrum.git
git push -u origin main
```

## Deploy ke Vercel

1. Login ke vercel.com, klik **Add New → Project**.
2. Pilih repo `tes-minat-bakat-bareng-cerebrum`, lalu **Import**.
3. Framework Preset: **Other**. Build Command dan Output Directory dikosongkan.
4. Klik **Deploy**.

Setiap `git push` ke branch `main` akan otomatis memperbarui situs.

## Memperbarui data

1. Jalankan `scripts/export-snbp.sql` di Centil (data source `cerejur`).
2. Tempel hasil query utama ke bagian `prodi` di `js/data-snbp.js`, dan hasil query ringkasan ke bagian `ringkasan`.
3. Perbarui `meta.diperbarui` di file yang sama.
4. Commit dan push.

**Menambah data SNBT:** setelah data SNBT masuk ke Centil, buat file `js/data-snbt.js` dengan format yang sama, lalu tampilkan sesuai pilihan jalur pengguna di `js/app.js` (bagian `renderResult`).

**Menambah atau mengubah rumpun prodi:** kunci rumpun di `js/riasec.js` harus sama dengan nilai CASE di `scripts/export-snbp.sql`.

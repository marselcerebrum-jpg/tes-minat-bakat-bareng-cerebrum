# Panduan rilis

Lima langkah agar semua fitur di PR #1 sampai #14 aktif. Urutannya penting. Yang tidak dikerjakan Claude: merge PR, redeploy, mengisi sheet, dan setelan Vercel, karena itu ada di akun Anda.

## 1. Merge PR berurutan

Setiap PR bertumpu pada PR sebelumnya. Merge dari #1 ke #14, satu per satu. Setelah tiap merge, GitHub biasanya mengarahkan PR berikutnya ke `main` otomatis. Kalau tidak, ubah "base" PR berikutnya ke `main` sebelum merge.

## 2. Redeploy Apps Script (sekali, setelah semua merge)

1. Buka proyek Apps Script yang terhubung ke Sheet, ganti isi `Code.gs` dengan `apps-script/Code.gs` dari repo.
2. Deploy, Manage deployments, ikon pensil, Version: New version, Deploy.
3. URL web app tidak berubah. Kalau berubah, perbarui `API` di `js/config.js`.

## 3. Kolom PIN BK di tab Sekolah

1. Tambahkan kolom berjudul persis `PIN BK` (sekali).
2. Isi PIN hanya untuk sekolah yang resmi bekerja sama. Sekolah tanpa PIN tidak bisa membuka `bk.html`.
3. Contoh PIN acak 6 digit untuk satu sekolah, jalankan di terminal lalu salin hasilnya ke sel: `node -e "console.log(require('crypto').randomInt(100000,1000000))"`
4. Beri PIN lewat jalur pribadi ke guru BK (bukan grup terbuka). Lima salah berturut-turut mengunci NPSN itu 15 menit.

## 4. Vercel

Settings, General, Root Directory = `tes-minat-bakat-bareng-cerebrum`. Setelah merge ke `main`, cek deployment production berhasil, lalu buka `/jurusan.html`, `/bk.html`, `/orangtua.html`.

## 5. Tim mengecek pemetaan rumpun ke kelompok Kepmen

Pemetaan di `js/mapel-data.js` (`RUMPUN`) adalah perkiraan editorial, bukan dari dokumen. Kepmen memetakan kelompok program studi, bukan nama prodi. Baris bertanda "periksa" paling tidak pasti. Cek nama kelompok tiap prodi di dokumen asli (Kepmen 102/M/2025, Lampiran), lalu ubah angkanya dan jalankan `node scripts/test-mapel.js`.

| Rumpun di tes minat | Kelompok Kepmen yang dipakai | Catatan |
|---|---|---|
| Kedokteran | Ilmu atau Sains Kedokteran (no. 36) |  |
| Kedokteran Gigi | Ilmu atau Sains Kedokteran Gigi (no. 37) |  |
| Kedokteran Hewan | Ilmu atau Sains Veteriner (no. 38) |  |
| Farmasi | Ilmu Farmasi (no. 39) |  |
| Keperawatan | Keperawatan (no. 43) |  |
| Kesehatan Masyarakat | Kesehatan Masyarakat (no. 41) |  |
| Gizi | Ilmu atau Sains Gizi (no. 40) |  |
| Informatika & Ilmu Komputer | Komputer (no. 17) |  |
| Sistem Informasi | Ilmu atau Sains Informasi (no. 45) | periksa |
| Teknik Elektro & Telekomunikasi | Teknik atau rekayasa (no. 33) | periksa |
| Teknik Sipil | Teknik atau rekayasa (no. 33) | periksa |
| Teknik Mesin | Teknik atau rekayasa (no. 33) | periksa |
| Teknik Industri | Teknik atau rekayasa (no. 33) | periksa |
| Teknik Kimia | Teknik atau rekayasa (no. 33) | periksa |
| Teknik Lingkungan | Ilmu atau Sains Lingkungan (no. 34) |  |
| Arsitektur | Arsitektur (no. 23) |  |
| Agroteknologi | Ilmu dan Sains Pertanian (no. 20) | periksa |
| Agribisnis | Ilmu dan Sains Pertanian (no. 20) | periksa |
| Kehutanan | Kehutanan (no. 35) |  |
| Ilmu Kelautan & Perikanan | Ilmu atau Sains Kelautan (no. 12); Ilmu atau Sains Perikanan (no. 22) |  |
| Statistika & Sains Data | Sains Data (no. 57) |  |
| Matematika | Matematika (no. 19) |  |
| Biologi, Kimia & Fisika | Kimia (no. 10); Biologi (no. 13); Fisika (no. 15) |  |
| Desain Komunikasi Visual | Desain (no. 25) |  |
| Desain (Produk, Interior, Mode) | Desain (no. 25) |  |
| Seni, Film & Televisi | Seni (no. 1) |  |
| Psikologi | Psikologi (no. 9) |  |
| Pendidikan Guru SD | Pendidikan (no. 32) |  |
| Bimbingan dan Konseling | Pendidikan (no. 32) |  |
| Pendidikan Bahasa Inggris | Pendidikan (no. 32) |  |
| Pendidikan Matematika | Pendidikan (no. 32) |  |
| Pendidikan Jasmani & Olahraga | Ilmu atau Sains Keolahragaan (no. 49) |  |
| Ilmu Komunikasi | Ilmu atau Sains Komunikasi (no. 31) |  |
| Akuntansi | Ilmu atau Sains Akuntansi (no. 26) |  |
| Manajemen | Ilmu atau Sains Manajemen (no. 27) | periksa |
| Bisnis Digital & Kewirausahaan | Bisnis (no. 30) | periksa |
| Administrasi Bisnis | Administrasi Bisnis (no. 29) |  |
| Ilmu Ekonomi | Ekonomi (no. 7) |  |
| Ilmu Hukum | Hukum (no. 46) |  |
| Hubungan Internasional | Sosial (no. 6) | periksa |
| Administrasi Publik | Urusan Publik (no. 48) |  |
| Ilmu Politik & Pemerintahan | Sosial (no. 6) | periksa |
| Sosiologi | Sosial (no. 6) | periksa |
| Sastra Inggris | Susastra atau Sastra (no. 4) |  |
| Sastra & Bahasa Indonesia | Susastra atau Sastra (no. 4) |  |
| Pariwisata | Pariwisata (no. 50) |  |
## Cek setelah rilis

- Daftar lewat `index.html`, selesaikan tes, buka `strategi.html`, `jurusan.html`, `orangtua.html`.
- Dengan sekolah uji yang punya PIN dan satu peserta yang mencentang izin, buka `bk.html`. Cabut izin lewat `izin.html` dan pastikan peserta hilang dari daftar guru.

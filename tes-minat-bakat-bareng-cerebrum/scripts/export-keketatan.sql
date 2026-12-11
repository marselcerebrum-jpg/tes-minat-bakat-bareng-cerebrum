-- Export data keketatan per prodi untuk js/keketatan-data.js
-- Jalankan di Centil (data source: cerejur). Satu baris hasil = 6 prodi, dipisah "~".
-- Format prodi: kode|nama|kode_ptn|jenjang|kategori|dt2026|peminat2025|tahun:peminat:dt,...
-- Nama PTN: SELECT kode_ptn, MAX(nama_ptn) FROM snpmb_prodi GROUP BY kode_ptn
WITH x AS (
  SELECT p.kode_prodi,
         CONCAT_WS('|', p.kode_prodi, p.nama_prodi, p.kode_ptn, p.jenjang, p.kategori, p.daya_tampung2026, p.peminat2025,
           (SELECT GROUP_CONCAT(CONCAT(s.tahun,':',s.jumlah_peminat,':',SUBSTRING_INDEX(s.daya_tampung,'(',1)) ORDER BY s.tahun SEPARATOR ',')
            FROM snpmb_sebaran s WHERE s.kode_prodi = p.kode_prodi)) AS r,
         ROW_NUMBER() OVER (ORDER BY p.kode_prodi) rn
  FROM snpmb_prodi p)
SELECT FLOOR((rn-1)/6) g, GROUP_CONCAT(r ORDER BY rn SEPARATOR '~') d
FROM x GROUP BY g ORDER BY g;   -- 857 baris; ambil dalam dua kali (rn <= 3000 dan rn > 3000) bila ada batas 500 baris

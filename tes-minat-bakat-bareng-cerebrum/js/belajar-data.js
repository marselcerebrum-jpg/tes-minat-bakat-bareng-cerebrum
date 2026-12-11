/*
 * Peta subtes dan topik SNBT untuk halaman Peta Subtes & Roadmap Belajar.
 * KONTEN EDITORIAL (draf): daftar topik dan bobot "dampak" (1 = jarang/ringan, 3 = sering/berpengaruh)
 * adalah penilaian tim, bukan data resmi SNPMB. Wajib divalidasi tutor sebelum dipromosikan.
 * 7 subtes SNBT: PU, PPU, PBM, PK, Literasi Indonesia, Literasi Inggris, Penalaran Matematika.
 */
(function (root) {
  const SUBTES = [
    { id: "pu", nama: "Penalaran Umum", grup: "TPS" },
    { id: "ppu", nama: "Pengetahuan dan Pemahaman Umum", grup: "TPS" },
    { id: "pbm", nama: "Pemahaman Bacaan dan Menulis", grup: "TPS" },
    { id: "pk", nama: "Pengetahuan Kuantitatif", grup: "TPS" },
    { id: "lbi", nama: "Literasi Bahasa Indonesia", grup: "Literasi" },
    { id: "lbe", nama: "Literasi Bahasa Inggris", grup: "Literasi" },
    { id: "pm", nama: "Penalaran Matematika", grup: "Penalaran Matematika" }
  ];

  /* [id, subtes, nama, apa yang dipelajari, dampak 1-3] */
  const T = [
    ["pu-induktif", "pu", "Penalaran induktif", "Pola, analogi, dan generalisasi dari beberapa contoh.", 3],
    ["pu-deduktif", "pu", "Penalaran deduktif", "Silogisme, implikasi, negasi, dan menarik kesimpulan pasti.", 3],
    ["pu-kuant", "pu", "Penalaran kuantitatif", "Logika berbasis angka, perbandingan, dan data sederhana.", 2],
    ["pu-analitik", "pu", "Logika analitik", "Susunan, urutan, dan penjadwalan dengan beberapa syarat.", 2],
    ["pu-argumen", "pu", "Menilai argumen", "Menemukan asumsi, penguat, dan pelemah suatu pernyataan.", 2],

    ["ppu-gagasan", "ppu", "Gagasan utama dan kesimpulan teks", "Menemukan inti bacaan dan simpulan yang tepat.", 3],
    ["ppu-kosakata", "ppu", "Makna kata dan istilah", "Makna kata dalam konteks, sinonim, dan istilah umum.", 2],
    ["ppu-hubungan", "ppu", "Hubungan antargagasan", "Sebab-akibat, pertentangan, dan urutan antarkalimat/paragraf.", 2],
    ["ppu-umum", "ppu", "Pengetahuan umum akademik", "Isu sains, sosial, dan teknologi yang sering muncul sebagai bacaan.", 1],

    ["pbm-ejaan", "pbm", "Ejaan dan tanda baca", "Penulisan huruf, kata, dan tanda baca sesuai kaidah.", 3],
    ["pbm-kalimat", "pbm", "Kalimat efektif", "Struktur kalimat, penghematan kata, dan kesejajaran.", 3],
    ["pbm-diksi", "pbm", "Pilihan kata (diksi)", "Ketepatan, kebakuan, dan kesesuaian kata.", 2],
    ["pbm-paragraf", "pbm", "Kohesi dan koherensi paragraf", "Kata penghubung, urutan kalimat, dan kepaduan paragraf.", 2],
    ["pbm-sunting", "pbm", "Menyunting kalimat dan paragraf", "Memperbaiki bagian yang salah dalam teks utuh.", 2],

    ["pk-dasar", "pk", "Aritmetika, pecahan, dan persen", "Operasi hitung, pecahan, persentase, dan estimasi.", 3],
    ["pk-banding", "pk", "Perbandingan dan skala", "Rasio, perbandingan senilai/berbalik nilai, dan skala.", 2],
    ["pk-aljabar", "pk", "Aljabar dasar", "Persamaan dan pertidaksamaan linear, serta manipulasi bentuk.", 3],
    ["pk-geometri", "pk", "Geometri dasar", "Luas, keliling, volume, dan hubungan sudut.", 2],
    ["pk-data", "pk", "Statistika dan peluang dasar", "Rata-rata, median, modus, dan peluang sederhana.", 2],
    ["pk-cerita", "pk", "Soal cerita kuantitatif", "Mengubah cerita menjadi model hitung dan membandingkan kuantitas.", 3],

    ["lbi-gagasan", "lbi", "Gagasan pokok dan rincian teks", "Inti, informasi eksplisit, dan implisit dari teks panjang.", 3],
    ["lbi-simpulan", "lbi", "Simpulan dan opini penulis", "Membedakan fakta dan opini, serta menarik simpulan.", 3],
    ["lbi-argumen", "lbi", "Struktur argumen", "Tesis, alasan, bukti, dan kelemahan argumen.", 2],
    ["lbi-data", "lbi", "Teks dengan data (tabel, grafik)", "Membaca data yang disisipkan dalam bacaan.", 2],
    ["lbi-sastra", "lbi", "Teks sastra", "Tema, sudut pandang, dan makna kutipan karya sastra.", 1],

    ["lbe-main", "lbe", "Main idea dan purpose", "Gagasan utama dan tujuan penulis dalam teks bahasa Inggris.", 3],
    ["lbe-detail", "lbe", "Detail dan inference", "Informasi tersurat dan tersirat.", 3],
    ["lbe-vocab", "lbe", "Vocabulary in context", "Makna kata berdasarkan konteks kalimat.", 2],
    ["lbe-ref", "lbe", "Reference dan connectors", "Rujukan kata ganti dan kata penghubung antarkalimat.", 2],
    ["lbe-ilmiah", "lbe", "Teks ilmiah dan berita", "Kebiasaan membaca teks akademik berbahasa Inggris dengan cepat.", 2],

    ["pm-fungsi", "pm", "Fungsi dan grafik", "Fungsi linear dan kuadrat, serta membaca grafik.", 3],
    ["pm-persamaan", "pm", "Persamaan dan pertidaksamaan", "Menyelesaikan dan memodelkan persamaan.", 3],
    ["pm-barisan", "pm", "Barisan dan deret", "Aritmetika dan geometri, serta penerapannya.", 2],
    ["pm-geometri", "pm", "Geometri dan trigonometri dasar", "Bangun datar/ruang dan perbandingan trigonometri.", 2],
    ["pm-data", "pm", "Statistika dan peluang", "Ukuran pemusatan, sebaran, dan peluang.", 2],
    ["pm-konteks", "pm", "Pemodelan soal kontekstual", "Menerjemahkan situasi nyata menjadi model matematika.", 3],
    ["pm-eksp", "pm", "Eksponen dan logaritma", "Sifat eksponen/logaritma dan pertumbuhan.", 1]
  ];
  const TOPIK = T.map(([id, subtes, nama, isi, dampak]) => ({ id, subtes, nama, isi, dampak }));

  const data = { SUBTES, TOPIK };
  if (typeof module !== "undefined" && module.exports) module.exports = data; else root.BELAJAR_DATA = data;
})(typeof window !== "undefined" ? window : globalThis);

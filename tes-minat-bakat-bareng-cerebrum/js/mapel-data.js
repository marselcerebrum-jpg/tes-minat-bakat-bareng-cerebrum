/*
 * Mata pelajaran pendukung program studi SNBP, kolom Kurikulum Merdeka.
 * Sumber: Keputusan Menteri Pendidikan Dasar dan Menengah No. 102/M/2025 (29 Juli 2025), Lampiran,
 * 59 kelompok program studi. Dibaca langsung dari halaman dokumen, lalu dicek per baris.
 * "dan/atau" = satu atau dua mapel itu relevan. Kolom Kurikulum 2013 sengaja tidak dimasukkan.
 * Baris 32 (Pendidikan) tidak menyebut mapel tertentu: tergantung program studi kependidikannya.
 */
(function (root) {
  const MAPEL = [
    ["mat", "Matematika"], ["mat-tl", "Matematika Tingkat Lanjut"],
    ["bind-tl", "Bahasa Indonesia Tingkat Lanjut"], ["bing", "Bahasa Inggris"], ["bing-tl", "Bahasa Inggris Tingkat Lanjut"], ["basing", "Bahasa asing lainnya"],
    ["fisika", "Fisika"], ["kimia", "Kimia"], ["biologi", "Biologi"],
    ["ekonomi", "Ekonomi"], ["sosiologi", "Sosiologi"], ["geografi", "Geografi"], ["antropologi", "Antropologi"],
    ["sejarah", "Sejarah"], ["pancasila", "Pendidikan Pancasila"], ["seni", "Seni Budaya"], ["pjok", "PJOK"]
  ].map(([id, nama]) => ({ id, nama }));

  /* [no, kelompok program studi, teks resmi, id mapel yang relevan] */
  const BARIS = [
    [1, "Seni", "Seni Budaya", ["seni"]],
    [2, "Sejarah", "Sejarah", ["sejarah"]],
    [3, "Linguistik", "Bahasa Indonesia Tingkat Lanjut dan/atau Bahasa Inggris", ["bind-tl", "bing"]],
    [4, "Susastra atau Sastra", "Bahasa Indonesia Tingkat Lanjut dan/atau bahasa asing yang relevan", ["bind-tl", "basing"]],
    [5, "Filsafat", "Sosiologi", ["sosiologi"]],
    [6, "Sosial", "Sosiologi", ["sosiologi"]],
    [7, "Ekonomi", "Ekonomi dan/atau Matematika", ["ekonomi", "mat"]],
    [8, "Pertahanan", "Pendidikan Pancasila", ["pancasila"]],
    [9, "Psikologi", "Sosiologi dan/atau Matematika", ["sosiologi", "mat"]],
    [10, "Kimia", "Kimia", ["kimia"]],
    [11, "Ilmu atau Sains Kebumian", "Fisika dan/atau Matematika Tingkat Lanjut", ["fisika", "mat-tl"]],
    [12, "Ilmu atau Sains Kelautan", "Biologi", ["biologi"]],
    [13, "Biologi", "Biologi", ["biologi"]],
    [14, "Biofisika", "Fisika", ["fisika"]],
    [15, "Fisika", "Fisika", ["fisika"]],
    [16, "Astronomi", "Fisika dan/atau Matematika Tingkat Lanjut", ["fisika", "mat-tl"]],
    [17, "Komputer", "Matematika Tingkat Lanjut", ["mat-tl"]],
    [18, "Logika", "Matematika Tingkat Lanjut", ["mat-tl"]],
    [19, "Matematika", "Matematika Tingkat Lanjut", ["mat-tl"]],
    [20, "Ilmu dan Sains Pertanian", "Biologi", ["biologi"]],
    [21, "Peternakan", "Biologi", ["biologi"]],
    [22, "Ilmu atau Sains Perikanan", "Biologi", ["biologi"]],
    [23, "Arsitektur", "Matematika dan/atau Fisika", ["mat", "fisika"]],
    [24, "Perencanaan Wilayah", "Ekonomi dan/atau Matematika", ["ekonomi", "mat"]],
    [25, "Desain", "Seni Budaya dan/atau Matematika", ["seni", "mat"]],
    [26, "Ilmu atau Sains Akuntansi", "Ekonomi", ["ekonomi"]],
    [27, "Ilmu atau Sains Manajemen", "Ekonomi", ["ekonomi"]],
    [28, "Logistik", "Ekonomi", ["ekonomi"]],
    [29, "Administrasi Bisnis", "Ekonomi", ["ekonomi"]],
    [30, "Bisnis", "Ekonomi", ["ekonomi"]],
    [31, "Ilmu atau Sains Komunikasi", "Sosiologi dan/atau Antropologi", ["sosiologi", "antropologi"]],
    [32, "Pendidikan", "Paling banyak 1 (satu) mata pelajaran pendukung yang relevan dengan program studi kependidikannya", []],
    [33, "Teknik atau rekayasa", "Fisika/Kimia dan/atau Matematika Tingkat Lanjut", ["fisika", "kimia", "mat-tl"]],
    [34, "Ilmu atau Sains Lingkungan", "Biologi", ["biologi"]],
    [35, "Kehutanan", "Biologi", ["biologi"]],
    [36, "Ilmu atau Sains Kedokteran", "Biologi dan/atau Kimia", ["biologi", "kimia"]],
    [37, "Ilmu atau Sains Kedokteran Gigi", "Biologi dan/atau Kimia", ["biologi", "kimia"]],
    [38, "Ilmu atau Sains Veteriner", "Biologi dan/atau Kimia", ["biologi", "kimia"]],
    [39, "Ilmu Farmasi", "Biologi dan/atau Kimia", ["biologi", "kimia"]],
    [40, "Ilmu atau Sains Gizi", "Biologi dan/atau Kimia", ["biologi", "kimia"]],
    [41, "Kesehatan Masyarakat", "Biologi", ["biologi"]],
    [42, "Kebidanan", "Biologi", ["biologi"]],
    [43, "Keperawatan", "Biologi", ["biologi"]],
    [44, "Kesehatan", "Biologi", ["biologi"]],
    [45, "Ilmu atau Sains Informasi", "Matematika Tingkat Lanjut", ["mat-tl"]],
    [46, "Hukum", "Sosiologi dan/atau Pendidikan Pancasila", ["sosiologi", "pancasila"]],
    [47, "Ilmu atau Sains Militer", "Sosiologi", ["sosiologi"]],
    [48, "Urusan Publik", "Sosiologi", ["sosiologi"]],
    [49, "Ilmu atau Sains Keolahragaan", "Pendidikan Jasmani, Olahraga, dan Kesehatan (PJOK) dan/atau Biologi", ["pjok", "biologi"]],
    [50, "Pariwisata", "Ekonomi dan/atau Bahasa Inggris Tingkat Lanjut/Bahasa Asing lainnya", ["ekonomi", "bing-tl", "basing"]],
    [51, "Transportasi", "Matematika Tingkat Lanjut", ["mat-tl"]],
    [52, "Bioteknologi, Biokewirausahaan, Bioinformatika", "Biologi dan/atau Matematika", ["biologi", "mat"]],
    [53, "Geografi, Geografi Lingkungan, Sains Informasi Geografi", "Geografi dan/atau Matematika", ["geografi", "mat"]],
    [54, "Informatika Medis atau Informatika Kesehatan", "Biologi dan/atau Matematika Tingkat Lanjut", ["biologi", "mat-tl"]],
    [55, "Konservasi Biologi, Konservasi Hewan Liar, Konservasi Hutan, Konservasi Sumber Daya Alam", "Biologi", ["biologi"]],
    [56, "Teknologi Pangan, Teknologi Hasil Pertanian/Peternakan/Perikanan", "Kimia dan/atau Biologi", ["kimia", "biologi"]],
    [57, "Sains Data", "Matematika Tingkat Lanjut", ["mat-tl"]],
    [58, "Sains Perkopian", "Biologi", ["biologi"]],
    [59, "Studi Humanitas", "Antropologi dan/atau Sosiologi", ["antropologi", "sosiologi"]]
  ];

  root.MAPEL_DATA = {
    SUMBER: "Kepmen Pendidikan Dasar dan Menengah No. 102/M/2025, Lampiran",
    LINK: "https://drive.google.com/file/d/1kHPPpHFCbeABqM5edmpXbBMlYEmF8qBB/view",
    MAPEL,
    KELOMPOK: BARIS.map(([no, nama, teks, opsi]) => ({ no, nama, teks, opsi }))
  };
  if (typeof module !== "undefined" && module.exports) module.exports = root.MAPEL_DATA;
})(typeof window !== "undefined" ? window : globalThis);

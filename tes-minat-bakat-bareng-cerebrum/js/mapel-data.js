/*
 * Mata pelajaran pendukung program studi SNBP, kolom Kurikulum Merdeka.
 * Sumber: Keputusan Menteri Pendidikan Dasar dan Menengah No. 102/M/2025 (29 Juli 2025), Lampiran,
 * 59 kelompok program studi. Dibaca langsung dari halaman dokumen, lalu dicek per baris.
 * "dan/atau" = satu atau dua mapel itu relevan. Kolom Kurikulum 2013 (IPA, IPS, Bahasa) ada di K13 di bawah.
 * Baris 32 (Pendidikan) tidak menyebut mapel tertentu: tergantung program studi kependidikannya.
 */
(function (root) {
  const MAPEL = [
    ["mat", "Matematika"], ["mat-tl", "Matematika Tingkat Lanjut"],
    ["bind", "Bahasa Indonesia"], ["bind-tl", "Bahasa Indonesia Tingkat Lanjut"], ["bing", "Bahasa Inggris"], ["bing-tl", "Bahasa Inggris Tingkat Lanjut"], ["basing", "Bahasa asing lainnya"],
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

  /* Kolom Kurikulum 2013 dari dokumen yang sama, per baris: [IPA, IPS, Bahasa], masing-masing [teks resmi, id mapel].
     "Matematika dari kelompok peminatan MIPA" dipetakan ke Matematika biasa. "Bahasa dan Sastra Inggris" ke Bahasa Inggris. */
  const x = (t, i) => [[t, i], [t, i], [t, i]];
  const MIPA = (t, i) => [[t, i], [t.replace(" dari kelompok peminatan MIPA", ""), i], [t.replace(" dari kelompok peminatan MIPA", ""), i]];
  const S = x("Sosiologi", ["sosiologi"]);
  const TIGA = [["Sejarah Indonesia", ["sejarah"]], ["Sosiologi", ["sosiologi"]], ["Antropologi", ["antropologi"]]];
  const MAT = MIPA("Matematika dari kelompok peminatan MIPA", ["mat"]);
  const FM = MIPA("Fisika dan/atau Matematika dari kelompok peminatan MIPA", ["fisika", "mat"]);
  const BIO = x("Biologi", ["biologi"]), EK = [["Matematika dan/atau Ekonomi", ["mat", "ekonomi"]], ["Ekonomi", ["ekonomi"]], ["Matematika dan/atau Ekonomi", ["mat", "ekonomi"]]];
  const K13 = {
    1: x("Seni Budaya", ["seni"]), 2: x("Sejarah Indonesia", ["sejarah"]), 3: x("Bahasa Indonesia dan/atau Bahasa Inggris", ["bind", "bing"]),
    4: x("Bahasa Indonesia dan/atau bahasa asing yang relevan", ["bind", "basing"]), 5: TIGA, 6: TIGA,
    7: [["Matematika", ["mat"]], ["Ekonomi dan/atau matematika", ["ekonomi", "mat"]], ["Matematika", ["mat"]]], 8: x("PPKn", ["pancasila"]),
    9: [["Matematika", ["mat"]], ["Sosiologi", ["sosiologi"]], ["Matematika", ["mat"]]], 10: x("Kimia", ["kimia"]),
    11: [FM[0], ["Fisika dan/atau Geografi", ["fisika", "geografi"]], FM[2]], 12: [["Biologi", ["biologi"]], ["Biologi dan/atau Geografi", ["biologi", "geografi"]], ["Biologi", ["biologi"]]],
    13: BIO, 14: x("Fisika", ["fisika"]), 15: x("Fisika", ["fisika"]), 16: FM, 17: MAT, 18: MAT, 19: MAT, 20: BIO, 21: BIO, 22: BIO,
    23: x("Matematika dan/atau Fisika", ["mat", "fisika"]), 24: [["Matematika", ["mat"]], ["Ekonomi dan/atau Matematika", ["ekonomi", "mat"]], ["Matematika", ["mat"]]],
    25: x("Seni Budaya dan/atau Matematika", ["seni", "mat"]), 26: EK, 27: EK, 28: EK, 29: EK, 30: EK,
    31: [["Bahasa Indonesia dan/atau Sosiologi", ["bind", "sosiologi"]], ["Sosiologi", ["sosiologi"]], ["Antropologi dan/atau Sosiologi", ["antropologi", "sosiologi"]]],
    32: x("Paling banyak 1 (satu) mata pelajaran pendukung yang relevan dengan program studi kependidikannya", []),
    33: MIPA("Fisika/Kimia dan/atau Matematika dari kelompok peminatan MIPA", ["fisika", "kimia", "mat"]), 34: BIO, 35: BIO,
    36: x("Biologi dan/atau Kimia", ["biologi", "kimia"]), 37: x("Biologi dan/atau Kimia", ["biologi", "kimia"]), 38: x("Biologi dan/atau Kimia", ["biologi", "kimia"]),
    39: x("Biologi dan/atau Kimia", ["biologi", "kimia"]), 40: x("Biologi dan/atau Kimia", ["biologi", "kimia"]),
    41: [["Biologi", ["biologi"]], ["Sosiologi dan/atau Biologi", ["sosiologi", "biologi"]], ["Biologi", ["biologi"]]], 42: BIO, 43: BIO, 44: BIO, 45: MAT,
    46: [["PPKn", ["pancasila"]], ["Sosiologi dan/atau PPKn", ["sosiologi", "pancasila"]], ["PPKn", ["pancasila"]]],
    47: [["PPKn dan/atau Sosiologi", ["pancasila", "sosiologi"]], ["Sosiologi", ["sosiologi"]], ["PPKn dan/atau Antropologi", ["pancasila", "antropologi"]]],
    48: [["PPKn dan/atau Sosiologi", ["pancasila", "sosiologi"]], ["Sosiologi", ["sosiologi"]], ["PPKn dan/atau Antropologi", ["pancasila", "antropologi"]]],
    49: [["Pendidikan Jasmani, Olahraga, dan Kesehatan (PJOK) dan/atau Biologi", ["pjok", "biologi"]], ["PJOK", ["pjok"]], ["PJOK", ["pjok"]]],
    50: [["Bahasa Inggris dan/atau Ekonomi", ["bing", "ekonomi"]], ["Ekonomi dan/atau Bahasa Inggris", ["ekonomi", "bing"]], ["Bahasa dan Sastra Inggris dan/atau Bahasa Asing lainnya", ["bing", "basing"]]],
    51: MAT, 52: x("Biologi dan/atau Matematika", ["biologi", "mat"]),
    53: [["Fisika dan/atau Matematika", ["fisika", "mat"]], ["Geografi dan/atau Matematika", ["geografi", "mat"]], ["Matematika", ["mat"]]],
    54: MIPA("Biologi dan/atau Matematika dari kelompok peminatan MIPA", ["biologi", "mat"]), 55: BIO, 56: x("Kimia dan/atau Biologi", ["kimia", "biologi"]),
    57: MAT, 58: BIO, 59: [["PPKn dan/atau Sosiologi", ["pancasila", "sosiologi"]], ["Sosiologi", ["sosiologi"]], ["Antropologi", ["antropologi"]]]
  };
  const KUR = { merdeka: 0, ipa: 0, ips: 1, bahasa: 2 };
  /* Daftar kelompok menurut kurikulum siswa: "merdeka" | "ipa" | "ips" | "bahasa" (K13 per peminatan). */
  function untuk(kur) {
    if (kur === "merdeka" || !(kur in KUR)) return BARIS_OBJ;
    return BARIS_OBJ.map((k) => { const [teks, opsi] = K13[k.no][KUR[kur]]; return { no: k.no, nama: k.nama, teks, opsi }; });
  }
  const BARIS_OBJ = BARIS.map(([no, nama, teks, opsi]) => ({ no, nama, teks, opsi }));

  /* Rumpun tes minat (kunci di riasec.js) -> nomor kelompok Kepmen. PERKIRAAN editorial kami, bukan dari dokumen:
     Kepmen memetakan kelompok, bukan nama prodi. Sistem Informasi, Teknik Industri, Hubungan Internasional dll. paling tidak pasti. */
  const RUMPUN = {
    kedokteran: [36], dokter_gigi: [37], dokter_hewan: [38], farmasi: [39], keperawatan: [43], kesmas: [41], gizi: [40],
    informatika: [17], sisfo: [45], elektro: [33], sipil: [33], mesin: [33], industri: [33], tekkim: [33], lingkungan: [34],
    arsitektur: [23], agrotek: [20], agribisnis: [20], kehutanan: [35], kelautan: [12, 22], statistika: [57], matematika: [19],
    sains: [10, 13, 15], dkv: [25], desain: [25], seni: [1], psikologi: [9], pgsd: [32], bk: [32], pend_inggris: [32], pend_mtk: [32],
    olahraga: [49], komunikasi: [31], akuntansi: [26], manajemen: [27], bisnis_digital: [30], adm_bisnis: [29], ekonomi: [7],
    hukum: [46], hi: [6], adm_publik: [48], politik: [6], sosiologi: [6], sastra_inggris: [4], sastra_indo: [4], pariwisata: [50]
  };

  root.MAPEL_DATA = {
    RUMPUN,
    SUMBER: "Kepmen Pendidikan Dasar dan Menengah No. 102/M/2025, Lampiran",
    LINK: "https://drive.google.com/file/d/1kHPPpHFCbeABqM5edmpXbBMlYEmF8qBB/view",
    MAPEL,
    KELOMPOK: BARIS_OBJ, K13, untuk
  };
  if (typeof module !== "undefined" && module.exports) module.exports = root.MAPEL_DATA;
})(typeof window !== "undefined" ? window : globalThis);

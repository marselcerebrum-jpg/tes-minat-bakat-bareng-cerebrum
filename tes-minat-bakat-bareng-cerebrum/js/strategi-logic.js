/*
 * Logika Strategi Pemilihan Jurusan (tanpa DOM, bisa diuji di Node: scripts/test-strategi.js).
 * Aturan pemilihan mengikuti ketentuan SNPMB. Ambang angka (rapor 87/90, ranking 30, TKA 85,
 * skor tryout 600/650, keketatan 5/10/15) adalah PANDUAN, bukan aturan resmi.
 */
(function (root) {
  const S = {};

  /* Kuat/lemah posisi SNBP dari 9 indikator. Mengembalikan daftar pendukung, tantangan, netral. */
  S.nilaiSnbp = function (d) {
    const out = { pendukung: [], tantangan: [], netral: [] };
    const taruh = (k, label, teks) => out[k].push({ label, teks });

    if (d.rapor >= 90) taruh("pendukung", "Rata-rata rapor", "≥ 90 adalah faktor pendukung kuat.");
    else if (d.rapor >= 87) taruh("netral", "Rata-rata rapor", "87–89,9 tergolong kompetitif. Naik ke 90 akan jadi pendukung kuat.");
    else taruh("tantangan", "Rata-rata rapor", "Di bawah 87, persaingan SNBP di PTN favorit didominasi nilai tinggi.");

    if (d.tren === "naik" || d.tren === "stabil") taruh("pendukung", "Tren nilai", "Stabil atau naik menunjukkan konsistensi.");
    else taruh("tantangan", "Tren nilai", "Nilai turun atau naik-turun bisa menimbulkan keraguan.");

    if (d.ranking > 0 && d.ranking <= 30) taruh("pendukung", "Ranking paralel", "Peringkat atas, pesaing internal lebih sedikit.");
    else if (d.ranking > 30) taruh("tantangan", "Ranking paralel", "Di luar sekitar 30 besar paralel, prioritas cenderung ke siswa peringkat atas.");

    if (d.akreditasi === "A") taruh("pendukung", "Akreditasi sekolah", "Akreditasi A: indeks sekolah dan kuota lebih realistis.");
    else taruh("tantangan", "Akreditasi sekolah", "Akreditasi B/C tetap mungkin, tapi harus diimbangi indikator lain yang kuat.");

    if (d.prestasi) taruh("pendukung", "Sertifikat prestasi", "Prestasi relevan dan kredibel menjadi penguat.");
    else taruh("netral", "Sertifikat prestasi", "Tidak wajib. Kamu akan bersaing dengan peserta yang punya nilai tambah ini.");

    if (d.alumni) taruh("pendukung", "Alumni lolos di jurusan/PTN yang sama", "PTN sudah punya rekam jejak sekolahmu.");
    else taruh("tantangan", "Alumni lolos di jurusan/PTN yang sama", "Belum ada rekam jejak sekolahmu di jurusan/PTN itu.");

    if (d.lintas) taruh("tantangan", "Lintas jurusan", "Risiko tinggi: SNBP menekankan kesesuaian mata pelajaran pendukung.");
    else taruh("pendukung", "Lintas jurusan", "Sesuai jurusan, mapel pendukungmu relevan.");

    if (d.tka == null || Number.isNaN(d.tka)) taruh("netral", "Skor TKA", "Belum diisi, dilewati.");
    else if (d.tka >= 85) taruh("pendukung", "Skor TKA", "85–100 memperkuat validasi nilai rapor.");
    else taruh("tantangan", "Skor TKA", "Di bawah 85, terutama berat di jurusan peminat tinggi.");

    if (d.pesaing) taruh("tantangan", "Pesaing internal", "Ada siswa sekolahmu bernilai lebih tinggi di jurusan yang sama.");
    else taruh("pendukung", "Pesaing internal", "Tidak ada pesaing internal yang lebih tinggi.");

    const p = out.pendukung.length, t = out.tantangan.length;
    out.hasil = t > p ? "lemah" : p > t ? "kuat" : "seimbang";
    return out;
  };

  /* Zona skor tryout SNBT dari beberapa kali tryout. */
  S.zonaSnbt = function (skor) {
    const n = skor.length;
    if (!n) return null;
    const rata = skor.reduce((a, b) => a + b, 0) / n;
    const rentang = Math.max(...skor) - Math.min(...skor);
    return {
      n, rata: Math.round(rata), rentang,
      zona: rata >= 650 ? "tinggi" : rata >= 600 ? "menengah" : "rendah",
      stabil: n >= 3 && rentang <= 50
    };
  };

  /* Komposisi pilihan SNBT. jenjang: array berisi "S1" | "D4" | "D3". */
  S.cekKomposisi = function (jenjang) {
    const n = jenjang.length, a = jenjang.filter((j) => j === "S1").length, v = n - a, d3 = jenjang.filter((j) => j === "D3").length;
    if (n < 1) return { ok: false, pesan: "Pilih minimal 1 program studi." };
    if (n > 4) return { ok: false, pesan: "Maksimal 4 program studi." };
    const ok = n <= 2 ||
      (n === 3 && ((a === 2 && v === 1) || (a === 1 && v === 2) || (a === 0 && v === 3 && d3 >= 1))) ||
      (n === 4 && ((a === 2 && v === 2 && d3 >= 1) || (a === 1 && v === 3 && d3 >= 1)));
    if (ok) return { ok: true, pesan: "" };
    return {
      ok: false,
      pesan: n === 3
        ? "3 pilihan harus: 2 akademik + 1 vokasi, 1 akademik + 2 vokasi, atau 3 vokasi (minimal 1 D3)."
        : "4 pilihan harus: 2 akademik + 2 vokasi, atau 1 akademik + 3 vokasi, dengan minimal 1 D3."
    };
  };

  /* Pita keketatan (persen diterima; kecil = ketat). */
  S.pita = function (k) {
    return k <= 5 ? "Sangat ketat" : k <= 10 ? "Ketat" : k <= 15 ? "Sedang" : "Lebih longgar";
  };

  /* Urutan pilihan: tiap pilihan sebaiknya setara atau lebih longgar dari sebelumnya.
     Selisih <= 2 poin dianggap tipis: boleh ditukar, utamakan yang lebih diminati. */
  S.cekUrutan = function (pilihan) {
    const catatan = [];
    for (let i = 1; i < pilihan.length; i++) {
      const sebelum = pilihan[i - 1], kini = pilihan[i];
      if (!(sebelum.k >= 0) || !(kini.k >= 0)) continue;
      const selisih = sebelum.k - kini.k;
      if (selisih > 2) catatan.push({ jenis: "salah", pesan: `Pilihan ${i + 1} (${kini.nama || "tanpa nama"}) lebih ketat dari pilihan ${i}. Pilihan yang lebih ketat sebaiknya di atas.` });
      else if (selisih > 0) catatan.push({ jenis: "info", pesan: `Pilihan ${i} dan ${i + 1} selisih keketatannya tipis, jadi boleh ditukar. Utamakan yang lebih kamu inginkan.` });
    }
    return catatan;
  };

  /* Perubahan daya tampung (turun = persaingan cenderung makin ketat). */
  S.tren = function (ini, lalu) {
    if (!(ini > 0) || !(lalu > 0) || ini === lalu) return null;
    return ini < lalu ? { arah: "turun", pesan: `Daya tampung turun ${lalu - ini} kursi, persaingan cenderung makin ketat.` }
      : { arah: "naik", pesan: `Daya tampung naik ${ini - lalu} kursi, peluang cenderung lebih besar.` };
  };

  /* Saran sesuai zona skor tryout. */
  S.saranZona = function (zona, pilihan) {
    const k = pilihan.map((p) => p.k).filter((x) => x >= 0);
    const out = [];
    if (zona === "tinggi" && k.length > 1 && k.every((x) => x <= 5)) out.push("Semua pilihanmu sangat ketat. Meski skor tinggi, SNBT tetap kompetisi nasional: sisipkan minimal satu pilihan lebih longgar.");
    if (zona === "menengah" && k.length >= 3 && k[k.length - 1] <= 10) out.push("Skor menengah: pilihan terakhir sebaiknya yang paling realistis (keketatan di atas 10%).");
    if (zona === "rendah" && k.some((x) => x <= 15)) out.push("Skor tryout masih di bawah 600: panduan menyarankan jurusan dengan keketatan di atas 15% dan daya tampung lebih besar.");
    return out;
  };

  /* Aturan SNBP: maksimal 2; jika 2, salah satu PTN harus se-provinsi dengan sekolah asal. */
  S.cekSnbp = function (pilihan) {
    if (pilihan.length < 1) return { ok: false, pesan: "Isi minimal 1 pilihan." };
    if (pilihan.length > 2) return { ok: false, pesan: "SNBP maksimal 2 pilihan." };
    if (pilihan.length === 2 && !pilihan.some((p) => p.provinsiSama)) return { ok: false, pesan: "Jika memilih 2 prodi, salah satu PTN harus berada di provinsi yang sama dengan sekolah asalmu." };
    return { ok: true, pesan: "" };
  };

  if (typeof module !== "undefined" && module.exports) module.exports = S; else root.STRATEGI = S;
})(typeof window !== "undefined" ? window : globalThis);

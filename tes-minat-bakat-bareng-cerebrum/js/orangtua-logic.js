/*
 * Ringkasan untuk orang tua dari data yang tersimpan di perangkat siswa (tanpa DOM, diuji di scripts/test-orangtua.js).
 * Tidak ada data yang dikirim ke server: siswa yang memutuskan membagikannya (salin atau cetak).
 */
(function (root) {
  const O = {};
  const pct = (n) => String(Math.round(n * 100) / 100).replace(".", ",");
  const ms = (s) => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d); };

  /* in: { hasil, strategi, belajar, planner, mapel:[{nama,skor}] (kelompok jurusan terkuat dari nilai rapor, boleh kosong), tipe:{R:{id}}, subtes:[{id,nama}], hariIni:"YYYY-MM-DD" } */
  O.ringkas = function (in_) {
    const { hasil, strategi, belajar, planner, mapel = [], tipe = {}, subtes = [], hariIni } = in_;
    const bagian = [];

    const minat = [];
    if (hasil && /^[RIASEC]{3}$/.test(hasil.kode || "")) {
      minat.push(`Kode minat ${hasil.kode}: ${hasil.kode.split("").map((k) => (tipe[k] || {}).id || k).join(", ")}.`);
      if ((hasil.atas || []).length) minat.push(`Rumpun jurusan yang paling cocok: ${hasil.atas.join(", ")}.`);
    } else minat.push("Belum mengerjakan tes minat.");
    bagian.push({ judul: "Minat", baris: minat });

    bagian.push({ judul: "Nilai rapor", baris: mapel.length
      ? [`Kelompok jurusan yang mapel pendukungnya paling kuat: ${mapel.map((m) => `${m.nama} (${pct(m.skor)})`).join(", ")}.`, "Ini rata-rata nilai yang diisi sendiri, bukan nilai seleksi resmi."]
      : ["Belum mengisi nilai rapor per mapel."] });

    const rencana = [];
    const j = strategi && strategi.jalur, pil = j && strategi.pil && strategi.pil[j] ? strategi.pil[j].filter((x) => x.nama) : [];
    if (pil.length) {
      rencana.push(`Jalur yang direncanakan: ${j.toUpperCase()}.`);
      pil.forEach((x, i) => rencana.push(`Pilihan ${i + 1}: ${x.nama}${x.jenjang && j === "snbt" ? " (" + x.jenjang + ")" : ""}${x.k >= 0 && x.k !== "" && x.k != null ? `, keketatan ${pct(x.k)}%` : ""}.`));
    } else rencana.push("Belum menyusun pilihan jurusan.");
    bagian.push({ judul: "Rencana jurusan", baris: rencana });

    const siap = [];
    if (belajar && belajar.skor && belajar.target > 0) {
      const gap = subtes.filter((s) => belajar.skor[s.id] > 0).map((s) => ({ nama: s.nama, gap: Math.round(belajar.target - belajar.skor[s.id]) })).filter((x) => x.gap > 0).sort((a, b) => b.gap - a.gap).slice(0, 3);
      siap.push(`Target skor tryout: ${belajar.target}.`);
      siap.push(gap.length ? `Subtes yang paling perlu dikejar: ${gap.map((x) => `${x.nama} (kurang ${x.gap})`).join(", ")}.` : "Semua skor tryout yang dicatat sudah mencapai target.");
    } else siap.push("Belum mencatat skor tryout.");
    if (planner && /^\d{4}-\d{2}-\d{2}$/.test(planner.ujian || "") && hariIni) {
      const sisa = Math.round((ms(planner.ujian) - ms(hariIni)) / 864e5);
      const selesai = Object.values(planner.selesai || {}).filter(Boolean).length;
      siap.push(sisa >= 0 ? `Ujian ${sisa === 0 ? "hari ini" : "dalam " + sisa + " hari"}. Sesi belajar yang sudah dicentang: ${selesai}.` : "Tanggal ujian di jadwal sudah lewat.");
    }
    bagian.push({ judul: "Persiapan", baris: siap });

    bagian.push({ judul: "Cara mendampingi", baris: [
      "Tanyakan alasan di balik tiap pilihan jurusan, bukan hanya nama kampusnya.",
      "Pastikan ada pilihan cadangan yang lebih terjangkau peluangnya.",
      "Bantu menjaga jadwal belajar dan istirahat. Cek tanggal dan aturan resmi di snpmb.id bersama-sama."
    ] });
    return { bagian };
  };

  O.teks = (r) => r.bagian.map((b) => b.judul + "\n" + b.baris.map((x) => "- " + x).join("\n")).join("\n\n");

  if (typeof module !== "undefined" && module.exports) module.exports = O; else root.ORTU = O;
})(typeof window !== "undefined" ? window : globalThis);

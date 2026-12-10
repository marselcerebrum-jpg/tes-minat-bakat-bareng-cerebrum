/* Halaman Timer Latihan. Logika hitung di waktu-logic.js. Waktu dihitung dari Date.now(), bukan hitungan interval. */
(function () {
  const W = window.WAKTU, { SUBTES } = window.BELAJAR_DATA;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const NAMA = Object.fromEntries(SUBTES.map((s) => [s.id, s.nama]));
  /* [jumlah soal, menit]: perkiraan struktur SNBT 2025, bisa diubah di formulir */
  const BAWAAN = { pu: [30, 30], ppu: [20, 15], pbm: [20, 25], pk: [15, 20], lbi: [30, 45], lbe: [20, 30], pm: [20, 45] };
  const KUNCI = "tmb_timer", BATAS_LAMA = 1.5;
  const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  const baca = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  let riwayat = Array.isArray(baca(KUNCI)) ? baca(KUNCI) : [];
  const desimal = (n) => String(Math.round(n * 100) / 100).replace(".", ",");
  $("yr").textContent = new Date().getFullYear();

  /* Saat latihan berjalan, hanya timer yang tampil: intro disembunyikan agar sisa waktu jadi satu-satunya titik fokus */
  const tampil = (id) => { ["v-setup", "v-lari", "v-hasil"].forEach((v) => $(v).classList.toggle("hidden", v !== id)); $("intro").classList.toggle("hidden", id === "v-lari"); };

  /* ---------- Setup ---------- */
  $("subtes").innerHTML = SUBTES.map((s) => `<option value="${s.id}">${esc(s.nama)}</option>`).join("");
  function isiBawaan() { const [n, m] = BAWAAN[$("subtes").value]; $("soal").value = n; $("menit").value = m; infoTarget(); }
  function infoTarget() {
    const n = +$("soal").value, m = +$("menit").value;
    $("target").innerHTML = n > 0 && m > 0
      ? `Target <b>${W.format((m * 60) / n)}</b> per soal. Dianggap terlalu lama setelah <b>${W.format((m * 60 / n) * BATAS_LAMA)}</b>.` : "";
  }
  $("subtes").addEventListener("change", isiBawaan);
  $("soal").addEventListener("input", infoTarget);
  $("menit").addEventListener("input", infoTarget);
  isiBawaan();

  function gambarRiwayat() {
    if (!riwayat.length) { $("riwayat").innerHTML = `<p class="muted">Belum ada latihan. Sesi pertamamu akan muncul di sini.</p>`; return; }
    const tren = SUBTES.map((s) => [s, W.tren(riwayat.filter((r) => r.subtes === s.id))]).filter((x) => x[1]);
    $("riwayat").innerHTML = `<div class="scroll-x"><table><thead><tr><th>Tanggal</th><th>Subtes</th><th>Soal</th><th>Rata-rata vs target</th></tr></thead><tbody>
      ${riwayat.slice(-8).reverse().map((r) => `<tr><td>${esc(r.tgl)}</td><td>${esc(NAMA[r.subtes] || r.subtes)}</td><td>${r.dikerjakan}/${r.soal}</td><td>${desimal(r.rasio)}x</td></tr>`).join("")}</tbody></table></div>
      ${tren.length ? `<ul class="plain">${tren.map(([s, t]) => `<li>${esc(s.nama)}: ${t.membaik ? "makin cepat" : t.memburuk ? "makin lambat" : "tetap"} (${desimal(t.pertama)}x ke ${desimal(t.terakhir)}x target dalam ${t.n} sesi)</li>`).join("")}</ul>` : ""}`;
  }
  gambarRiwayat();

  /* ---------- Latihan ---------- */
  let run = null, ticker = null;
  const lewatMs = () => run.terkumpul + (run.aktifSejak ? Date.now() - run.aktifSejak : 0);

  $("f").addEventListener("submit", (e) => {
    e.preventDefault();
    const soal = Math.round(+$("soal").value), menit = +$("menit").value;
    if (!(soal >= 1 && soal <= 200 && menit >= 1 && menit <= 300)) { $("err").textContent = "Isi jumlah soal (1 sampai 200) dan durasi (1 sampai 300 menit)."; $("err").classList.remove("hidden"); return; }
    $("err").classList.add("hidden");
    run = { subtes: $("subtes").value, soal, menit, target: (menit * 60) / soal, durMs: menit * 60000, terkumpul: 0, aktifSejak: Date.now(), i: 0, mulaiSoal: 0, detik: [], lewati: [], jeda: false };
    $("l-subtes").textContent = `${NAMA[run.subtes]}, ${soal} soal, ${menit} menit`;
    tampil("v-lari"); gambarLari();
    ticker = setInterval(gambarLari, 250);
    $("lanjut").focus();
  });

  function gambarLari() {
    const t = lewatMs();
    if (t >= run.durMs) { akhiri("habis"); return; }
    $("sisa").textContent = W.format((run.durMs - t) / 1000);
    $("no").textContent = `Soal ${run.i + 1} dari ${run.soal}`;
    const se = (t - run.mulaiSoal) / 1000, lama = se > run.target * BATAS_LAMA;
    $("soal-fill").style.width = Math.min(100, (se / (run.target * BATAS_LAMA)) * 100) + "%";
    $("soal-bar").classList.toggle("lama", lama);
    $("soal-info").classList.toggle("lama", lama);
    $("soal-info").textContent = lama ? `${W.format(se)}: sudah melewati batas ${W.format(run.target * BATAS_LAMA)}. Pertimbangkan lewati.` : `${W.format(se)} dari target ${W.format(run.target)}`;
    const selisih = run.i - t / 1000 / run.target;
    $("pace").textContent = run.jeda ? "Dijeda. Waktu tidak berjalan." : selisih >= 1 ? `Kamu sekitar ${Math.floor(selisih)} soal lebih cepat dari target.`
      : selisih <= -1 ? `Kamu sekitar ${Math.floor(-selisih)} soal tertinggal. Lewati soal yang menahan, kembali di akhir.` : "Pas dengan target.";
    $("lanjut").textContent = run.i === run.soal - 1 ? "Selesai latihan" : "Soal berikutnya";
  }

  function catat(dilewati) {
    if (run.jeda) return;
    const t = lewatMs();
    run.detik.push((t - run.mulaiSoal) / 1000); run.lewati.push(dilewati);
    run.mulaiSoal = t; run.i++;
    if (run.i >= run.soal) akhiri("semua"); else gambarLari();
  }
  $("lanjut").addEventListener("click", () => catat(false));
  $("lewati").addEventListener("click", () => catat(true));
  $("jeda").addEventListener("click", () => {
    if (run.jeda) { run.aktifSejak = Date.now(); run.jeda = false; }
    else { run.terkumpul = lewatMs(); run.aktifSejak = null; run.jeda = true; }
    $("jeda").textContent = run.jeda ? "Lanjutkan" : "Jeda";
    $("lanjut").disabled = $("lewati").disabled = run.jeda;
    gambarLari();
  });
  $("selesai").addEventListener("click", () => akhiri("manual"));
  window.addEventListener("beforeunload", (e) => { if (run && ticker) { e.preventDefault(); e.returnValue = ""; } });

  /* ---------- Hasil ---------- */
  function akhiri(sebab) {
    if (!ticker) return;
    clearInterval(ticker); ticker = null;
    const r = W.ringkasSesi({ detik: run.detik, lewati: run.lewati, menit: run.menit, soal: run.soal });
    const d = new Date();
    if (r.dikerjakan) {
      riwayat.push({ tgl: `${d.getDate()} ${BULAN[d.getMonth()]}`, subtes: run.subtes, soal: run.soal, menit: run.menit, dikerjakan: r.dikerjakan, dilewati: r.dilewati, avg: Math.round(r.avg), rasio: Math.round(r.rasio * 100) / 100 });
      riwayat = riwayat.slice(-30);
      try { localStorage.setItem(KUNCI, JSON.stringify(riwayat)); } catch (e) {}
    }
    $("h-judul").textContent = sebab === "habis" ? "Waktu habis" : "Latihan selesai";
    $("h-skor").innerHTML = r.dikerjakan ? `<div><b>${W.format(r.avg)}</b><span>rata-rata per soal</span></div><div><b>${W.format(r.target)}</b><span>target per soal</span></div><div><b>${r.dikerjakan}/${run.soal}</b><span>soal tercatat</span></div>` : "";
    const cat = [];
    if (!r.dikerjakan) cat.push("Belum ada soal yang tercatat, jadi sesi ini tidak masuk riwayat.");
    else {
      cat.push(r.avg <= r.target ? "Kecepatanmu sesuai target. Pertahankan, lalu coba soal yang lebih sulit."
        : `Rata-rata ${W.format(r.avg)} melebihi target ${W.format(r.target)}. Coba pasang batas ${W.format(r.target * BATAS_LAMA)} per soal: lewati yang melewatinya dan kembali di akhir.`);
      if (r.dilewati) cat.push(`Kamu melewati ${r.dilewati} soal. Kembali ke soal itu selagi waktu masih ada.`);
      if (sebab === "habis" && r.dikerjakan < run.soal) cat.push(`Waktu habis saat ${run.soal - r.dikerjakan} soal belum tercatat. Latih menentukan lebih cepat soal mana yang dikerjakan dulu.`);
    }
    $("h-catatan").innerHTML = `<div class="catatan"><ul class="plain" style="margin:0">${cat.map((c) => `<li>${esc(c)}</li>`).join("")}</ul></div>`;
    const tren = W.tren(riwayat.filter((x) => x.subtes === run.subtes));
    $("h-detail").innerHTML = (r.terlama.length ? `<h2>Soal yang paling lama</h2><ul class="plain">${r.terlama.map((k) => `<li>Soal ${k + 1}: ${W.format(run.detik[k])}${run.lewati[k] ? " (dilewati)" : ""}</li>`).join("")}</ul>` : "")
      + (r.kelamaan.length ? `<p class="muted">Melewati batas ${W.format(r.target * BATAS_LAMA)}: soal ${r.kelamaan.map((k) => k + 1).join(", ")}.</p>` : "")
      + (tren ? `<h2>Tren ${esc(NAMA[run.subtes])}</h2><p class="muted">${tren.membaik ? "Makin cepat" : tren.memburuk ? "Makin lambat" : "Tetap"}: dari ${desimal(tren.pertama)}x target di sesi pertama ke ${desimal(tren.terakhir)}x di sesi terakhir (${tren.n} sesi).</p>` : "");
    tampil("v-hasil"); gambarRiwayat(); run = null;
  }
  $("ulang").addEventListener("click", () => { tampil("v-setup"); $("subtes").focus(); });
})();

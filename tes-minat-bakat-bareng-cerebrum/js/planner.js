/* Halaman Jadwal Belajar Mingguan. Roadmap diambil dari data Peta Subtes (tmb_belajar). */
(function () {
  const B = window.BELAJAR, W = window.WAKTU, { SUBTES, TOPIK } = window.BELAJAR_DATA;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const baca = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const NAMA = Object.fromEntries(SUBTES.map((s) => [s.id, s.nama]));
  const NAMA_HARI = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
  const NAMA_BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  const KUNCI = "tmb_planner";
  $("yr").textContent = new Date().getFullYear();

  const lokal = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

  /* Roadmap dari Peta Subtes */
  const bl = baca("tmb_belajar");
  const lengkap = bl && bl.target && SUBTES.every((s) => bl.skor && bl.skor[s.id] >= 0);
  let antrian = [];
  if (lengkap) {
    const prio = B.prioritas(SUBTES, bl.skor, bl.target);
    antrian = B.roadmap(TOPIK, prio, bl.status || {});
  }

  /* Kondisi kosong: belum ada roadmap, atau semua subtes sudah di atas target */
  if (!lengkap || !antrian.length) {
    $("kosong").classList.remove("hidden");
    $("kosong-teks").textContent = !lengkap
      ? "Jadwal dibuat dari roadmap topikmu, dan roadmap dibuat dari skor tryout per subtes. Isi dulu di Peta Subtes."
      : "Semua subtes sudah di atas targetmu, jadi belum ada topik prioritas untuk dijadwalkan. Naikkan targetmu di Peta Subtes, atau pakai timer untuk menjaga kecepatan.";
    return;
  }

  const st = Object.assign({ ujian: "", jam: { wk: 2, sab: 3, min: 2 }, selesai: {} }, baca(KUNCI) || {});
  const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(st)); } catch (e) {} };
  $("f").classList.remove("hidden");
  $("ujian").min = lokal();
  $("ujian").value = st.ujian; $("j-wk").value = st.jam.wk; $("j-sab").value = st.jam.sab; $("j-min").value = st.jam.min;

  const totalSemua = antrian.reduce((a, t) => a + W.sesiTopik(t), 0);
  let jadwal = null;

  function galat(m) { $("err").textContent = m; $("err").classList.toggle("hidden", !m); }

  function buat() {
    const jam = { wk: +$("j-wk").value, sab: +$("j-sab").value, min: +$("j-min").value };
    if (!$("ujian").value) return galat("Isi tanggal ujianmu."), false;
    if ([jam.wk, jam.sab, jam.min].some((x) => !(x >= 0 && x <= 12))) return galat("Jam belajar harus antara 0 dan 12 per hari."), false;
    const j = W.jadwal({ mulai: lokal(), ujian: $("ujian").value, jam, antrian, selesai: st.selesai });
    if (j.galat) return galat(j.galat), false;
    galat("");
    st.ujian = $("ujian").value; st.jam = jam; simpan();
    jadwal = j; gambar();
    return true;
  }

  function progres() {
    const n = Object.values(st.selesai).filter(Boolean).length;
    $("n-selesai").textContent = `${n}/${totalSemua}`;
    $("n-teks").textContent = n >= totalSemua ? "sesi selesai. Roadmap tuntas, lanjutkan dengan tryout." : "sesi selesai";
    $("bar").style.width = Math.min(100, (n / totalSemua) * 100) + "%";
  }

  function gambar() {
    $("hasil").classList.remove("hidden");
    progres();
    const tm = jadwal.tidakMuat;
    $("peringatan").innerHTML = tm.length ? `<div class="peringatan" role="status"><strong>${tm.reduce((a, t) => a + t.sesi, 0)} sesi belum muat sebelum ujian.</strong>
      Tambah jam belajar atau mulai lebih rapat. Yang paling akhir dalam roadmap yang tidak terjadwal:
      <ul>${tm.slice(0, 5).map((t) => `<li>${esc(t.nama)} (${t.sesi} sesi)</li>`).join("")}${tm.length > 5 ? `<li>dan ${tm.length - 5} topik lain</li>` : ""}</ul></div>` : "";

    /* Kelompokkan per minggu (Senin sebagai awal) */
    const minggu = [];
    jadwal.hari.forEach((h) => {
      const awalMinggu = h.dow === 1 || !minggu.length;
      if (awalMinggu) minggu.push([]);
      minggu[minggu.length - 1].push(h);
    });
    const hariIni = lokal();
    $("minggu").innerHTML = minggu.map((hs, i) => {
      const a = hs[0].tanggal.split("-"), b = hs[hs.length - 1].tanggal.split("-");
      const rentang = `${+a[2]} ${NAMA_BULAN[a[1] - 1]} sampai ${+b[2]} ${NAMA_BULAN[b[1] - 1]}`;
      const nSesi = hs.reduce((n, h) => n + h.sesi.length, 0);
      return `<details class="minggu" ${i === 0 ? "open" : ""}><summary><strong>Minggu ${i + 1}</strong><small>${rentang} · ${nSesi} sesi</small></summary>
        ${hs.map((h) => barisHari(h, h.tanggal === hariIni)).join("")}</details>`;
    }).join("");
  }

  function barisHari(h, ini) {
    const [y, m, d] = h.tanggal.split("-");
    const isi = h.jenis === "belajar" ? (h.sesi.length ? h.sesi.map((s) => `<label class="sesi"><input type="checkbox" data-key="${esc(s.key)}" ${st.selesai[s.key] ? "checked" : ""}>
        <span>${esc(s.nama)}<small>${esc(NAMA[s.subtes])} · sesi ${s.n} dari ${s.dari}</small></span></label>`).join("") : `<p>Roadmap sudah terbagi habis di hari-hari sebelumnya. Pakai waktunya untuk latihan soal.</p>`)
      : h.jenis === "tryout" ? `<p><strong>Tryout dan evaluasi.</strong> Kerjakan satu tryout penuh, lalu catat skor per subtes di Peta Subtes.</p>`
      : h.jenis === "revisi" ? `<p><strong>Revisi.</strong> Ulangi topik yang masih "sedang" dan latihan soal dengan waktu terbatas.</p>`
      : `<p>Libur.</p>`;
    return `<div class="hari ${ini ? "ini" : ""}"><div class="tgl"><span>${+d}</span><small>${NAMA_HARI[h.dow]}${ini ? ", hari ini" : ""}</small></div><div>${isi}</div></div>`;
  }

  $("minggu").addEventListener("change", (e) => {
    const k = e.target.dataset && e.target.dataset.key; if (!k) return;
    if (e.target.checked) st.selesai[k] = true; else delete st.selesai[k];
    simpan(); progres();
  });
  $("f").addEventListener("submit", (e) => { e.preventDefault(); buat(); $("hasil").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); });
  $("susun-ulang").addEventListener("click", () => { buat(); });

  if (st.ujian && st.ujian > lokal()) buat();
})();

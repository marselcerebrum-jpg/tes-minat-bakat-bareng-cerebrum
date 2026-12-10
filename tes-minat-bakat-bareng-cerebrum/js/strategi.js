/* Halaman Strategi Pemilihan Jurusan. Logika ada di strategi-logic.js. */
(function () {
  const S = window.STRATEGI;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const KUNCI = "tmb_strategi", MAKS = { snbp: 2, snbt: 4 };
  const pct = (n) => String(Math.round(n * 100) / 100).replace(".", ",");
  const baca = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };

  const st = Object.assign({ jalur: "", pil: { snbp: [{}], snbt: [{ jenjang: "S1" }] }, skor: "" }, baca(KUNCI) || {});
  let zona = null, vonisSnbp = null;
  const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(st)); } catch (e) {} };

  /* Hasil tes minat (ditulis app.js setelah peserta melihat hasil) */
  const tes = baca("tmb_hasil");
  if (tes && tes.kode) {
    $("tes-info").classList.remove("hidden");
    $("tes-info").innerHTML = `Hasil tes minatmu: <strong>${esc(tes.kode)}</strong>${tes.atas && tes.atas.length ? `. Rumpun teratas: ${tes.atas.map(esc).join(", ")}.` : "."} Pakai ini untuk memilih jurusan yang kamu masukkan di bawah.`;
    if (!st.jalur && /^(SNBP|SNBT)$/.test(tes.jalur)) st.jalur = tes.jalur;
  }

  /* ---------- Jalur ---------- */
  function tampilJalur() {
    document.querySelectorAll("#jalur .chip").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === st.jalur));
    $("p-snbp").classList.toggle("hidden", st.jalur !== "SNBP");
    $("p-snbt").classList.toggle("hidden", st.jalur !== "SNBT");
    $("aksi-akhir").classList.toggle("hidden", !st.jalur);
  }
  $("jalur").addEventListener("click", (e) => {
    const b = e.target.closest(".chip"); if (!b) return;
    st.jalur = b.dataset.v; simpan(); tampilJalur();
  });

  /* ---------- SNBP: 9 indikator ---------- */
  $("f-snbp").addEventListener("submit", (e) => {
    e.preventDefault();
    const rapor = parseFloat($("s-rapor").value.replace(",", "."));
    if (!(rapor > 0 && rapor <= 100)) { galat("e-snbp", "Isi rata-rata rapor (0–100)."); return; }
    galat("e-snbp", "");
    const d = {
      rapor, tren: $("s-tren").value, ranking: parseInt($("s-rank").value, 10) || 0, akreditasi: $("s-akre").value,
      tka: $("s-tka").value === "" ? null : parseFloat($("s-tka").value), prestasi: $("s-prest").value === "1",
      alumni: $("s-alum").value === "1", lintas: $("s-lintas").value === "1", pesaing: $("s-pes").value === "1"
    };
    const r = S.nilaiSnbp(d);
    vonisSnbp = r;
    const kalimat = {
      kuat: "Faktor pendukungmu lebih banyak. Posisimu cukup kuat, tapi tetap perlu urutan pilihan yang tepat.",
      seimbang: "Faktor pendukung dan tantangan seimbang. Siapkan SNBT sebagai jalur cadangan yang serius.",
      lemah: "Faktor tantangan lebih dominan. SNBP sebaiknya bukan satu-satunya harapan, siapkan jalur lain dengan serius."
    }[r.hasil];
    const li = (k, c) => r[k].map((x) => `<li class="${c}"><strong>${esc(x.label)}</strong><small>${esc(x.teks)}</small></li>`).join("");
    $("o-snbp").innerHTML = `<div class="vonis ${r.hasil}">${r.pendukung.length} pendukung · ${r.tantangan.length} tantangan. ${kalimat}</div>
      <ul class="hasil">${li("pendukung", "p")}${li("tantangan", "t")}${li("netral", "n")}</ul>`;
  });

  /* ---------- SNBT: zona skor ---------- */
  $("f-snbt").addEventListener("submit", (e) => {
    e.preventDefault();
    st.skor = $("t-skor").value; simpan();
    const skor = st.skor.split(/[,;\s]+/).map((x) => parseFloat(x.replace(",", "."))).filter((x) => x > 0);
    if (!skor.length || skor.some((x) => x > 1000)) { galat("e-snbt", "Isi skor tryout berupa angka, pisahkan dengan koma."); $("o-zona").innerHTML = ""; zona = null; hitungUrut("snbt"); return; }
    galat("e-snbt", "");
    zona = S.zonaSnbt(skor);
    const nama = { tinggi: "Tinggi (650 ke atas)", menengah: "Menengah (600–650)", rendah: "Di bawah 600" }[zona.zona];
    const strategi = {
      tinggi: "Kamu berpeluang bersaing di jurusan ketat. Tetap jangan taruh semua pilihan di jurusan super ketat.",
      menengah: "Campur risikonya: pilihan 1 jurusan impian, pilihan 2 yang lebih longgar, pilihan 3/4 yang paling realistis.",
      rendah: "Hindari keketatan ekstrem. Pilih jurusan dengan daya tampung lebih besar dan keketatan di atas 15%. Ini menyesuaikan, bukan menurunkan ambisi."
    }[zona.zona];
    $("o-zona").innerHTML = `<div class="vonis ${zona.zona === "rendah" ? "lemah" : zona.zona === "tinggi" ? "kuat" : "seimbang"}">Rata-rata ${zona.rata} dari ${zona.n} tryout. Zona: ${nama}.</div>
      <p class="muted narrow">${strategi}</p>
      ${zona.n < 3 ? `<p class="info">Baru ${zona.n} tryout, perkiraan belum kuat. Tambah sampai minimal 3 kali.</p>` : ""}
      ${zona.n >= 3 && !zona.stabil ? `<p class="salah">Skormu belum stabil (selisih tertinggi dan terendah ${zona.rentang} poin). Jangan jadikan skor tertinggi patokan.</p>` : ""}`;
    hitungUrut("snbt");
  });

  /* ---------- Pilihan prodi ---------- */
  function barisHTML(j, i, v) {
    const id = `${j}-${i}`;
    return `<div class="pilihan" data-j="${j}" data-i="${i}">
      <h3>Pilihan ${i + 1}${i === 0 ? " (jurusan impian)" : ""}</h3>
      <div class="row">
        <div class="field"><label class="f" for="${id}-nama">Prodi dan PTN</label><input type="text" id="${id}-nama" data-f="nama" maxlength="80" value="${esc(v.nama || "")}" placeholder="mis. Ilmu Politik UI"></div>
        ${j === "snbt" ? `<div class="field"><label class="f" for="${id}-jen">Jenjang</label><select id="${id}-jen" data-f="jenjang">${["S1", "D4", "D3"].map((x) => `<option ${x === (v.jenjang || "S1") ? "selected" : ""}>${x}</option>`).join("")}</select></div>` : ""}
        <div class="field"><label class="f" for="${id}-k">Keketatan (% diterima)</label><input type="number" id="${id}-k" data-f="k" min="0" max="100" step="0.01" inputmode="decimal" value="${v.k ?? ""}"></div>
        <div class="field"><label class="f" for="${id}-ini">Daya tampung tahun ini</label><input type="number" id="${id}-ini" data-f="ini" min="0" inputmode="numeric" value="${v.ini ?? ""}"></div>
        <div class="field"><label class="f" for="${id}-lalu">Daya tampung tahun lalu</label><input type="number" id="${id}-lalu" data-f="lalu" min="0" inputmode="numeric" value="${v.lalu ?? ""}"></div>
      </div>
      ${j === "snbp" ? `<label class="cek"><input type="checkbox" data-f="prov" ${v.prov ? "checked" : ""}> PTN ini berada di provinsi yang sama dengan sekolahku</label>` : ""}
      ${i > 0 ? `<button class="btn ghost" type="button" data-hapus="1" style="margin-top:12px">Hapus pilihan ini</button>` : ""}
    </div>`;
  }
  function gambar(j) {
    $("pil-" + j).innerHTML = st.pil[j].map((v, i) => barisHTML(j, i, v)).join("");
    $("tambah-" + j).classList.toggle("hidden", st.pil[j].length >= MAKS[j]);
    $("tambah-" + j).textContent = j === "snbp" ? "+ Tambah pilihan 2" : "+ Tambah pilihan";
    hitungUrut(j);
  }
  ["snbp", "snbt"].forEach((j) => {
    $("tambah-" + j).addEventListener("click", () => { st.pil[j].push(j === "snbt" ? { jenjang: "S1" } : {}); simpan(); gambar(j); });
    $("pil-" + j).addEventListener("input", (e) => {
      const kotak = e.target.closest(".pilihan"), f = e.target.dataset.f; if (!kotak || !f) return;
      const v = st.pil[j][+kotak.dataset.i];
      v[f] = e.target.type === "checkbox" ? e.target.checked : e.target.value;
      simpan(); hitungUrut(j);
    });
    $("pil-" + j).addEventListener("click", (e) => {
      const kotak = e.target.closest(".pilihan");
      if (!kotak || !e.target.dataset.hapus) return;
      st.pil[j].splice(+kotak.dataset.i, 1); simpan(); gambar(j);
    });
  });

  const rapi = (j) => st.pil[j].map((v) => ({
    nama: (v.nama || "").trim(), jenjang: v.jenjang || "S1", provinsiSama: !!v.prov,
    k: v.k === "" || v.k == null ? NaN : parseFloat(String(v.k).replace(",", ".")),
    ini: parseInt(v.ini, 10), lalu: parseInt(v.lalu, 10)
  }));

  let ringkas = { snbp: [], snbt: [] };
  function hitungUrut(j) {
    const p = rapi(j), baris = [];
    const lengkap = p.filter((x) => x.k >= 0);
    if (j === "snbp") {
      const c = S.cekSnbp(p);
      if (!c.ok) baris.push(`<li class="t salah">${esc(c.pesan)}</li>`);
    } else {
      const c = S.cekKomposisi(p.map((x) => x.jenjang));
      if (!c.ok) baris.push(`<li class="t salah">${esc(c.pesan)}</li>`);
    }
    S.cekUrutan(p).forEach((c) => baris.push(`<li class="${c.jenis === "salah" ? "t salah" : "n info"}">${esc(c.pesan)}</li>`));
    if (j === "snbt" && zona) S.saranZona(zona.zona, p).forEach((m) => baris.push(`<li class="n">${esc(m)}</li>`));
    p.forEach((x, i) => {
      const t = S.tren(x.ini, x.lalu);
      if (x.k >= 0 || t) baris.push(`<li class="n"><strong>Pilihan ${i + 1}${x.nama ? ": " + esc(x.nama) : ""}</strong><small>${x.k >= 0 ? `Keketatan ${pct(x.k)}% (${S.pita(x.k)}). ` : ""}${t ? esc(t.pesan) : ""}</small></li>`);
    });
    $("o-urut-" + j).innerHTML = lengkap.length || baris.length ? `<ul class="hasil">${baris.join("")}</ul>` : "";
    ringkas[j] = p;
  }

  function galat(id, msg) { const el = $(id); el.textContent = msg; el.classList.toggle("hidden", !msg); }

  /* ---------- Salin ringkasan ---------- */
  $("salin").addEventListener("click", async () => {
    const j = st.jalur.toLowerCase();
    const t = ["Strategi jurusan " + st.jalur + " (Cerebrum)"];
    if (j === "snbp" && vonisSnbp) t.push(`Posisi: ${vonisSnbp.pendukung.length} pendukung, ${vonisSnbp.tantangan.length} tantangan (${vonisSnbp.hasil}).`);
    if (j === "snbt" && zona) t.push(`Skor tryout rata-rata ${zona.rata} (${zona.zona}).`);
    ringkas[j].forEach((x, i) => t.push(`Pilihan ${i + 1}: ${x.nama || "-"}${j === "snbt" ? " (" + x.jenjang + ")" : ""}${x.k >= 0 ? ", keketatan " + pct(x.k) + "%" : ""}`));
    const teks = t.join("\n");
    try { await navigator.clipboard.writeText(teks); $("salin").textContent = "Tersalin ✓"; }
    catch (e) { window.prompt("Salin teks ini:", teks); }
    setTimeout(() => { $("salin").textContent = "Salin ringkasan"; }, 2000);
  });

  /* ---------- Simpan ke Sheet (butuh ID peserta dari tes minat) ---------- */
  $("simpan").addEventListener("click", async () => {
    const j = st.jalur.toLowerCase(), info = $("simpan-info");
    const kabar = (t) => { info.textContent = t; info.classList.remove("hidden"); };
    const api = ((window.CONFIG || {}).APPS_SCRIPT_URL || "").trim();
    if (!api) return kabar("Mode demo: belum tersambung ke penyimpanan.");
    if (!tes || !tes.id) return kabar("Strategi hanya bisa disimpan setelah kamu mengikuti tes minat di perangkat ini. Salin ringkasan sebagai gantinya.");
    const pilihan = ringkas[j].filter((x) => x.nama || x.k >= 0).map((x) =>
      [x.nama || "(tanpa nama)", j === "snbt" ? x.jenjang : "", x.k >= 0 ? "keketatan " + pct(x.k) + "%" : "", x.ini > 0 ? "DT " + x.ini + (x.lalu > 0 ? "/" + x.lalu : "") : ""].filter(Boolean).join(" | "));
    if (!pilihan.length) return kabar("Isi minimal 1 pilihan dulu.");
    const posisi = j === "snbp" ? (vonisSnbp ? `${vonisSnbp.hasil}: ${vonisSnbp.pendukung.length} pendukung, ${vonisSnbp.tantangan.length} tantangan` : "")
      : (zona ? `tryout rata-rata ${zona.rata} (${zona.zona})` : "");
    const b = $("simpan"); b.disabled = true; b.textContent = "Menyimpan…";
    try {
      const res = await fetch(api, { method: "POST", body: JSON.stringify({ action: "strategi", id: tes.id, jalur: st.jalur, posisi, pilihan }) });
      const r = await res.json();
      kabar(r.ok ? "Strategimu sudah tersimpan. Kamu bisa memperbaruinya kapan saja." : "Belum tersimpan: " + (r.pesan || "coba lagi."));
    } catch (e) { kabar("Belum tersimpan karena koneksi bermasalah. Coba lagi."); }
    b.disabled = false; b.textContent = "Simpan strategi ke Cerebrum";
  });

  /* ---------- Mulai ---------- */
  $("t-skor").value = st.skor || "";
  $("yr").textContent = new Date().getFullYear();
  gambar("snbp"); gambar("snbt"); tampilJalur();
})();

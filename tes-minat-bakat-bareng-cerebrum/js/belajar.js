/* Halaman Peta Subtes & Roadmap Belajar. Logika di belajar-logic.js, data di belajar-data.js. */
(function () {
  const B = window.BELAJAR, { SUBTES, TOPIK } = window.BELAJAR_DATA;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const KUNCI = "tmb_belajar";
  let st = { target: "", skor: {}, status: {} };
  try { st = Object.assign(st, JSON.parse(localStorage.getItem(KUNCI)) || {}); } catch (e) {}
  const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(st)); } catch (e) {} };
  let prio = null, rute = [];
  const NAMA_SUBTES = Object.fromEntries(SUBTES.map((s) => [s.id, s.nama]));
  const LABEL = { fokus: "Fokus utama", perkuat: "Perkuat", jaga: "Jaga" };
  const STATUS = [["belum", "Belum"], ["sedang", "Sedang"], ["kuat", "Sudah kuat"]];

  $("skor").innerHTML = SUBTES.map((s) => `<div class="field"><label class="f" for="sk-${s.id}">${esc(s.nama)}</label>
    <input type="number" id="sk-${s.id}" data-id="${s.id}" min="0" max="1000" inputmode="numeric" value="${st.skor[s.id] ?? ""}"></div>`).join("");
  $("target").value = st.target;
  $("yr").textContent = new Date().getFullYear();

  function ambil() {
    const skor = {};
    SUBTES.forEach((s) => { const v = $("sk-" + s.id).value; skor[s.id] = v === "" ? NaN : parseFloat(v); });
    return { skor, target: $("target").value === "" ? NaN : parseFloat($("target").value) };
  }

  $("f").addEventListener("submit", (e) => {
    e.preventDefault();
    const { skor, target } = ambil();
    const salah = B.cekMasukan(SUBTES, skor, target);
    $("err").textContent = salah; $("err").classList.toggle("hidden", !salah);
    if (salah) return;
    st.target = target; st.skor = skor; simpan();
    render(); $("hasil").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });

  function render() {
    prio = B.prioritas(SUBTES, st.skor, st.target);
    $("hasil").classList.remove("hidden");
    $("vonis").textContent = prio.potensi > 0
      ? `Rata-rata sekarang ${prio.rata}, target ${st.target}. Menutup selisih di subtes yang tertinggal berarti naik sekitar ${prio.potensi} poin.`
      : `Rata-rata sekarang ${prio.rata}, sudah di atas target ${st.target}. Pertahankan dengan latihan rutin, atau naikkan targetmu.`;
    $("peta").innerHTML = prio.daftar.map((s) => `<li class="sub">
      <div><b>${esc(s.nama)}</b><br><small>Skor ${s.skor}${s.gap > 0 ? ` · kurang ${s.gap} dari target` : " · sudah mencapai target"}</small></div>
      <span class="tag ${s.tingkat}">${LABEL[s.tingkat]}</span>
      <div class="bar" aria-hidden="true"><i style="width:${Math.max(2, Math.min(100, s.skor / st.target * 100))}%"></i></div></li>`).join("");
    renderRute();
  }

  function renderRute() {
    rute = B.roadmap(TOPIK, prio, st.status);
    if (!rute.length) { $("roadmap").innerHTML = `<p class="muted">Semua subtes sudah di atas target, jadi belum ada topik prioritas.</p>`; return; }
    const judul = { 1: "Tahap 1: kerjakan dulu", 2: "Tahap 2: berikutnya", 3: "Tahap 3: boleh terakhir" };
    $("roadmap").innerHTML = [1, 2, 3].map((t) => {
      const isi = rute.filter((x) => x.tahap === t);
      return isi.length ? `<div class="tahap"><h3>${judul[t]}</h3>${isi.map((x) => `<div class="topik ${x.status === "kuat" ? "kuat" : ""}" data-id="${x.id}">
        <strong>${esc(x.nama)}</strong><small>${esc(x.isi)}</small>
        <span class="meta">${esc(NAMA_SUBTES[x.subtes])} · dampak ${"●".repeat(x.dampak)}${"○".repeat(3 - x.dampak)}</span>
        <div class="status" role="group" aria-label="Penguasaan ${esc(x.nama)}">${STATUS.map(([v, l]) => `<button class="chip" type="button" data-s="${v}" aria-pressed="${x.status === v}">${l}</button>`).join("")}</div>
      </div>`).join("")}</div>` : "";
    }).join("");
  }

  $("roadmap").addEventListener("click", (e) => {
    const b = e.target.closest("[data-s]"), kotak = e.target.closest(".topik");
    if (!b || !kotak) return;
    st.status[kotak.dataset.id] = b.dataset.s; simpan(); renderRute();
  });

  $("salin").addEventListener("click", async () => {
    const t = [`Roadmap belajar SNBT (Cerebrum). Rata-rata ${prio.rata}, target ${st.target}.`, "Prioritas subtes: " + prio.daftar.filter((s) => s.gap > 0).map((s) => `${s.nama} (-${s.gap})`).join(", ")];
    [1, 2, 3].forEach((n) => { const l = rute.filter((x) => x.tahap === n); if (l.length) t.push(`Tahap ${n}: ` + l.map((x) => x.nama + " [" + NAMA_SUBTES[x.subtes] + "]").join("; ")); });
    const teks = t.join("\n");
    try { await navigator.clipboard.writeText(teks); $("salin").textContent = "Tersalin ✓"; } catch (e) { window.prompt("Salin teks ini:", teks); }
    setTimeout(() => { $("salin").textContent = "Salin roadmap"; }, 2000);
  });

  if (st.target && SUBTES.every((s) => st.skor[s.id] >= 0)) render();
})();

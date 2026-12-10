/* Halaman guru BK. PIN hanya ada di memori halaman dan dikirim lewat POST, tidak ke URL atau localStorage. */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const api = ((window.CONFIG || {}).APPS_SCRIPT_URL || "").trim();
  $("yr").textContent = new Date().getFullYear();
  const tampil = (masuk) => { $("v-masuk").classList.toggle("hidden", !masuk); $("v-data").classList.toggle("hidden", masuk); };
  const galat = (t) => { $("err").textContent = t; $("err").classList.remove("hidden"); };

  $("f").addEventListener("submit", async (e) => {
    e.preventDefault();
    $("err").classList.add("hidden");
    const npsn = $("npsn").value.trim(), pin = $("pin").value.trim();
    if (!/^\d{8}$/.test(npsn)) return galat("NPSN terdiri dari 8 angka.");
    if (!pin) return galat("Isi PIN guru BK.");
    if (!api) return galat("Halaman ini belum tersambung ke penyimpanan data.");
    const b = $("masuk"); b.disabled = true; b.textContent = "Memeriksa…";
    try {
      const res = await (await fetch(api, { method: "POST", body: JSON.stringify({ action: "bk", npsn, pin }) })).json();
      if (!res.ok) return galat(res.pesan || "Gagal membuka data.");
      $("pin").value = "";
      gambar(res);
    } catch (err) { galat("Koneksi gagal. Periksa internet lalu coba lagi."); }
    finally { b.disabled = false; b.textContent = "Buka data siswa"; }
  });

  function gambar(res) {
    const r = BK.ringkas(res);
    $("d-sekolah").textContent = res.sekolah;
    $("d-hitung").innerHTML = [[r.izin, "siswa memberi izin"], [r.sudahTes, "sudah tes minat"], [r.sudahStrategi, "sudah menyusun strategi"]]
      .map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join("");
    $("d-izin").textContent = r.tanpaIzin ? `${r.tanpaIzin} siswa lain dari sekolah ini mendaftar tetapi tidak memberi izin, jadi tidak tampil.` : (r.total ? "Semua siswa yang mendaftar dari sekolah ini memberi izin." : "");
    if (!r.izin) {
      $("d-perhatian").innerHTML = `<p class="muted">Belum ada siswa yang memberi izin. Ajak siswa mendaftar di tes minat dan mencentang izin untuk guru BK.</p>`;
      ["d-sebaran", "d-rumpun", "d-daftar"].forEach((i) => { $(i).innerHTML = ""; });
      return tampil(false);
    }
    $("d-perhatian").innerHTML = r.perhatian.length
      ? `<ul class="plain">${r.perhatian.map((x) => `<li><b>${esc(x.nama)}</b>: ${x.alasan.map(esc).join("; ")}</li>`).join("")}</ul>`
      : `<p class="muted">Tidak ada yang tertandai. Semua siswa yang memberi izin sudah punya strategi yang cukup.</p>`;
    const maks = Math.max(1, ...r.sebaran.map((x) => x.jumlah));
    $("d-sebaran").innerHTML = r.sebaran.map((x) => `<div class="batang"><span>${x.tipe}, ${esc(x.nama)}</span><span class="t"><i style="width:${(x.jumlah / maks) * 100}%"></i></span><b>${x.jumlah}</b></div>`).join("");
    $("d-rumpun").innerHTML = r.rumpun.length ? `<p class="muted" style="margin-top:12px">Rumpun teratas: ${r.rumpun.map((x) => `${esc(x.nama)} (${x.jumlah})`).join(", ")}.</p>` : "";
    $("d-daftar").innerHTML = `<table><thead><tr><th>Nama</th><th>Kode</th><th>Rumpun teratas</th><th>Strategi</th></tr></thead><tbody>${res.siswa.map((s) =>
      `<tr><td>${esc(s.nama)}</td><td>${esc(s.kode || "-")}</td><td>${esc((s.atas || "-").split("|").map((x) => x.trim()).join(", "))}</td><td>${s.stratJalur ? `<b>${esc(s.stratJalur)}</b><div class="kecil">${esc(s.pilihan)}</div>` : "Belum"}</td></tr>`).join("")}</tbody></table>`;
    tampil(false);
  }

  $("keluar").addEventListener("click", () => { ["d-hitung", "d-perhatian", "d-sebaran", "d-rumpun", "d-daftar", "d-izin", "d-sekolah"].forEach((i) => { $(i).innerHTML = ""; }); $("npsn").value = ""; tampil(true); $("npsn").focus(); });
})();

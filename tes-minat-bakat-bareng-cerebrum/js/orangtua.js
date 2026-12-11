(function () {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const baca = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const d = new Date(), hariIni = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  $("yr").textContent = d.getFullYear();
  const nilai = baca("tmb_mapel") || {};
  const mapel = MAPEL.cocok(nilai, MAPEL_DATA.untuk(localStorage.getItem("tmb_mapel_kur") || "merdeka")).dinilai.slice(0, 3).map((k) => ({ nama: k.nama, skor: k.skor }));
  const r = ORTU.ringkas({ mapel, hasil: baca("tmb_hasil"), strategi: baca("tmb_strategi"), belajar: baca("tmb_belajar"), planner: baca("tmb_planner"),
    tipe: window.RIASEC.types, subtes: window.BELAJAR_DATA.SUBTES, hariIni });
  $("isi").innerHTML = r.bagian.map((b) => `<h2>${esc(b.judul)}</h2><ul>${b.baris.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`).join("");
  const kabar = (t) => { $("info").textContent = t; };
  $("cetak").addEventListener("click", () => window.print());
  $("salin").addEventListener("click", async () => {
    const teks = "Ringkasan persiapan kuliah\n\n" + ORTU.teks(r);
    try { await navigator.clipboard.writeText(teks); kabar("Tersalin. Tempel ke WhatsApp atau pesan lain."); }
    catch (e) { kabar("Tidak bisa menyalin otomatis. Tekan Cetak, atau blok teks di atas lalu salin manual."); }
  });
})();

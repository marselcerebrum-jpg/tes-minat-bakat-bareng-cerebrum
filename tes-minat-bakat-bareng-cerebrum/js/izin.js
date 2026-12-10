/* Pencabutan izin guru BK. ID peserta dibaca dari penyimpanan perangkat; hanya arah "cabut" yang tersedia. */
(function () {
  const $ = (id) => document.getElementById(id);
  const api = ((window.CONFIG || {}).APPS_SCRIPT_URL || "").trim();
  $("yr").textContent = new Date().getFullYear();
  const baca = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const POLA = /^TMB-\d{6}-[A-Z0-9]{6}$/;
  const id = [(baca("tmb_hasil") || {}).id, (baca("tmb-progres-v1") || {}).pesertaId].find((x) => POLA.test(String(x || "")));
  $(id ? "v-ada" : "v-tidak").classList.remove("hidden");
  if (!id) return;

  $("cabut").addEventListener("click", async () => {
    const b = $("cabut"), e = $("err"); e.classList.add("hidden");
    if (!api) { e.textContent = "Halaman ini belum tersambung ke penyimpanan data."; e.classList.remove("hidden"); return; }
    b.disabled = true; b.textContent = "Memproses…";
    try {
      const res = await (await fetch(api, { method: "POST", body: JSON.stringify({ action: "izin", id, izin: false }) })).json();
      if (!res.ok) throw new Error(res.pesan || "Gagal.");
      $("v-ada").classList.add("hidden"); $("v-selesai").classList.remove("hidden");
    } catch (err) {
      e.textContent = "Belum berhasil: " + (err.message === "Failed to fetch" ? "koneksi gagal" : err.message.replace(/[.]$/, "")) + ". Coba lagi.";
      e.classList.remove("hidden"); b.disabled = false; b.textContent = "Cabut izin guru BK";
    }
  });
})();

(function () {
  const D = window.MAPEL_DATA, M = window.MAPEL;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const KUNCI = "tmb_mapel", TOP = 12;
  const baca = () => { try { return JSON.parse(localStorage.getItem(KUNCI)) || {}; } catch (e) { return {}; } };
  const simpan = (n) => { try { localStorage.setItem(KUNCI, JSON.stringify(n)); } catch (e) {} };
  const nama = Object.fromEntries(D.MAPEL.map((m) => [m.id, m.nama]));
  const GRUP = { "g-sains": ["mat", "mat-tl", "fisika", "kimia", "biologi"], "g-bahasa": ["bind-tl", "bing", "bing-tl", "basing"],
    "g-sosial": ["ekonomi", "sosiologi", "geografi", "antropologi", "sejarah", "pancasila", "seni", "pjok"] };
  $("yr").textContent = new Date().getFullYear();
  $("h-sumber").textContent = D.SUMBER; $("h-sumber").href = D.LINK;

  const awal = baca();
  Object.keys(GRUP).forEach((g) => { $(g).innerHTML = GRUP[g].map((id) =>
    `<div class="field"><label class="f" for="m-${id}">${esc(nama[id])}</label><input type="text" id="m-${id}" data-id="${id}" inputmode="decimal" maxlength="6" autocomplete="off" value="${awal[id] != null ? esc(String(awal[id]).replace(".", ",")) : ""}"></div>`).join(""); });
  const inputs = () => [...document.querySelectorAll("input[data-id]")];

  const baris = (k) => `<tr><td>${esc(k.nama)}</td><td class="n">${String(k.skor).replace(".", ",")}</td><td class="t-${k.tingkat === "kuat" ? "kuat" : k.tingkat === "perlu" ? "perlu" : ""}">${{ kuat: "Kuat", kompetitif: "Kompetitif", perlu: "Perlu dikuatkan" }[k.tingkat]}</td><td class="m">${esc(k.teks)}</td></tr>`;
  const tabel = (l) => `<table><thead><tr><th>Kelompok jurusan</th><th>Nilaimu</th><th>Posisi</th><th>Mapel pendukung</th></tr></thead><tbody>${l.map(baris).join("")}</tbody></table>`;

  $("f").addEventListener("submit", (e) => {
    e.preventDefault();
    const mentah = {}; inputs().forEach((i) => { mentah[i.dataset.id] = i.value; });
    const v = M.validasi(mentah);
    inputs().forEach((i) => i.classList.toggle("salah", v.galat.includes(i.dataset.id)));
    if (v.galat.length) { $("err").textContent = `Nilai harus angka 0 sampai 100: ${v.galat.map((x) => nama[x]).join(", ")}.`; $("err").classList.remove("hidden"); $("m-" + v.galat[0]).focus(); return; }
    if (!Object.keys(v.nilai).length) { $("err").textContent = "Isi minimal satu nilai mata pelajaran."; $("err").classList.remove("hidden"); return; }
    $("err").classList.add("hidden"); simpan(v.nilai);
    const r = M.cocok(v.nilai, D.KELOMPOK);
    $("h-atas").innerHTML = tabel(r.dinilai.slice(0, TOP));
    const sisa = r.dinilai.slice(TOP);
    $("h-sisa-wrap").classList.toggle("hidden", !sisa.length);
    $("h-sisa-judul").textContent = `Tampilkan ${sisa.length} kelompok lainnya`; $("h-sisa").innerHTML = sisa.length ? tabel(sisa) : "";
    $("h-belum-wrap").classList.toggle("hidden", !r.belum.length);
    $("h-belum-judul").textContent = `${r.belum.length} kelompok belum bisa dinilai (mapel pendukungnya belum kamu isi)`;
    $("h-belum").innerHTML = r.belum.map((k) => `<li>${esc(k.nama)}: ${esc(k.teks)}</li>`).join("");
    $("h-khusus").textContent = r.khusus.length ? "Kelompok Pendidikan tidak menyebut mapel tertentu: mapel pendukungnya mengikuti program studi kependidikan yang kamu pilih, jadi tidak diurutkan di sini." : "";
    $("hasil").classList.remove("hidden");
    $("hasil").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });

  $("hapus").addEventListener("click", () => { inputs().forEach((i) => { i.value = ""; i.classList.remove("salah"); }); simpan({}); $("hasil").classList.add("hidden"); $("err").classList.add("hidden"); inputs()[0].focus(); });
})();

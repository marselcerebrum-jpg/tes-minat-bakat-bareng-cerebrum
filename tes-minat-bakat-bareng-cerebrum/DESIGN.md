# DESIGN.md

Arah desain ekosistem SNBP/SNBT Cerebrum (Tes Minat Bakat, Strategi Jurusan, Peta Subtes, Jadwal Belajar, Timer). Semua nilai di bawah sudah ada di `css/style.css`; berkas ini hanya mencatat alasannya agar halaman baru tidak melenceng.

## Pembaca dan suasana

Pejuang SNBP/SNBT kelas 12, sering membuka dari HP, cemas soal pilihan jurusan. Suasananya hangat dan tenang, seperti kakak tutor yang jujur: spesifik, tidak menggurui, tidak menjanjikan hasil. Alat belajar, bukan brosur.

## Dial

| Dial | Nilai | Artinya di sini |
|---|---|---|
| ENERGY | 2 | Tenang. Warna kuat hanya untuk satu aksi utama dan angka yang penting (misalnya sisa waktu). |
| RHYTHM | 2 | Satu kolom, jarak seragam. Variasi datang dari isi (tabel, tahap, kalender), bukan dari dekorasi. |
| MOTION | 1 | Hampir tanpa gerak. Gerak hanya untuk umpan balik, dan selalu menghormati `prefers-reduced-motion`. |

## Warna

Maroon logo Cerebrum sebagai satu-satunya warna merek, di atas krem hangat. Nilai ada sebagai variabel CSS, jangan menulis ulang hex di halaman.

| Peran | Terang | Gelap | Alasan |
|---|---|---|---|
| `--bg` | #F7F4F4 | #181112 | Krem hangat, bukan putih steril; gelap ikut tema perangkat, bukan pilihan gaya. |
| `--brand` | #8A1C1C | #E06A61 | Warna logo. Di mode gelap diterangkan agar kontras teks tetap lolos. |
| `--brand-soft` | #F6E6E5 | #3B2122 | Latar catatan dan hover. |
| `--ok` | #2F7D5B | #6CC79F | Hanya untuk status "aman/kuat". |
| `--warn` | #B4442A | #F08A6E | Hanya untuk peringatan dan "terlalu lama". |

Aturan: status selalu memuat teks, tidak hanya warna. Jangan menambah warna aksen baru, gradien, glow, atau latar kisi.

## Tipografi

- **Montserrat 700/800** untuk judul dan angka fokus. Tegas dan dekat dengan nuansa logo.
- **Plus Jakarta Sans 400 sampai 700** untuk teks. Mudah dibaca di layar kecil dan akrab bagi pembaca Indonesia.
- Angka yang berubah (timer, skor) memakai `font-variant-numeric: tabular-nums` agar tidak bergoyang. Bukan monospace.
- Dimuat lewat Google Fonts di tiap halaman. Berkas lokal di `assets/fonts` hanya untuk gambar Story.

## Bentuk dan komponen

- Tombol dan input: radius 12px. Panel: 18px. Chip: kapsul, karena memang pilihan yang bisa dipilih. Tidak semua elemen dibuat bulat.
- Tombol utama berisi aksi spesifik ("Lihat posisiku", "Susun jadwal belajar"), bukan "Mulai" atau "Pelajari".
- Tidak ada garis warna di sisi kiri kartu, lencana di atas judul, ikon bergaya AI, atau tanda panah dekoratif.
- Status memakai label kapsul berisi teks ("Fokus utama", "Perkuat", "Jaga") karena itu informasi fungsional.
- Satu titik fokus per layar. Saat timer berjalan, hanya sisa waktu yang besar dan berwarna.

## Bahasa

Bahasa Indonesia santai-sopan, kalimat pendek, "kamu". Tanpa em dash. Tidak ada statistik, testimoni, atau klaim yang tidak bisa diperiksa. Ambang buatan sendiri (rapor 87/90, ranking 30, keketatan, 1,5x target) selalu ditandai sebagai panduan, bukan aturan resmi.

## Ketahanan (wajib di setiap halaman)

- Kondisi kosong, galat, dan tidak muat punya tampilan dan kalimat sendiri.
- Fokus keyboard terlihat; label, select, dan checkbox berkursor pointer; hasil yang muncul setelah isian diumumkan lewat `aria-live`.
- Tidak ada overflow horizontal di 375px; tabel digulir di dalam wadah `.scroll-x`.
- Uji di mode terang dan gelap sebelum dianggap selesai.

## Yang sengaja tidak ada

Hero dengan dua tombol, bilah "dipercaya oleh", paket harga, FAQ generik, animasi masuk di setiap elemen. Produknya alat yang dipakai, bukan halaman penjualan.

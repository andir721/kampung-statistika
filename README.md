# Kampung Statistika Nusantara

**Media pembelajaran Statistika berbasis VR, AR, dan AI generatif yang memadukan kearifan lokal Nusantara.**

Media ini mengubah konsep Statistika yang abstrak menjadi kegiatan yang dapat dilihat dan dicoba langsung di suasana kampung:

- **rata-rata** ditemukan sebagai titik seimbang pada **neraca** (timbangan) di pasar,
- **peluang** diuji dengan menjatuhkan biji **congklak**,
- **pengambilan sampel** dicoba lewat kocokan **arisan**,
- **regresi** dipelajari di petak-petak **sawah subak**.

Selama belajar, pengguna ditemani **Nara**, pemandu berbasis AI berwujud layang-layang. Nara memberi petunjuk, membuat kasus dari daerah pengguna, menyusun latihan soal, dan menilai refleksi.

🔗 **Coba langsung:** https://andir721.github.io/kampung-statistika/  
📁 **Repositori:** https://github.com/andir721/kampung-statistika

![Alun-alun Data](gambar/alun-alun.jpg)

> Dikembangkan untuk Tugas Mini Project (Pengembangan Prototipe) mata kuliah **Statistika**, 2026.
> Pengembang: **Andi Indra Jaya, S.Stat., M.Stat.** · Institut Teknologi Bacharuddin Jusuf Habibie

---

## Daftar isi

1. [Stasiun belajar](#stasiun-belajar)
2. [Cara memakai](#cara-memakai)
3. [Nara, pemandu AI](#nara-pemandu-ai)
4. [Kearifan lokal dalam desain](#kearifan-lokal-dalam-desain)
5. [Menjalankan dan memublikasikan](#menjalankan-dan-memublikasikan)
6. [Teknologi](#teknologi)
7. [Ketepatan materi](#ketepatan-materi)
8. [Keterbatasan](#keterbatasan)
9. [Referensi](#referensi)
10. [Pengembang](#pengembang)

---

## Stasiun belajar

Setiap stasiun mengikuti alur **Prediksi → Amati → Jelaskan** yang dibagi menjadi empat misi. Misi tercentang otomatis saat syaratnya terpenuhi di simulasi. Jika keempat misi selesai, pengguna mendapat satu **lencana** yang tercatat di *Catatan Belajar*.

| Stasiun | Materi | Kegiatan utama |
|---|---|---|
| ⚖️ **Neraca Pasar** | Rata-rata, median, modus, jangkauan, varians, simpangan baku | Keranjang harga cabai diletakkan pada batang neraca. Pengguna menggeser titik gantung sampai batang datar. Titik seimbang itulah rata-rata, karena jumlah selisih Σ(xᵢ − x̄) = 0. Tombol *Sisipkan Pencilan* menaikkan satu harga secara ekstrem: rata-rata ikut bergeser, sedangkan median tetap. |
| 🌰 **Balai Congklak** | Peluang, distribusi binomial, pendekatan normal | Papan Galton berdiri di atas papan congklak. Pengguna menebak lubang yang paling penuh, menjatuhkan biji, lalu membandingkan hasilnya dengan teori *np* dan √(*np*(1−*p*)). Kurva normal dan nilai harapan binomial dapat ditampilkan. |
| 🏠 **Rumah Arisan** | Sampel acak, sebaran rata-rata sampel, Teorema Limit Pusat, bias | Pengguna mengocok gelas arisan dan mengambil *n* gulungan (dengan pengembalian). Rata-rata sampel tampil sebagai koin di papan kedua yang skalanya sama dengan papan populasi. Makin besar *n*, sebaran makin sempit mendekati σ/√*n*. Mode *Arisan Tidak Adil* memperlihatkan bias. |
| 🌾 **Sawah Subak** | Korelasi, regresi linear, metode kuadrat terkecil, *R*² | Pengguna mengatur garis bambu di sawah miring. Setiap kuadrat residu tampil sebagai **petak air**, dan tujuannya membuat total luas petak (SSE) sekecil mungkin. *Garis Terbaik* (OLS) dan titik pusat (x̄, ȳ) baru dapat ditampilkan setelah pengguna mencoba sendiri. |

| Neraca Pasar | Balai Congklak |
|---|---|
| ![Neraca Pasar](gambar/neraca-pasar.jpg) | ![Balai Congklak](gambar/balai-congklak.jpg) |
| **Rumah Arisan** | **Sawah Subak** |
| ![Rumah Arisan](gambar/rumah-arisan.jpg) | ![Sawah Subak](gambar/sawah-subak.jpg) |

---

## Cara memakai

| Mode | Perangkat | Melihat dan bergerak | Memilih |
|---|---|---|---|
| **Layar** | Laptop, ponsel, tablet | Seret layar untuk menoleh. Tekan **WASD**/panah untuk berjalan, angka **1–5** untuk pindah stasiun | Klik atau ketuk tombol kayu dan objek |
| **Giroskop** | Ponsel | Gerakkan ponsel ke arah yang ingin dilihat | Ketuk |
| **Cardboard** | Ponsel + kacamata VR karton | Layar terbagi dua (stereo) dan mengikuti gerak kepala | Tatap tombol selama 1,5 detik, atau ketuk layar |
| **VR** | Headset VR, misalnya Meta Quest | Gerak kepala dilacak. Berpindah lewat tikar, berputar 30° dengan stik | Arahkan sinar kontroler, lalu tekan pelatuk. Tanpa kontroler, gunakan tatapan |
| **AR** | Ponsel Android yang mendukung ARCore | Diorama stasiun diletakkan di atas meja atau lantai | Ketuk tombol pada diorama |
| **AR kamera** | Ponsel lain (cadangan) | Kamera belakang dan giroskop | Ketuk |

Pintasan papan ketik: **H** untuk petunjuk Nara, **P** untuk menampilkan atau menyembunyikan panel, **Esc** untuk menutup jendela.

### Panduan memulai setiap mode

Semua mode dibuka dari tautan yang sama: **https://andir721.github.io/kampung-statistika/**. Setelah halaman terbuka, layar sambutan menampilkan pilihan **Mulai menjelajah**, **Headset VR**, **Cardboard**, dan **Coba AR**. Tombol yang sama juga ada di kanan atas layar. Aktifkan suara perangkat agar bunyi gamelan dan narasi Nara terdengar.

<details open>
<summary><b>💻 Layar (laptop, ponsel, tablet)</b></summary>

1. Buka tautan dengan Chrome, Edge, Firefox, atau Safari.
2. Klik **Mulai menjelajah**.
3. Seret layar untuk melihat sekeliling. Di laptop, tekan **WASD** atau tombol panah untuk berjalan.
4. Pindah stasiun dengan tombol di bagian bawah layar, angka **1–5**, atau dengan mengklik tikar di tanah.
5. Klik tombol kayu di meja kontrol untuk menjalankan simulasi. Panel **Misi** (kiri) dan **Nara** (kanan) dapat disembunyikan dengan tombol **Panel** atau tombol **P**.

</details>

<details open>
<summary><b>🥽 VR dengan headset (mis. Meta Quest)</b></summary>

1. Pakai headset, lalu buka aplikasi **Browser** (Meta Quest Browser).
2. Ketik alamat tautan di atas, lalu tunggu sampai alun-alun tampil.
3. Tekan tombol merah **VR** di kanan atas (atau **Headset VR** di layar sambutan). Jika browser meminta izin, pilih **Izinkan**.
4. **Memilih:** arahkan sinar kontroler ke tombol kayu, lalu tekan **pelatuk**. Tahan pelatuk pada tombol *Naik/Turun/Putar* agar perubahan berlangsung terus.
5. **Berpindah:** arahkan sinar ke **tikar** di tanah atau ke tombol stasiun, lalu tekan pelatuk.
6. **Berputar:** dorong **stik** kontroler ke kiri atau kanan (berputar 30° setiap dorongan).
7. **Pelacakan tangan:** arahkan sinar dari tangan, lalu **jepit** (ibu jari dan telunjuk) untuk memilih. Pada perangkat VR yang sama sekali tanpa kontroler, tatap tombol selama ±1,5 detik sampai cincin kuning penuh.
8. **Nara di VR:** tombol *Petunjuk, Latihan, Kasus Lokal,* dan *Refleksi* berada di bawah panel Nara. Soal dijawab dengan tombol **A–D**, dan umpan baliknya dibacakan.
9. Untuk keluar dari VR, tekan tombol **Meta** (logo) pada kontroler kanan, atau lepaskan headset.

</details>

<details open>
<summary><b>📱 Cardboard (ponsel + kacamata VR karton)</b></summary>

1. Buka tautan di ponsel (Chrome untuk Android, Safari untuk iPhone).
2. Tekan tombol **Cardboard** (ikon kacamata di kanan atas).
3. Jika diminta, izinkan akses **sensor gerak dan orientasi**. Layar akan menjadi penuh dan terbagi dua.
4. Putar ponsel ke posisi **mendatar (landscape)**, lalu pasang di kacamata karton.
5. Gerakkan kepala untuk melihat sekeliling. Untuk memilih, **tatap tombol ±1,5 detik** sampai cincin kuning penuh, atau tekan tombol pada kacamata atau ketuk layar.
6. Keluar dengan tombol merah **Keluar Cardboard** di kanan atas layar.

</details>

<details open>
<summary><b>🧊 AR (diorama di atas meja)</b></summary>

**Ponsel Android yang mendukung ARCore** (memakai Chrome):

1. Tekan tombol **AR** (atau **Coba AR** di layar sambutan), lalu izinkan akses kamera.
2. Arahkan kamera ke meja atau lantai dan gerakkan ponsel perlahan sampai muncul **cincin kuning** di permukaan.
3. **Ketuk layar** untuk menaruh diorama stasiun.
4. Ketuk tombol kayu pada diorama untuk menjalankan simulasi. Dekatkan ponsel agar tombol lebih mudah dipilih.
5. Gunakan tombol **◀ Stasiun / Stasiun ▶** untuk berganti stasiun, **Taruh ulang** untuk memindahkan diorama, dan **Keluar AR** untuk kembali.

**iPhone dan ponsel lain** (mode cadangan):

1. Tekan **AR**, lalu izinkan akses kamera dan sensor gerak.
2. Diorama muncul sekitar satu meter di depan ponsel. Gerakkan ponsel untuk melihatnya, lalu ketuk tombol kayu untuk berinteraksi.
3. Mode ini hanya mengikuti putaran ponsel, jadi ponsel cukup diputar tanpa perlu berjalan.

</details>

<details>
<summary><b>🛠️ Jika ada kendala</b></summary>

- **Tombol VR/AR menampilkan pesan "tidak dapat dimulai"**: pastikan media dibuka dari tautan GitHub Pages (alamat **https**), bukan dari berkas di komputer. Pastikan juga peramban mendukung WebXR. Jika headset tidak tersedia, gunakan mode **Cardboard**.
- **Gambar tidak bergerak saat ponsel digerakkan**: izinkan akses sensor gerak. Di iPhone, izin ini muncul setelah tombol **Cardboard** atau **Giroskop** ditekan.
- **Tidak ada suara**: aktifkan tombol **Suara** (ikon pengeras suara) dan naikkan volume perangkat.
- **Tampilan terasa berat di ponsel lama**: buka ⚙️ **Pengaturan**, lalu pilih kualitas **Hemat**.
- **Nara menjawab dalam "mode luring"**: isi kunci Gemini di ⚙️ **Pengaturan** (lihat bagian [Nara, pemandu AI](#nara-pemandu-ai)).

</details>

| VR | Cardboard | AR |
|---|---|---|
| ![VR](gambar/mode-vr.jpg) | ![Cardboard](gambar/mode-cardboard.jpg) | ![AR](gambar/mode-ar.jpg) |

---

## Nara, pemandu AI

![Nara](gambar/nara-kuis.jpg)

| Fungsi | Penjelasan |
|---|---|
| **Pemberi petunjuk** | Nara membaca keadaan simulasi (data, posisi titik gantung atau garis, misi yang sudah selesai). Ia lalu memberi satu petunjuk dan satu pertanyaan pancingan tanpa langsung memberikan jawaban. |
| **Pembuat kasus lokal** | Nara membuat data ilustratif sesuai daerah yang disebut pengguna, misalnya *harga ikan di Pasar Paotere*. Data diperiksa dulu, lalu dimuat ke dunia 3D. |
| **Penilai refleksi** | Nara menilai jawaban refleksi dengan rubrik skor 1–4. Ia menyebutkan kekuatan jawaban, saran perbaikan, dan pertanyaan lanjutan. |
| **Penyusun latihan soal** | Nara menyusun soal pilihan ganda tingkat analisis berdasarkan keadaan simulasi. Di VR, soal dijawab dengan tombol A–D. |

**Pilihan layanan AI:**

- **Claude** aktif otomatis jika media dibuka sebagai artifact di claude.ai.
- **Google Gemini** dipakai untuk versi GitHub Pages. Buka ⚙️ **Pengaturan**, tempel kunci API dari [Google AI Studio](https://aistudio.google.com/), lalu klik **Simpan**. Kunci hanya tersimpan di peramban perangkat Anda.
- **Mode luring** berjalan jika AI tidak tersedia. Nara tetap bekerja memakai daftar istilah, petunjuk berdasarkan keadaan simulasi, rubrik kata kunci, bank soal, dan kasus contoh.

> Semua angka statistik (x̄, s, σ/√n, b₀, b₁, r, SSE) dihitung oleh mesin statistika di dalam aplikasi, **bukan** oleh AI. AI hanya menjelaskan, bertanya, dan membuat data mentah ilustratif yang kemudian dihitung ulang oleh aplikasi.

---

## Kearifan lokal dalam desain

| Unsur lokal | Perannya dalam kegiatan belajar | Nilai yang diangkat |
|---|---|---|
| Neraca dan pasar tradisional | Alat untuk menemukan rata-rata | Kejujuran menimbang: *ukuran mana yang paling mewakili?* |
| Congklak | Papan dan biji menjadi alat percobaan peluang | Permainan rakyat untuk berhitung; ketekunan |
| Arisan | Kocokan menjadi contoh sampel acak sederhana | Keadilan; kecurangan menimbulkan bias |
| Subak (Warisan Dunia UNESCO 2012) | Petak sawah menggambarkan kuadrat residu | Pembagian air yang adil melalui musyawarah |
| Naskah lontar | Gaya visual *Catatan Belajar* (kemajuan, refleksi, lencana) | Tradisi menyimpan pengetahuan |
| Layang-layang | Wujud pemandu AI | Permainan rakyat yang akrab |
| Ukiran Toraja dan motif tumpal | Warna hitam, merah, kuning, putih, dan pola segitiga di semua panel | Keindahan rupa Nusantara |
| Gamelan (laras slendro, pendekatan) | Bunyi umpan balik dan suasana | Identitas bunyi Nusantara |

---

## Teknologi

- **Mesin 3D buatan sendiri berbasis WebGL2**, tanpa pustaka tambahan seperti Three.js atau A-Frame.
- **WebXR Device API** untuk VR (kontroler, tatapan, putar, berpindah tempat) dan AR (deteksi permukaan).
- **Web Audio API** untuk menyintesis bunyi bonang dan gong.
- **Narasi dan dikte suara** memakai Web Speech API atau fitur suara Claude.
- **AI generatif**: Claude atau Google Gemini, dengan mode luring sebagai cadangan.
- **Penyimpanan lokal** (`localStorage`) untuk kemajuan dan refleksi.
- Berupa halaman web statis (HTML, CSS, JavaScript) tanpa pustaka luar. Media dapat dipakai tanpa internet, kecuali fitur AI dan jenis huruf daring.

---

## Ketepatan materi

Fungsi statistika di dalam aplikasi diuji otomatis di peramban Chrome dengan pembanding NumPy dan simulasi:

| Pengujian | Hasil |
|---|---|
| x̄, median, modus, s, s², jangkauan (3 kumpulan data) | Sama persis dengan NumPy |
| Peluang binomial (n = 8, 10, 12; p = 0,3; 0,5; 0,8) | Selisih terbesar 8,9 × 10⁻¹⁶ |
| Papan Galton, 20.000 biji (3 pengaturan) | Rata-rata ≈ *np*, simpangan baku ≈ √(*np*(1−*p*)), χ² < 15,51 (db 8) |
| Arisan, 5.000 sampel, n = 1 / 5 / 25 | Simpangan baku x̄ = 33,45 / 15,14 / 6,84, sesuai teori σ/√n = 33,81 / 15,12 / 6,76 |
| Regresi OLS (3 kumpulan data) | Sama dengan `numpy.polyfit` dan `corrcoef` |

Semua data harga, panen, dan iuran di dalam media adalah **data ilustratif**, bukan data resmi.

---

## Keterbatasan

- Mode VR dan AR sudah diuji dengan simulator WebXR, tetapi belum diuji pengembang pada headset fisik.
- Mode Cardboard belum mengoreksi distorsi lensa.
- Mode AR kamera (cadangan) hanya mengikuti putaran ponsel, belum perpindahan posisinya.
- Fitur AI memerlukan internet. Di luar claude.ai, fitur ini juga memerlukan kunci API Gemini.

---

## Referensi

- Makransky, G., & Petersen, G. B. (2021). The Cognitive Affective Model of Immersive Learning (CAMIL). *Educational Psychology Review, 33*(3), 937–958.
- Hardiman, P. T., Well, A. D., & Pollatsek, A. (1984). Usefulness of a balance model in understanding the mean. *Journal of Educational Psychology, 76*(5), 792–801.
- delMas, R. C., Garfield, J., & Chance, B. L. (1999). A model of classroom research in action: Developing simulation activities to improve students' statistical reasoning. *Journal of Statistics Education, 7*(3).
- White, R., & Gunstone, R. (1992). *Probing understanding*. Falmer Press.
- D'Ambrosio, U. (1985). Ethnomathematics and its place in the history and pedagogy of mathematics. *For the Learning of Mathematics, 5*(1), 44–48.
- UNESCO World Heritage Centre. (2012). *Cultural Landscape of Bali Province: the Subak System as a Manifestation of the Tri Hita Karana Philosophy*.
- Jenis huruf **Plus Jakarta Sans** karya Tokotype (SIL Open Font License).

Laporan analisis lengkap tersedia dalam berkas PDF yang dikumpulkan bersama tugas ini.

---

## Pengembang

| | |
|---|---|
| **Nama** | Andi Indra Jaya, S.Stat., M.Stat. |
| **Institusi** | Institut Teknologi Bacharuddin Jusuf Habibie |
| **Mata kuliah** | Statistika |
| **Tahun** | 2026 |
| **GitHub** | [@andir721](https://github.com/andir721) |

© 2026 Andi Indra Jaya. Data di dalam media ini adalah data ilustratif untuk keperluan pembelajaran.

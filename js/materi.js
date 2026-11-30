// Kampung Statistika Nusantara — Materi: misi, konsep, kasus contoh, bank soal, refleksi, daftar istilah
// © 2026 Andi Indra Jaya, S.Stat., M.Stat. · Institut Teknologi Bacharuddin Jusuf Habibie
'use strict';
// ================= Konten materi, dataset prasetel, bank soal, dan pengetahuan tutor luring =================
const ILUS = 'data ilustratif';

function expoPop(N, a, b, round, seed) {
  const v = []; for (let i = 1; i <= N; i++) v.push(a + b * (-Math.log(1 - (i - 0.5) / N)));
  const r = v.map(x => Math.round(x / round) * round).map(x => +x.toFixed(2));
  srand(seed); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}

const CONTENT = {
  pasar: {
    presets: [
      { judul: 'Harga cabai rawit di 8 lapak', tempat: 'Pasar Terong, Makassar', satuan: 'ribu Rp/kg', item: 'lapak', nilai: [48, 52, 50, 55, 50, 60, 45, 50] },
      { judul: 'Harga ikan bandeng di 9 lapak', tempat: 'Pasar Badung, Denpasar', satuan: 'ribu Rp/kg', item: 'lapak', nilai: [35, 38, 40, 36, 38, 42, 38, 45, 37] },
      { judul: 'Harga beras medium di 8 kios', tempat: 'Pasar Beringharjo, Yogyakarta', satuan: 'ribu Rp/kg', item: 'kios', nilai: [13.5, 14, 13, 14, 14.5, 13.5, 14, 15] },
    ],
    missions: [
      'Prediksi: pasang titik gantung neraca pada harga yang kamu kira sebagai rata-rata, lalu tekan "Lepas Penyangga".',
      'Geser titik gantung sampai batang neraca datar (seimbang).',
      'Tekan "Sisipkan Pencilan", lalu seimbangkan lagi. Bandingkan perubahan rata-rata dan median.',
      'Refleksi: saat ada pencilan, ukuran pemusatan mana yang lebih mewakili harga umum, dan mengapa?',
    ],
    concept: 'Ukuran pemusatan (rata-rata, median, modus) menunjukkan pusat data, sedangkan ukuran penyebaran (jangkauan, varians, simpangan baku) menunjukkan seberapa jauh data menyebar. Rata-rata adalah titik seimbang data: jumlah selisih setiap data terhadap rata-rata selalu nol, Σ(xᵢ − x̄) = 0. Median adalah nilai tengah data terurut; median tidak mudah terpengaruh pencilan, sedangkan rata-rata mudah terpengaruh.',
    reflection: {
      prompt: 'Ketika satu pedagang menaikkan harga jauh di atas pedagang lain (pencilan), ukuran pemusatan mana yang lebih tepat menggambarkan harga umum di pasar? Jelaskan dengan bukti dari neraca.',
      keys: [['median'], ['pencilan', 'outlier', 'ekstrem', 'nakal'], ['rata-rata', 'mean', 'rerata'], ['bergeser', 'tertarik', 'berubah', 'naik', 'terpengaruh'], ['tengah', 'urut'], ['stabil', 'tetap', 'tidak berubah', 'tahan', 'robust']],
      choices: ['Median lebih tepat karena tidak ikut tertarik oleh satu harga ekstrem, sedangkan rata-rata bergeser ke arah pencilan.',
        'Rata-rata selalu paling tepat karena memakai semua data, sehingga pencilan tidak perlu diperhatikan.',
        'Modus paling tepat karena setiap kumpulan data pasti memiliki satu modus.'],
      best: 0,
    },
    quiz: [
      { q: 'Data harga (ribu Rp/kg): 45, 50, 50, 55, 60. Jika harga 60 dinaikkan menjadi 120, ukuran mana yang TIDAK berubah?', o: ['Rata-rata', 'Median', 'Jangkauan', 'Simpangan baku'], a: 1, e: 'Nilai tengah data terurut tetap 50. Rata-rata naik dari 52 menjadi 64, jangkauan dari 15 menjadi 75, dan simpangan baku membesar.' },
      { q: 'Pada neraca data (setiap keranjang sama berat), batang menjadi datar ketika titik gantung berada di…', o: ['Median', 'Modus', 'Rata-rata', 'Titik tengah jangkauan'], a: 2, e: 'Jumlah selisih Σ(xᵢ − c) bernilai nol tepat ketika c = x̄. Karena itu rata-rata disebut titik seimbang.' },
      { q: 'Jumlah semua simpangan (xᵢ − x̄) pada sekumpulan data selalu…', o: ['Positif', 'Nol', 'Sama dengan varians', 'Sama dengan n'], a: 1, e: 'Σ(xᵢ − x̄) = Σxᵢ − n·x̄ = 0. Itulah sebabnya varians memakai kuadrat simpangan, bukan simpangan biasa.' },
      { q: 'Pasar A dan B sama-sama memiliki rata-rata harga 50 ribu Rp/kg. Simpangan baku A = 2 dan B = 12. Artinya…', o: ['Harga di Pasar B lebih beragam antarlapak', 'Harga di Pasar B lebih mahal', 'Data Pasar B pasti mengandung kesalahan', 'Median Pasar B pasti lebih besar'], a: 0, e: 'Simpangan baku mengukur seberapa jauh data menyebar di sekitar rata-rata, bukan tinggi-rendahnya harga.' },
    ],
  },
  congklak: {
    presets: [
      { judul: 'Papan Congklak Galton', konteks: 'Pada setiap pasak, biji berbelok ke kiri atau ke kanan dengan peluang yang sama.', baris: 8, p: 0.5, label: 'banyak belokan ke kanan' },
      { judul: 'Hari tangkapan bagus nelayan', konteks: 'Seorang nelayan melaut 10 hari dengan peluang tangkapan bagus 0,3 setiap hari. Setiap baris pasak mewakili satu hari; belok kanan berarti tangkapan bagus.', baris: 10, p: 0.3, label: 'hari dengan tangkapan bagus' },
      { judul: 'Benih padi yang tumbuh', konteks: 'Ada 12 benih di setiap lubang semai dengan peluang tumbuh 0,8 untuk tiap benih. Belok kanan berarti benih tumbuh.', baris: 12, p: 0.8, label: 'benih yang tumbuh' },
      { judul: 'Congklak 7 lubang', konteks: 'Satu sisi papan congklak memiliki 7 lubang kecil. Enam baris pasak menghasilkan 7 lubang.', baris: 6, p: 0.5, label: 'banyak belokan ke kanan' },
    ],
    missions: [
      'Prediksi: lubang mana yang akan berisi biji paling banyak? Tunjuk atau klik tabung di atas lubang itu.',
      'Jatuhkan minimal 200 biji, lalu amati bentuk sebarannya.',
      'Ubah peluang belok kanan (p) menjadi selain 0,5, lalu jatuhkan 200 biji lagi.',
      'Refleksi: mengapa banyak pilihan acak kiri–kanan menghasilkan bentuk lonceng?',
    ],
    concept: 'Setiap pasak adalah satu percobaan acak dengan dua kemungkinan: kiri atau kanan. Banyaknya belokan ke kanan dari n pasak mengikuti distribusi binomial, X ~ Binomial(n, p), dengan rata-rata np dan simpangan baku √(np(1−p)). Jika n cukup besar, bentuk sebarannya mendekati distribusi normal (kurva lonceng).',
    reflection: {
      prompt: 'Mengapa biji congklak membentuk lonceng (mendekati normal), padahal di setiap pasak biji hanya berbelok ke kiri atau ke kanan secara acak?',
      keys: [['jalur', 'kombinasi', 'cara', 'lintasan'], ['tengah'], ['acak', 'peluang'], ['kiri', 'kanan'], ['binomial', 'c(n', 'koefisien'], ['normal', 'lonceng'], ['banyak', 'jumlah']],
      choices: ['Lubang tengah dapat dicapai oleh lebih banyak kombinasi jalur kiri–kanan (koefisien binomial). Karena itu, penjumlahan banyak pilihan acak kecil membentuk lonceng.',
        'Biji yang lebih berat cenderung jatuh ke tengah papan.',
        'Pasak di bagian tengah papan lebih rapat sehingga menahan biji.'],
      best: 0,
    },
    quiz: [
      { q: 'Papan memiliki 8 baris pasak dan p = 0,5. Lubang mana yang paling mungkin menerima biji?', o: ['Lubang paling kiri (0 kali ke kanan)', 'Lubang dengan 4 kali ke kanan', 'Lubang paling kanan', 'Semua lubang sama peluangnya'], a: 1, e: 'Ada C(8,4) = 70 dari 2⁸ = 256 jalur yang menuju lubang tengah, sehingga peluangnya ≈ 0,273, yang terbesar di antara semua lubang.' },
      { q: 'Dengan 8 baris dan p = 0,5, peluang biji jatuh di lubang paling kanan adalah…', o: ['1/8', '1/16', '1/256', '1/2'], a: 2, e: 'Biji harus berbelok kanan 8 kali berturut-turut: (1/2)⁸ = 1/256.' },
      { q: 'Rata-rata teoretis banyaknya belokan ke kanan pada n baris dengan peluang p adalah…', o: ['np', 'n/p', 'p/n', 'np(1 − p)'], a: 0, e: 'Untuk X ~ Binomial(n, p), nilai harapannya E(X) = np, sedangkan np(1 − p) adalah variansnya.' },
      { q: 'Jika p diubah menjadi 0,8, sebaran biji akan…', o: ['Tetap simetris di tengah', 'Bergeser ke kanan dan berekor panjang di kiri (menceng kiri)', 'Bergeser ke kiri', 'Menjadi rata di semua lubang'], a: 1, e: 'Pusatnya bergeser ke np = 0,8n. Karena nilainya tidak bisa melebihi n, ekor sebaran memanjang ke kiri.' },
    ],
  },
  arisan: {
    presets: [
      { judul: 'Iuran tabungan sukarela 50 anggota arisan', satuan: 'ribu Rp/bulan', populasi: expoPop(50, 10, 35, 5, 7) },
      { judul: 'Jarak rumah 60 anggota ke balai desa', satuan: 'km', populasi: expoPop(60, 0.2, 1.6, 0.1, 11) },
      { judul: 'Setoran biji kopi 50 petani ke koperasi', satuan: 'kg/minggu', populasi: expoPop(50, 5, 18, 1, 23) },
    ],
    missions: [
      'Pilih n = 1, lalu kocok minimal 30 kali. Bandingkan bentuk sebarannya dengan populasi.',
      'Ubah n menjadi 25, lalu kocok minimal 50 kali. Amati bentuk dan lebar sebarannya.',
      'Nyalakan "Arisan Tidak Adil", lalu kocok minimal 50 kali. Apa yang terjadi pada pusat sebaran?',
      'Refleksi: mengapa sebaran rata-rata sampel makin sempit dan mendekati normal, dan mengapa kocokan harus adil?',
    ],
    concept: 'Populasi adalah seluruh anggota, sedangkan sampel adalah sebagian anggota yang diambil secara acak. Setiap kocokan menghasilkan satu rata-rata sampel (x̄). Menurut Teorema Limit Pusat, jika ukuran sampel n cukup besar, sebaran x̄ mendekati normal dengan pusat μ dan galat baku σ/√n, walaupun populasinya tidak normal. Di sini gulungan dikembalikan setelah dicatat (pengambilan dengan pengembalian). Kocokan yang tidak adil menimbulkan bias, dan bias itu tidak hilang walaupun n diperbesar.',
    reflection: {
      prompt: 'Jelaskan mengapa sebaran rata-rata sampel makin sempit dan makin mendekati normal ketika n diperbesar, dan mengapa kocokan arisan harus adil.',
      keys: [['sempit', 'menyusut', 'mengecil', 'galat baku', 'standard error', '√n', 'akar'], ['normal', 'lonceng'], ['n ', 'ukuran sampel', 'sampel'], ['acak', 'adil', 'peluang sama'], ['bias', 'bergeser', 'melenceng'], ['populasi', 'μ']],
      choices: ['Rata-rata sampel menyeimbangkan nilai besar dan kecil. Makin besar n, sebarannya makin sempit (galat baku σ/√n) dan makin mendekati normal, asalkan kocokan adil sehingga tidak bias.',
        'Makin besar n, populasinya sendiri berubah menjadi normal.',
        'Kocokan yang tidak adil cukup diperbaiki dengan menambah ukuran sampel.'],
      best: 0,
    },
    quiz: [
      { q: 'Simpangan baku populasi σ = 30. Galat baku rata-rata sampel untuk n = 25 (dengan pengembalian) adalah…', o: ['30', '6', '1,2', '25'], a: 1, e: 'Galat baku = σ/√n = 30/√25 = 30/5 = 6.' },
      { q: 'Agar galat baku rata-rata sampel menjadi setengahnya, ukuran sampel harus…', o: ['Dikalikan 2', 'Dikalikan 4', 'Dibagi 2', 'Ditambah 2'], a: 1, e: 'σ/√(4n) = (σ/√n)/2. Jadi, ukuran sampel harus menjadi empat kali lipat.' },
      { q: 'Teorema Limit Pusat menyatakan bahwa untuk n cukup besar, sebaran rata-rata sampel…', o: ['Sama persis dengan bentuk populasi', 'Mendekati normal, apa pun bentuk populasinya (dengan varians berhingga)', 'Selalu seragam', 'Hanya normal bila populasinya normal'], a: 1, e: 'Itulah inti Teorema Limit Pusat: populasi yang menceng pun menghasilkan x̄ yang mendekati normal bila n besar.' },
      { q: 'Pada arisan tidak adil, anggota beriuran besar memasukkan lebih banyak gulungan. Rata-rata sampel akan…', o: ['Tetap tak bias', 'Cenderung lebih besar dari μ, dan menambah n tidak menghapus bias itu', 'Cenderung lebih kecil dari μ', 'Menjadi tidak terhingga'], a: 1, e: 'Bias berasal dari cara pengambilan sampel, bukan dari ukuran sampel. Memperbesar n hanya membuat perkiraan yang bias tampak makin meyakinkan.' },
    ],
  },
  sawah: {
    presets: [
      { judul: 'Pasokan air vs hasil gabah — 12 petak subak', tempat: 'Subak di Tabanan, Bali', lx: 'Pasokan air irigasi', ux: 'mm/minggu', ly: 'Hasil gabah', uy: 'ton/ha',
        x: [22, 25, 28, 30, 33, 35, 38, 40, 43, 46, 50, 54], y: [4.64, 5.33, 5.06, 5.45, 5.09, 5.63, 5.66, 5.50, 6.09, 5.92, 6.25, 6.18] },
      { judul: 'Lama penjemuran vs kadar air gabah', tempat: 'Lumbung desa, Sidrap', lx: 'Lama penjemuran', ux: 'jam', ly: 'Kadar air gabah', uy: '%',
        x: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], y: [24.3, 22.4, 22.1, 20.6, 20.3, 18.3, 17.7, 16.0, 16.0, 14.4, 13.6] },
      { judul: 'Hari melaut vs hasil tangkapan', tempat: 'Pelabuhan Paotere, Makassar', lx: 'Hari melaut', ux: 'hari/bulan', ly: 'Hasil tangkapan', uy: 'kuintal/bulan',
        x: [8, 10, 12, 13, 15, 16, 18, 19, 20, 22, 24, 25], y: [7.2, 6.5, 9.1, 8.8, 11.5, 9.3, 12.2, 13.4, 12.2, 14.7, 14.1, 16.2] },
    ],
    missions: [
      'Prediksi arah hubungan: positif atau negatif? Pilih di panel kontrol.',
      'Atur garis bambu sampai total luas petak kuadrat (SSE) paling banyak 110% dari nilai minimum.',
      'Tampilkan "Garis Terbaik" (OLS) dan bandingkan dengan garismu. Perhatikan titik pusat (x̄, ȳ).',
      'Refleksi: jelaskan arti kemiringan b₁ dalam konteks sawah, dan mengapa korelasi belum tentu sebab-akibat.',
    ],
    concept: 'Korelasi (r) mengukur kekuatan dan arah hubungan linear dua variabel, dengan nilai −1 sampai 1. Regresi linear mencari garis ŷ = b₀ + b₁x. Residu adalah selisih antara data dan garis. Metode kuadrat terkecil (OLS) memilih garis dengan jumlah kuadrat residu (SSE) paling kecil; garis ini selalu melewati titik pusat (x̄, ȳ). R² = r² menunjukkan proporsi variasi y yang dijelaskan oleh garis. Korelasi tidak sama dengan sebab-akibat, dan prediksi di luar rentang data (ekstrapolasi) berisiko.',
    reflection: {
      prompt: 'Jelaskan arti kemiringan b₁ pada garis terbaik (OLS) dalam konteks data sawah ini, lalu jelaskan mengapa korelasi yang kuat belum membuktikan sebab-akibat.',
      keys: [['setiap', 'tiap', 'per '], ['naik', 'bertambah', 'turun', 'berkurang', 'berubah'], ['kausal', 'sebab', 'penyebab'], ['korelasi'], ['faktor lain', 'variabel lain', 'pupuk', 'cuaca', 'perancu', 'varietas'], ['b1', 'b₁', 'kemiringan', 'slope']],
      choices: ['b₁ adalah perubahan rata-rata hasil untuk setiap tambahan satu satuan x. Korelasi yang kuat belum membuktikan bahwa x adalah satu-satunya penyebab, karena ada faktor lain (pupuk, varietas, cuaca).',
        'Jika r mendekati 1, x pasti menjadi penyebab kenaikan y.',
        'Garis terbaik adalah garis yang melewati titik data paling banyak.'],
      best: 0,
    },
    quiz: [
      { q: 'Garis regresi ŷ = 3,9 + 0,05x (x: mm/minggu, y: ton/ha). Tafsiran b₁ yang tepat:', o: ['Hasil setiap petak pasti naik 0,05 ton/ha', 'Setiap tambahan 1 mm/minggu air berkaitan dengan kenaikan rata-rata hasil sebesar 0,05 ton/ha', 'Tanpa air, hasilnya 0,05 ton/ha', 'Sebanyak 5% variasi hasil dijelaskan oleh air'], a: 1, e: 'Kemiringan adalah perubahan rata-rata ŷ untuk setiap tambahan satu satuan x. Angka ini menunjukkan keterkaitan, bukan jaminan untuk setiap petak.' },
      { q: 'Metode kuadrat terkecil memilih garis yang…', o: ['Melewati titik terbanyak', 'Meminimalkan jumlah kuadrat residu', 'Meminimalkan jumlah residu', 'Membuat r = 1'], a: 1, e: 'OLS meminimalkan SSE = Σ(yᵢ − ŷᵢ)². Adapun jumlah residu (tanpa dikuadratkan) pada OLS dengan intersep selalu nol.' },
      { q: 'Garis regresi OLS selalu melalui titik…', o: ['(0, 0)', '(x̄, ȳ)', '(median x, median y)', 'Titik data terbesar'], a: 1, e: 'Karena b₀ = ȳ − b₁x̄, nilai ŷ pada x = x̄ adalah ȳ.' },
      { q: 'r = −0,9 antara lama penjemuran dan kadar air gabah berarti…', o: ['Tidak ada hubungan', 'Hubungan linear negatif yang kuat', 'Penjemuran 90% efektif', 'Kadar air turun 0,9% per jam'], a: 1, e: 'Tanda negatif berarti ketika x naik, y cenderung turun, dan |r| = 0,9 menunjukkan hubungan linear yang kuat. Besar penurunan per jam dibaca dari b₁, bukan dari r.' },
    ],
  },
};

// pengetahuan tutor luring (dipakai bila GenAI tidak tersedia)
const GLOSS = [
  [/rata-?rata|mean|rerata|x̄/i, 'Rata-rata x̄ = Σxᵢ/n. Pada neraca, x̄ adalah titik gantung yang membuat batang datar, karena jumlah simpangan Σ(xᵢ − x̄) selalu nol.'],
  [/median|nilai tengah/i, 'Median adalah nilai tengah data yang sudah diurutkan (jika n genap, rata-rata dua nilai tengah). Median tidak banyak terpengaruh pencilan.'],
  [/modus/i, 'Modus adalah nilai yang paling sering muncul. Pada neraca, modus tampak sebagai tumpukan keranjang paling tinggi. Sekumpulan data bisa tidak memiliki modus atau memiliki lebih dari satu modus.'],
  [/varians|ragam|simpangan baku|standar deviasi|deviasi|\bsd\b/i, 'Varians sampel s² = Σ(xᵢ − x̄)²/(n − 1) dan simpangan baku s = √s². Simpangan dikuadratkan karena jumlah simpangan biasa selalu nol.'],
  [/jangkauan|range/i, 'Jangkauan = nilai maksimum − nilai minimum. Mudah dihitung, tetapi sangat peka terhadap pencilan.'],
  [/pencilan|outlier|ekstrem|nakal/i, 'Pencilan adalah nilai yang letaknya jauh dari kelompoknya. Pencilan menarik rata-rata dan memperbesar simpangan baku, tetapi hampir tidak menggeser median.'],
  [/binomial/i, 'Jika ada n percobaan bebas berpeluang sukses p, banyak sukses X ~ Binomial(n, p): P(X = k) = C(n,k)·pᵏ(1−p)ⁿ⁻ᵏ, rata-rata np, varians np(1−p).'],
  [/normal|lonceng|gauss/i, 'Distribusi normal berbentuk lonceng simetris yang ditentukan rata-rata μ dan simpangan baku σ. Binomial dengan n besar dan p tidak ekstrem mendekati normal.'],
  [/galat baku|standard error|\bse\b/i, 'Galat baku rata-rata sampel = σ/√n, yaitu ukuran seberapa jauh x̄ biasanya meleset dari μ. Untuk membuatnya setengah kali lebih kecil, n harus empat kali lipat.'],
  [/limit pusat|tlp|clt|central limit/i, 'Teorema Limit Pusat: untuk n cukup besar, sebaran x̄ mendekati Normal(μ, σ/√n), apa pun bentuk populasinya asalkan variansnya berhingga.'],
  [/bias|tidak adil|curang/i, 'Bias terjadi bila cara pengambilan sampel membuat sebagian anggota lebih mungkin terpilih. Akibatnya rata-rata sampel meleset secara sistematis, dan menambah n tidak memperbaikinya.'],
  [/sampel|sampling|acak|undi|kocok/i, 'Sampel acak sederhana berarti setiap anggota berpeluang sama untuk terpilih, seperti kocokan arisan yang adil. Di sini gulungan dikembalikan setelah dicatat (dengan pengembalian).'],
  [/korelasi|\br\b/i, 'Koefisien korelasi r = Sxy/√(Sxx·Syy) bernilai −1 sampai 1 dan mengukur kekuatan serta arah hubungan linear. r tidak menunjukkan sebab-akibat.'],
  [/kuadrat terkecil|ols|sse|residu|galat|petak/i, 'Residu eᵢ = yᵢ − ŷᵢ, yaitu selisih antara data dan garis. Metode kuadrat terkecil memilih garis dengan jumlah kuadrat residu (SSE) terkecil. Di sawah, setiap e² tampil sebagai petak air.'],
  [/regresi|garis|kemiringan|intersep|slope/i, 'Garis regresi ŷ = b₀ + b₁x dengan b₁ = Sxy/Sxx dan b₀ = ȳ − b₁x̄. b₁ adalah perubahan rata-rata y untuk setiap tambahan satu satuan x.'],
  [/kausal|sebab|akibat/i, 'Korelasi tidak sama dengan sebab-akibat. Hubungan dua variabel bisa muncul karena faktor lain (pupuk, cuaca, varietas). Bukti sebab-akibat memerlukan eksperimen atau analisis yang mengendalikan faktor pengganggu (perancu).'],
  [/ekstrapolasi|di luar rentang/i, 'Ekstrapolasi adalah memprediksi di luar rentang data. Berisiko karena pola linear belum tentu berlanjut, misalnya air berlebih justru bisa merusak tanaman.'],
  [/r2|r²|determinasi/i, 'R² = r² adalah proporsi variasi y yang dijelaskan oleh garis regresi. R² = 0,8 berarti 80% variasi y terjelaskan oleh hubungan linear dengan x.'],
  [/peluang|probabilitas/i, 'Peluang suatu kejadian adalah ukuran seberapa mungkin kejadian itu terjadi, bernilai 0 sampai 1. Dengan banyak percobaan, frekuensi relatif mendekati peluang teoretis.'],
];

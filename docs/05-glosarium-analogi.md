# Glosarium dan Analogi: 60 Lebih Istilah Data Science

Setiap entri memakai pola definisi, fungsi, dan analogi. Pakai dokumen ini sebagai kamus saat membaca notebook.

| Istilah | Definisi | Fungsi | Analogi |
|---|---|---|---|
| Data science | Gabungan statistik, pemrograman, dan pengetahuan bisnis untuk mengubah data menjadi keputusan | Menjawab pertanyaan dengan bukti | Dapur restoran: bahan, resep, dan pelanggan |
| Machine learning | Cabang AI yang membuat program belajar dari data | Memprediksi atau mengelompokkan tanpa aturan manual | Belajar naik sepeda dari pengalaman jatuh |
| Deep learning | ML dengan jaringan saraf berlapis banyak | Menangani data kompleks seperti gambar dan teks | Tim kerja berlapis yang saling mengoreksi |
| Dataset | Kumpulan data terstruktur | Bahan utama analisis | Buku catatan harian toko |
| Fitur | Kolom masukan model | Memberi informasi untuk prediksi | Petunjuk pada formulir |
| Target | Kolom yang ingin diprediksi | Menentukan arah belajar model | Nilai ujian yang ingin ditebak |
| Label | Nilai target pada klasifikasi | Melatih model klasifikasi | Cap benar atau salah |
| Supervised learning | Belajar dari data berlabel | Prediksi dan klasifikasi | Belajar dengan kunci jawaban |
| Unsupervised learning | Belajar tanpa label | Clustering dan reduksi dimensi | Memilah barang tanpa label kategori |
| Reinforcement learning | Belajar dari hadiah dan hukuman | Robotik dan game | Melatih anjing dengan camilan |
| Train set | Data untuk melatih model | Menyesuaikan parameter | Materi kursus |
| Validation set | Data untuk memilih model | Menyesuaikan keputusan desain | Latihan soal sebelum ujian |
| Test set | Data untuk uji akhir | Mengukur generalisasi | Ujian akhir |
| Cross validation | Membagi data latih menjadi beberapa fold | Mengukur stabilitas performa | Uji coba beberapa lapangan berbeda |
| Overfitting | Model hafal latih, gagal di data baru | Sinyal model terlalu kompleks | Menghafal kisi ujian tapi tak paham konsep |
| Underfitting | Model terlalu sederhana | Sinyal fitur kurang atau model lemah | Peta terlalu kasar untuk navigasi |
| Bias | Kesalahan sistematis dari asumsi model | Menjelaskan error dasar | Timbangan yang belum ditera |
| Variance | Sensitivitas model terhadap perubahan data | Menjelaskan error karena data baru | Penunjuk arah yang gemetar |
| Data leakage | Informasi target atau masa depan bocor ke fitur | Invalidasi evaluasi | Menyontek kunci jawaban |
| Pipeline | Rangkaian preprocessing dan model sebagai satu objek | Mencegah leakage dan konsisten saat deploy | Resep lengkap dari bahan sampai hidangan |
| ColumnTransformer | Menerapkan transformasi berbeda per kolom | Efisiensi preprocessing | Petugas berbeda untuk bahan berbeda |
| Imputasi | Mengisi missing value | Menjaga baris tetap terpakai | Menambal lubang jalan |
| One hot encoding | Ubah kategori menjadi kolom 0 dan 1 | Menghindari urutan palsu pada kategori | Daftar hadir tegas per nama |
| Label encoding | Ubah kategori menjadi angka urut | Hemat kolom untuk model pohon | Memberi nomor pos |
| Target encoding | Ganti kategori dengan statistik target | Menangkap informasi kategori kuat | Memberi skor pengalaman pada tiap kelompok |
| StandardScaler | Ubah numerik ke mean 0 std 1 | Model berbasis jarak dan gradien | Menyamakan satuan ukur |
| MinMaxScaler | Skala numerik ke 0 sampai 1 | Model syarat rentang | Mengatur volume ke tingkat yang sama |
| Missing value | Nilai kosong | Harus dipahami sebelum diisi | Halaman hilang di buku catatan |
| Duplikat | Baris identik berulang | Bisa bias data | Catatan transaksi tercatat dua kali |
| Outlier | Nilai di luar pola umum | Bisa error atau kejadian penting | Tagihan listrik tiba tiba sepuluh kali |
| IQR | Rentang Q3 kurang Q1 | Deteksi outlier | Pagar batas wajar kebun |
| Z score | Jarak dari mean dalam satuan std | Deteksi outlier distribusi normal | Seberapa jauh lari dari rata-rata kelas |
| EDA | Eksplorasi data | Menemukan pola, anomali, dan hipotesis | Peta area sebelum berangkat |
| Korelasi Pearson | Hubungan linear dua variabel numerik | Memilih fitur | Tali pengikat yang lurus |
| Korelasi Spearman | Hubungan monoton berbasis ranking | Data kuat atau ordinal | Urutan selalu searah |
| p value | Peluang hasil sejalan dengan hipotesis nol | Uji hipotesis | Peluang hasil acak sejauh ini |
| Hipotesis nol | Tidak ada efek atau perbedaan | Titik awal uji | Asumsi tersangka tidak bersalah |
| Confidence interval | Rentang estimasi parameter | Ketidakpastian | Jaring pengaman pembacaan survei |
| Bootstrap | Mengambil sampel ulang dari data | Interval kepercayaan tanpa asumsi | Mengocok ulang kartu |
| A/B test | Eksperimen dua varian | Mengukur efek perubahan | Dua resep, dua kelompok penikmat |
| Type I error | Menolak hipotesis nol padahal benar | Risiko false positive | Menyatakan tak bersalah padahal salah |
| Type II error | Gagal menolak hipotesis nol yang salah | Risiko false negative | Membebaskan tersangka yang benar bersalah |
| Power | Peluang mendeteksi efek nyata | Perencanaan eksperimen | Teleskop cukup kuat melihat bintang |
| MDE | Perbedaan minimum yang bisa dideteksi | Menentukan ukuran sampel | Jarak terkecil yang masih terlihat mata |
| Bayes | Memperbarui ketidakpastian dengan bukti | Inferensi dan A/B Bayesian | Keyakinan yang bergerak setelah bukti |
| CLT | Distribusi mean sampel mendekati normal | Dasar interval dan uji | Rata-rata banyak koin lebih rapi |
| Regresi linear | Model hubungan lurus | Prediksi numerik | Menggambar garis tren |
| Metrik regresi | MAE, RMSE, R2 | Mengukur kesalahan prediksi numerik | Jarak antara prediksi dan hasil |
| MAE | Rata rata kesalahan mutlak | Mudah dijelaskan | Rata-rata selisih kilometer |
| RMSE | Akar rata rata kesalahan kuadrat | Menghukum error besar | Sama dengan MAE tetapi sensitif outlier |
| R2 | Proporsi varians target yang dijelaskan model | Ringkasan kualitas regresi | Persentase peta yang tepat |
| Klasifikasi | Memprediksi label diskret | Spam atau bukan, churn atau tidak | Pilih pintu masuk atau keluar |
| Logistic regression | Model klasifikasi berbasis regresi logistik | Baseline dan interpretasi | Garis pemisah dengan skor peluang |
| Confusion matrix | Tabel TP, TN, FP, FN | Melihat jenis kesalahan | Laporan rapor benar dan salah |
| Precision | TP dibagi TP tambah FP | Menekan false positive | Dari yang dicurigai, berapa yang terbukti |
| Recall | TP dibagi TP tambah FN | Menekan false negative | Dari yang benar, berapa yang tertangkap |
| F1 score | Rata rata harmonik precision dan recall | Keseimbangan metrik | Rapor gabungan dua nilai |
| ROC AUC | Luas area kurva TPR dan FPR | Membandingkan model | Kemampuan membedakan benar dan salah |
| PR AUC | Luas area precision recall | Data tidak seimbang | Fokus pada kelas langka |
| Log loss | Ukuran hukuman probabilitas | Kalibrasi probabilitas | Denda untuk nilai yakin yang salah |
| Brier score | Rata rata kuadrat selisih probabilitas | Kalibrasi probabilitas | Nilai kesalahan ramalan cuaca |
| Kalibrasi | Kecocokan probabilitas dengan frekuensi nyata | Kepercayaan keputusan | Ramalan 70 persen benar 70 persen |
| Threshold | Batas probabilitas menjadi label | Mengatur tradeoff precision recall | Suhu AC untuk menyalakan pendingin |
| Class weight | Bobot kelas minoritas | Mengatasi imbalance | Memberi nilai lebih pada suara minoritas |
| SMOTE | Oversample sintetis minoritas | Imbalance | Menggandakan contoh langka |
| GBDT | Gradient boosted decision trees | Model tabular kuat | Banyak pohon saling memperbaiki kesalahan |
| LightGBM | Implementasi GBDT cepat | Lomba tabular | Formula satu pohon amat cepat |
| Random Forest | Banyak pohon acak dengan voting | Baseline pohon yang stabil | Rapat pendapat banyak ahli |
| Ensemble | Gabungan model | Meningkatkan stabilitas | Konsil berisi beberapa ahli |
| Bagging | Bootstrap agregasi model | Mengurangi variance | Voting banyak sampel |
| Boosting | Model berurutan memperbaiki error | Mengurangi bias | Pelatih yang memperbaiki siswa |
| Stacking | Meta model di atas prediksi model | Ensemble lanjutan | Manajer membaca laporan anak buah |
| Blend | Rata rata terboboti prediksi | Ensemble sederhana | Campuran bumbu dengan takaran |
| Early stopping | Berhenti saat validasi memburuk | Mencegah overfitting | Berhenti berolahraga saat stamina menurun |
| Tuning | Mencari hyperparameter terbaik | Meningkatkan performa | Menyetel radio agar suara jernih |
| Permutation importance | Penurunan skor saat fitur diacak | Menjelaskan fitur | Mengacak satu kabel untuk lihat efek |
| PDP | Hubungan rata rata prediksi dengan fitur | Menjelaskan pola | Melihat pengaruh satu tombol |
| SHAP | Kontribusi fitur per prediksi | Explainability | Slip gaji rincian tiap komponen |
| Bias variance tradeoff | Keseimbangan antara kesederhanaan dan kompleksitas | Memilih model | Jaring ikan: terlalu kasar atau terlalu rumit |
| Clustering | Mengelompokkan data mirip | Segmentasi | Memilah kaus per warna |
| K Means | Clustering partisi berbasis jarak | Segmentasi cepat | Memindahkan tenda ke titik tengah kelompok |
| Elbow method | Mencari jumlah cluster siku | Memilih K | Lengan grafik yang menekuk |
| Silhouette | Skor kualitas clustering | Memilih K | Seberapa rapat anggota dan jauh antarkelompok |
| PCA | Reduksi dimensi berbasis varians | Visualisasi dan kompresi | Melihat bayangan objek dari sudut terbaik |
| Anomaly detection | Menemukan kejadian menyimpang | Fraud dan error | Alarm yang berbunyi untuk hal tak biasa |
| Time series | Data berurutan waktu | Forecasting | Rekaman detak jantung |
| Lag | Nilai periode sebelumnya | Fitur time series | Kemarin sebagai petunjuk hari ini |
| Rolling mean | Rata rata bergerak | Menghaluskan noise | Rata-rata nilai sepekan terakhir |
| Backtest | Evaluasi berjalan ke depan | Validasi forecasting | Uji coba resep tiap minggu |
| TF IDF | Bobot kata penting dalam dokumen | Fitur teks | Kata khas yang membedakan buku |
| n gram | Potongan beberapa kata | Menangkap frasa | Kata majemuk dalam kamus |
| Neural network | Jaringan node berlapis | Pola kompleks | Rantai penerjemah antar bahasa |
| MLP | Multi layer perceptron | Klasifikasi tabular sederhana | Lapisan pekerja yang saling memberi laporan |
| Backpropagation | Algoritma gradien jaringan | Melatih neural network | Umpan balik ke tiap tahap kerja |
| Optimizer | Algoritma pembaruan bobot | Melatih jaringan | Pengatur langkah pendakian |
| Epoch | Satu putaran data latih | Kontrol pelatihan | Satu pembacaan ulang buku |
| Batch | Sebagian data per langkah | Efisiensi dan stabilitas | Beberapa halaman per sesi baca |
| Embedding | Vektor padat makna | NLP dan rekomendasi | Koordinat makna di peta |
| Transformer | Arsitektur berbasis attention | Model bahasa modern | Rapat yang semua peserta bisa saling dengar |
| Attention | Bobot relevansi antar token | Fokus konteks | Sorotan panggung ke bagian penting |
| LLM | Large language model | Generasi dan analisis bahasa | Pustakawan yang fasih |
| RAG | Retrieval augmented generation | Jawaban berbasis dokumen | Menjawab dengan buku terbuka di meja |
| Vector database | Penyimpan vektor embedding | Pencarian semantik | Indeks perpustakaan |
| Agent | Sistem AI yang merencanakan dan memakai alat | Otomasi tugas | Asisten yang bisa menelepon orang lain |
| Guardrail | Batasan dan pemeriksaan AI | Keamanan dan kepatuhan | Pagar pembatas jalan |
| MLOps | Praktik operasi ML | Deploy dan monitoring | Manajemen pabrik |
| Docker | Container untuk aplikasi | Reproduksi lingkungan | Kotak pengiriman barang |
| API | Antarmuka layanan | Menghubungkan model ke aplikasi | Loket layanan |
| Monitoring | Pemantauan model produksi | Mendeteksi drift | Pemantau detak mesin |

## Cara Memakai Glosarium

1. Saat menemukan istilah baru di notebook, cari di tabel lalu tulis ulang dengan bahasamu sendiri.
2. Jika analogi belum jelas, tambahkan analogi versimu di `docs/10-learning-log-template.md`.
3. Saat wawancara, jualah definisi singkat ditambah analogi dan contoh kasus nyata.

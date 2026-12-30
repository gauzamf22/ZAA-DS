"""Bangun bank kuis 460 soal (57x5 pertemuan + 28x5 notebook + 7x5 AI/ML mastery), katalog 19 dataset, dan 7 notebook advanced."""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SHARED = ROOT / "website" / "shared"


def _clean_prose(text: str) -> str:
    """Pastikan tidak ada tanda hubung atau em/en dash antar kata pada prosa."""
    text = text.replace("—", ", ").replace("–", " sampai ")
    # Ganti tanda hubung antar huruf atau spasi di luar backtick
    parts = re.split(r"(`[^`]+`)", text)
    cleaned = []
    for i, part in enumerate(parts):
        if i % 2 == 1:
            cleaned.append(part)
        else:
            p = re.sub(r"\s-\s", ", ", part)
            p = re.sub(r"(?<=[A-Za-z])-(?=[A-Za-z])", " ", p)
            cleaned.append(p)
    return "".join(cleaned).strip()


def _parse_meeting(readme_path: Path) -> dict:
    txt = readme_path.read_text(encoding="utf-8")
    slug = readme_path.parent.name
    num = int(slug.split("-")[1])
    lines = [l.strip() for l in txt.splitlines()]
    title = lines[0].lstrip("# ").strip() if lines else slug
    bulan = next((l for l in lines if l.startswith("Bulan ")), "Bulan 1")

    def section(header: str) -> list[str]:
        idx = next((i for i, l in enumerate(lines) if l.lower().startswith(f"## {header.lower()}")), -1)
        if idx < 0:
            return []
        out = []
        for l in lines[idx + 1 :]:
            if l.startswith("## "):
                break
            if l:
                out.append(l)
        return out

    tema = " ".join(section("Tema")) or title
    deliverable = " ".join(section("Deliverable")) or "Notebook dan catatan belajar"
    dataset = " ".join(section("Dataset")).strip("`") or "dataset lokal"
    rincian = [re.sub(r"^\d+\.\s*", "", r).strip() for r in section("Rincian Pembahasan") if re.match(r"^\d+\.", r)]
    bacaan = [b.lstrip("* ").strip("`") for b in section("Bahan Bacaan") if b.startswith("*")]
    notebooks = [n.lstrip("* ").strip("`") for n in section("Notebook") if n.startswith("*")]
    return {
        "slug": slug,
        "num": num,
        "title": title,
        "bulan": bulan,
        "tema": tema,
        "deliverable": deliverable,
        "dataset": dataset,
        "rincian": rincian,
        "bacaan": bacaan,
        "notebooks": notebooks,
    }


def _topic_question_bank() -> list[tuple[str, dict]]:
    """Bank soal teknis spesifik per kata kunci topik agar soal akurat dan tidak generik."""
    return [
        (
            "orientasi",
            {
                "question": "Mengapa setiap notebook di repositori ini menetapkan angka seed tetap 42 dan memakai fungsi `find_root()`?",
                "options": [
                    "Agar eksperimen dapat direproduksi dengan hasil sama dan path file tidak bergantung pada huruf drive lokal",
                    "Agar ukuran file dataset menyusut otomatis menjadi separuh",
                    "Agar model melewati tahap validasi dan langsung menghasilkan prediksi final",
                    "Agar notebook hanya bisa dijalankan pada sistem operasi Windows",
                ],
                "correctIndex": 0,
                "explanation": "Seed tetap menjamin angka acak konsisten saat dijalankan ulang, sedangkan `find_root()` mencari root proyek secara portabel tanpa hardcode path.",
            },
        ),
        (
            "python",
            {
                "question": "Struktur data Python manakah yang bersifat tidak dapat diubah (immutable) dan cocok untuk pasangan nilai tetap seperti koordinat?",
                "options": ["`list`", "`tuple`", "`dict`", "`set`"],
                "correctIndex": 1,
                "explanation": "`tuple` bersifat immutable sehingga isinya tidak berubah secara tidak sengaja, berbeda dengan `list`, `dict`, dan `set`.",
            },
        ),
        (
            "numpy",
            {
                "question": "Mengapa operasi vectorized pada `numpy.ndarray` jauh lebih cepat dibanding perulangan `for` biasa di Python?",
                "options": [
                    "Karena NumPy mengeksekusi operasi serentak di lapisan C pada memori kontigu tanpa overhead loop Python",
                    "Karena NumPy selalu mengabaikan nilai desimal dan membulatkan angka menjadi integer",
                    "Karena NumPy menghapus elemen duplikat sebelum menghitung",
                    "Karena NumPy hanya memproses 100 baris pertama dari array",
                ],
                "correctIndex": 0,
                "explanation": "Array NumPy menyimpan tipe data seragam dalam blok memori berurutan dan memproses vektor di level C sehingga memangkas overhead interpreter Python.",
            },
        ),
        (
            "pandas",
            {
                "question": "Apa perbedaan mendasar antara pemilihan data memakai `.loc` dan `.iloc` pada Pandas DataFrame?",
                "options": [
                    "`.loc` memilih berdasarkan label nama indeks dan kolom, sedangkan `.iloc` memilih berdasarkan posisi integer",
                    "`.loc` hanya untuk kolom numerik, sedangkan `.iloc` hanya untuk kolom teks",
                    "`.loc` mengubah DataFrame asli secara permanen, sedangkan `.iloc` selalu menghapus nilai kosong",
                    "Tidak ada perbedaan fungsional antara `.loc` dan `.iloc`",
                ],
                "correctIndex": 0,
                "explanation": "`.loc` menggunakan label (inklusif di ujung slice), sementara `.iloc` menggunakan indeks posisi berbasis nol seperti list Python.",
            },
        ),
        (
            "cleaning",
            {
                "question": "Di mana proses imputasi nilai kosong dan penghitungan median wajib dilakukan saat membangun model Machine Learning?",
                "options": [
                    "Di dalam `Pipeline` pada data latih (masing masing fold CV) agar tidak terjadi data leakage dari data uji",
                    "Pada gabungan data latih dan data uji sekaligus sebelum split",
                    "Hanya pada data uji saja setelah model selesai dilatih",
                    "Nilai kosong cukup diganti angka 99999 pada semua tipe kolom",
                ],
                "correctIndex": 0,
                "explanation": "Menghitung statistik imputasi dari gabungan train dan test membocorkan distribusi data uji; `SimpleImputer` di dalam `Pipeline` menjaga batas split tetap bersih.",
            },
        ),
        (
            "visualisasi",
            {
                "question": "Menurut aturan belajar di kurikulum ini, apa syarat wajib agar sebuah grafik EDA dianggap selesai?",
                "options": [
                    "Setiap grafik harus memiliki minimal satu insight jelas dan satu keputusan atau tindakan lanjutan",
                    "Setiap grafik wajib memakai efek tiga dimensi dan warna pelangi",
                    "Grafik hanya boleh dibuat menggunakan pie chart",
                    "Grafik tidak perlu diberi judul selama angkanya muncul",
                ],
                "correctIndex": 0,
                "explanation": "Visualisasi bukan hiasan; setiap chart harus menjawab pertanyaan bisnis dan menghasilkan satu insight serta satu keputusan konkret.",
            },
        ),
        (
            "eda",
            {
                "question": "Jenis grafik manakah yang paling tepat untuk melihat distribusi numerik sekaligus mendeteksi outlier antar kategori?",
                "options": ["Boxplot atau violin plot per kategori", "Pie chart untuk 25 kategori", "Line chart pada data tanpa urutan waktu", "Scatter plot satu variabel saja"],
                "correctIndex": 0,
                "explanation": "Boxplot menampilkan median, kuartil Q1/Q3, dan titik ekstrem (outlier) secara ringkas saat membandingkan distribusi lintas kategori.",
            },
        ),
        (
            "statistik",
            {
                "question": "Bagaimana penafsiran yang benar dan jujur terhadap nilai `p value` pada uji hipotesis A/B testing?",
                "options": [
                    "Peluang melihat data se ekstrem ini atau lebih ekstrem apabila hipotesis nol benar",
                    "Peluang pasti bahwa fitur baru lebih baik daripada fitur lama",
                    "Persentase kenaikan pendapatan yang dijamin akan terjadi di produksi",
                    "Jumlah minimal pengguna yang harus ikut dalam eksperimen",
                ],
                "correctIndex": 0,
                "explanation": "`p value` adalah peluang bersyarat data di bawah hipotesis nol, bukan peluang hipotesis nol benar atau salah.",
            },
        ),
        (
            "inferensi",
            {
                "question": "Kesalahan Type I (False Positive) pada eksperimen A/B testing berarti apa?",
                "options": [
                    "Menolak hipotesis nol (meluncurkan fitur baru) padahal sebenarnya tidak ada efek nyata",
                    "Gagal meluncurkan fitur yang sebenarnya memiliki dampak positif",
                    "Mengumpulkan sampel dua kali lebih banyak dari kebutuhan power",
                    "Memakai uji Welch t test saat varians dua kelompok berbeda",
                ],
                "correctIndex": 0,
                "explanation": "Type I error adalah alarm palsu (dikontrol oleh tingkat signifikansi alpha), sedangkan Type II error adalah melewatkan efek nyata (terkait power 1 minus beta).",
            },
        ),
        (
            "matematika",
            {
                "question": "Apa peran utama gradien (turunan parsial) dalam algoritma Gradient Descent saat melatih model ML?",
                "options": [
                    "Menunjukkan arah kenaikan loss paling curam sehingga bobot digeser ke arah sebaliknya untuk menurunkan error",
                    "Menentukan jumlah kolom kategorikal di dalam dataset",
                    "Menghapus baris duplikat secara otomatis dari matriks fitur",
                    "Mengubah metrik klasifikasi menjadi akurasi 100 persen",
                ],
                "correctIndex": 0,
                "explanation": "Pembaruan bobot bergerak berlawanan arah gradien dikali learning rate untuk menuju nilai minimum fungsi loss.",
            },
        ),
        (
            "sql",
            {
                "question": "Apa perbedaan fungsi antara klausa `WHERE` dan `HAVING` di dalam query SQL?",
                "options": [
                    "`WHERE` menyaring baris mentah sebelum `GROUP BY`, sedangkan `HAVING` menyaring kelompok hasil agregasi setelah `GROUP BY`",
                    "`WHERE` hanya dipakai pada `LEFT JOIN`, sedangkan `HAVING` hanya pada `INNER JOIN`",
                    "`HAVING` dijalankan lebih awal daripada `FROM`",
                    "`WHERE` dan `HAVING` memiliki urutan eksekusi yang persis sama",
                ],
                "correctIndex": 0,
                "explanation": "SQL mengevaluasi `FROM` lalu `WHERE` sebelum `GROUP BY`, baru kemudian `HAVING` untuk menyaring hasil fungsi agregat seperti `AVG` atau `SUM`.",
            },
        ),
        (
            "window",
            {
                "question": "Apa keunggulan utama SQL Window Function seperti `ROW_NUMBER() OVER (PARTITION BY ...)` dibanding `GROUP BY` biasa?",
                "options": [
                    "Menghitung peringkat atau agregasi per partisi tanpa melebur atau menghilangkan detail setiap baris asli",
                    "Menghapus seluruh baris yang mengandung nilai NULL otomatis",
                    "Menggantikan kebutuhan klausa `SELECT`",
                    "Hanya bisa dijalankan pada tabel yang memiliki kurang dari 100 baris",
                ],
                "correctIndex": 0,
                "explanation": "Window function mempertahankan granularitas baris asli sambil menambahkan hasil perhitungan lintas partisi seperti running total, ranking, atau lag.",
            },
        ),
        (
            "leakage",
            {
                "question": "Pada dataset `ara_practice`, mengapa kolom `cancellation_reason` wajib dibuang sebelum melatih model prediksi churn?",
                "options": [
                    "Karena kolom tersebut hanya terisi setelah pelanggan benar benar churn sehingga merupakan target leakage berat",
                    "Karena kolom tersebut bertipe string yang tidak bisa di encode",
                    "Karena jumlah barisnya lebih sedikit dibanding kolom `tenure_months`",
                    "Karena kolom tersebut menyebabkan model gagal dijalankan oleh Scikit Learn",
                ],
                "correctIndex": 0,
                "explanation": "Informasi alasan pembatalan tidak pernah ada sebelum kejadian churn; memakainya memberi skor CV palsu yang runtuh di produksi.",
            },
        ),
        (
            "pipeline",
            {
                "question": "Mengapa `ColumnTransformer` dan `Pipeline` di Scikit Learn menjadi standar wajib pada validasi silang (Cross Validation)?",
                "options": [
                    "Agar seluruh transformasi (imputasi, scaling, one hot encoding) di fit hanya pada fold latih di setiap iterasi CV",
                    "Agar model otomatis memilih hyperparameter terbaik tanpa perlu eksperimen",
                    "Agar dataset tidak perlu dibagi menjadi train dan test",
                    "Agar semua fitur kategorikal dihapus sebelum modeling",
                ],
                "correctIndex": 0,
                "explanation": "Pipeline memastikan tidak ada statistik dari fold validasi yang bocor ke tahap preprocessing saat `cross_val_score` berjalan.",
            },
        ),
        (
            "regresi",
            {
                "question": "Dibanding MAE, mengapa RMSE memberi hukuman lebih berat terhadap kesalahan prediksi yang besar?",
                "options": [
                    "Karena RMSE mengkuadratkan setiap galat sebelum dirata rata dan diakarkan",
                    "Karena RMSE selalu membuang 10 persen error terbesar",
                    "Karena RMSE hanya menghitung error pada nilai target negatif",
                    "Karena RMSE tidak memakai nilai prediksi model",
                ],
                "correctIndex": 0,
                "explanation": "Pengkuadratan residual membuat error ekstrem mendominasi nilai RMSE, sedangkan MAE memperlakukan semua besar galat secara linear.",
            },
        ),
        (
            "residual",
            {
                "question": "Jika plot residual terhadap nilai prediksi regresi membentuk pola melengkung jelas, apa indikasi utamanya?",
                "options": [
                    "Ada hubungan non linear atau fitur penting yang belum tertangkap oleh model linear",
                    "Model sudah mencapai kesempurnaan dan tidak perlu diubah",
                    "Jumlah data latih terlalu banyak",
                    "Metrik R2 pasti bernilai negatif",
                ],
                "correctIndex": 0,
                "explanation": "Residual model yang baik tersebar acak di sekitar nol; pola melengkung menandakan perlunya fitur polinomial, transformasi log, atau model non linear.",
            },
        ),
        (
            "klasifikasi",
            {
                "question": "Mengapa metrik Accuracy saja berbahaya pada kasus churn atau fraud yang kelas positifnya sangat jarang (imbalanced)?",
                "options": [
                    "Model bodoh yang menebak seluruh baris sebagai kelas mayoritas tetap meraih akurasi tinggi padahal gagal mendeteksi kelas positif",
                    "Accuracy tidak dapat dihitung apabila jumlah baris lebih dari 1.000",
                    "Accuracy hanya berlaku untuk algoritma regresi",
                    "Accuracy selalu lebih kecil dari PR AUC",
                ],
                "correctIndex": 0,
                "explanation": "Pada data imbalance, fokuslah pada PR AUC, Recall, Precision, F1, dan biaya bisnis FN versus FP.",
            },
        ),
        (
            "threshold",
            {
                "question": "Ketika biaya False Negative (kehilangan pelanggan churn) jauh lebih mahal daripada biaya False Positive (mengirim voucher promo), ke arah mana threshold keputusan biasanya digeser?",
                "options": [
                    "Diturunkan di bawah 0,5 agar lebih sensitif menangkap calon churn (Recall meningkat)",
                    "Dinaikkan mendekati 0,99 agar hampir tidak ada pelanggan yang diberi promo",
                    "Dikunci tetap pada 0,5 apapun struktur biayanya",
                    "Dihapus dan diganti prediksi acak",
                ],
                "correctIndex": 0,
                "explanation": "Menurunkan threshold meningkatkan Recall sehingga kasus mahal False Negative ditekan dan total biaya bisnis menurun.",
            },
        ),
        (
            "feature",
            {
                "question": "Bagaimana cara aman menerapkan Target Encoding pada kolom kategori berkardinalitas tinggi tanpa menyebabkan leakage?",
                "options": [
                    "Menghitung rata rata target hanya dari fold latih secara out of fold disertai smoothing seperti `target_encode_with_cv`",
                    "Menghitung rata rata target pada seluruh dataset sebelum split train dan test",
                    "Mengganti nilai kategori dengan label target asli baris tersebut",
                    "Menghapus kolom target sebelum menghitung rata rata",
                ],
                "correctIndex": 0,
                "explanation": "Target encoding di luar fold langsung membocorkan label validasi; out of fold dengan smoothing menjaga evaluasi CV tetap jujur.",
            },
        ),
        (
            "gbdt",
            {
                "question": "Apa ciri utama algoritma Gradient Boosted Decision Trees seperti LightGBM, XGBoost, dan CatBoost?",
                "options": [
                    "Membangun pohon secara berurutan di mana tiap pohon baru memperbaiki sisa kesalahan (gradien) ensemble sebelumnya",
                    "Melatih semua pohon secara terpisah tanpa saling memengaruhi lalu mengambil modus",
                    "Wajib menormalisasi semua fitur ke rentang 0 sampai 1 sebelum split pohon",
                    "Hanya dapat digunakan untuk data gambar RGB",
                ],
                "correctIndex": 0,
                "explanation": "Boosting menurunkan bias secara iteratif lewat pembaruan pohon demi pohon dengan learning rate terkendali.",
            },
        ),
        (
            "explainability",
            {
                "question": "Apa prinsip kerja Permutation Importance untuk mengukur pentingnya sebuah fitur?",
                "options": [
                    "Mengacak nilai satu kolom fitur pada data validasi lalu mengukur seberapa besar penurunan skor model",
                    "Menghitung jumlah karakter pada nama kolom fitur",
                    "Mengurutkan fitur berdasarkan korelasi dengan ID baris",
                    "Membuang seluruh data latih lalu menghitung rata rata target",
                ],
                "correctIndex": 0,
                "explanation": "Jika pengacakan sebuah kolom membuat skor validasi jatuh drastis, berarti model sangat bergantung pada informasi fitur tersebut.",
            },
        ),
        (
            "ensemble",
            {
                "question": "Mengapa menggabungkan (blend) prediksi OOF dari Logistic Regression, Random Forest, dan LightGBM sering lebih stabil daripada satu model saja?",
                "options": [
                    "Karena perbedaan karakter bias dan variance antar keluarga model saling menyeimbangkan kesalahan prediksi",
                    "Karena blending selalu mempercepat waktu training menjadi 10 kali lebih singkat",
                    "Karena blending menghapus kebutuhan cross validation",
                    "Karena semua bobot blend harus bernilai negatif",
                ],
                "correctIndex": 0,
                "explanation": "Keragaman error antar keluarga model menurunkan varians prediksi gabungan pada data baru.",
            },
        ),
        (
            "ara",
            {
                "question": "Sesuai panduan Strategi Lomba DS di `docs/04-strategi-ara-its-8.md`, mengapa peserta tidak boleh overfit mengejar Public Leaderboard?",
                "options": [
                    "Karena Public Leaderboard hanya melihat 30 persen data uji (bobot 15 persen), sedangkan Privat 45 persen dan Notebook 40 persen",
                    "Karena skor Public Leaderboard selalu bernilai nol",
                    "Karena peserta hanya boleh submit satu kali sepanjang lomba",
                    "Karena nilai akhir 100 persen ditentukan dari kecepatan eksekusi",
                ],
                "correctIndex": 0,
                "explanation": "Komposisi Lomba menilai Kaggle privat 45 persen, publik 15 persen, dan rubrik notebook 40 persen; kepercayaan utama harus pada Local CV yang stabil.",
            },
        ),
        (
            "clustering",
            {
                "question": "Mengapa standarisasi fitur (`StandardScaler`) penting sebelum menjalankan K Means Clustering?",
                "options": [
                    "Karena K Means memakai jarak Euclidean sehingga fitur berskala ribuan akan mendominasi fitur berskala satuan",
                    "Karena K Means hanya menerima angka bilangan bulat positif",
                    "Karena K Means otomatis memilih jumlah cluster K dari skala fitur",
                    "Karena standarisasi mengubah unsupervised learning menjadi supervised",
                ],
                "correctIndex": 0,
                "explanation": "Tanpa penyamaan skala, fitur dengan rentang besar menentukan hampir seluruh perhitungan jarak centroid.",
            },
        ),
        (
            "pca",
            {
                "question": "Apa tujuan utama komponen utama pertama (PC1) pada Principal Component Analysis (PCA)?",
                "options": [
                    "Menangkap arah proyeksi linear dengan varians data terbesar",
                    "Menghapus seluruh fitur numerik dan menyisakan teks saja",
                    "Menambah jumlah kolom menjadi dua kali lipat",
                    "Mengelompokkan data berdasarkan label target klasifikasi",
                ],
                "correctIndex": 0,
                "explanation": "PCA mencari sumbu ortogonal baru yang mempertahankan varians maksimum agar dimensi dapat direduksi dengan kehilangan informasi minimal.",
            },
        ),
        (
            "time series",
            {
                "question": "Mengapa `TimeSeriesSplit` atau Walk Forward Validation wajib dipakai pada forecasting deret waktu sebagai ganti KFold acak?",
                "options": [
                    "Karena KFold acak mengacak data masa depan masuk ke data latih sehingga merusak urutan kausal waktu",
                    "Karena `TimeSeriesSplit` tidak memerlukan kolom target",
                    "Karena KFold acak hanya bekerja pada data teks",
                    "Karena model deret waktu tidak memiliki error MAE",
                ],
                "correctIndex": 0,
                "explanation": "Pada deret waktu, model hanya boleh dilatih memakai masa lalu untuk memprediksi masa depan.",
            },
        ),
        (
            "nlp",
            {
                "question": "Apa arti bobot IDF (Inverse Document Frequency) yang tinggi pada representasi teks TF IDF?",
                "options": [
                    "Kata tersebut jarang muncul di keseluruhan dokumen sehingga lebih informatif membedakan topik atau kelas",
                    "Kata tersebut adalah stopword umum seperti 'dan' atau 'yang'",
                    "Kata tersebut muncul di semua dokumen tanpa kecuali",
                    "Kata tersebut selalu berupa angka tahun",
                ],
                "correctIndex": 0,
                "explanation": "TF IDF menaikkan bobot kata khas yang sering muncul di dokumen tertentu tetapi jarang tersebar di seluruh korpus.",
            },
        ),
        (
            "deep learning",
            {
                "question": "Mengapa jaringan neural MLP membutuhkan fungsi aktivasi non linear seperti ReLU di antar lapisan tersembunyi?",
                "options": [
                    "Tanpa aktivasi non linear, tumpukan banyak lapisan linear tetap setara dengan satu transformasi linear tunggal",
                    "Agar seluruh bobot model berubah menjadi nol setelah satu epoch",
                    "Agar MLP tidak memerlukan algoritma backpropagation",
                    "Agar gambar input otomatis berubah menjadi tabel SQL",
                ],
                "correctIndex": 0,
                "explanation": "Non linearitas memungkinkan neural network mempelajari batas keputusan dan representasi kompleks.",
            },
        ),
        (
            "transformer",
            {
                "question": "Apa fungsi utama mekanisme Self Attention di dalam arsitektur Transformer?",
                "options": [
                    "Menghitung bobot relasi kontekstual antara setiap token dengan seluruh token lain secara paralel lewat Query, Key, dan Value",
                    "Membaca kalimat kata demi kata secara sekuensial tanpa paralelisme",
                    "Menghapus seluruh tanda baca sebelum tokenisasi",
                    "Mengganti matriks bobot menjadi aturan if else statis",
                ],
                "correctIndex": 0,
                "explanation": "Scaled Dot Product Attention memungkinkan ketergantungan jarak jauh ditangkap langsung secara paralel.",
            },
        ),
        (
            "rag",
            {
                "question": "Faktor apa yang paling menentukan kualitas jawaban pada sistem Retrieval Augmented Generation (RAG)?",
                "options": [
                    "Kualitas chunking dan akurasi tahap retrieval agar konteks yang dipasok ke LLM benar benar relevan dan faktual",
                    "Memakai temperature setinggi mungkin agar jawaban sangat acak",
                    "Menghapus seluruh rujukan sumber dari prompt",
                    "Mengirim seluruh database mentah tanpa penyaringan",
                ],
                "correctIndex": 0,
                "explanation": "Jika retriever gagal mengambil dokumen yang tepat, model bahasa terbaik pun berisiko memberi jawaban salah atau halusinasi.",
            },
        ),
        (
            "cv",
            {
                "question": "Mengapa split train, validation, dan test pada Computer Vision wajib dilakukan pada level gambar utuh atau pasien (bukan patch acak)?",
                "options": [
                    "Agar potongan dari gambar yang sama tidak bocor ke data uji sehingga evaluasi tetap jujur",
                    "Agar ukuran piksel gambar otomatis naik dua kali lipat",
                    "Agar augmentasi dapat diterapkan pada data test juga",
                    "Agar metrik Dice tidak perlu dihitung",
                ],
                "correctIndex": 0,
                "explanation": "Split pada level entitas/gambar mencegah kebocoran fitur spasial antar split, dan augmentasi hanya diterapkan pada data latih.",
            },
        ),
        (
            "mlops",
            {
                "question": "Apa peran Population Stability Index (PSI) setelah model Machine Learning dideploy ke produksi?",
                "options": [
                    "Mendeteksi pergeseran distribusi fitur atau skor prediksi (drift) antara data latih dan data produksi terbaru",
                    "Menghitung jumlah container Docker yang aktif",
                    "Mempercepat konversi CSV ke JSON",
                    "Menggantikan seluruh unit test `pytest`",
                ],
                "correctIndex": 0,
                "explanation": "PSI di atas 0,25 menandakan drift distribusi signifikan yang menjadi sinyal kuat untuk evaluasi ulang atau retraining model.",
            },
        ),
        (
            "interview",
            {
                "question": "Dalam struktur jawaban STAR saat wawancara Data Science, huruf R mewakili elemen apa?",
                "options": [
                    "Result: angka dampak bisnis atau metrik terukur serta pelajaran dari tindakan yang diambil",
                    "Random: pemilihan acak pertanyaan oleh pewawancara",
                    "Regression: kewajiban selalu memakai regresi linear",
                    "Repository: jumlah bintang pada akun GitHub",
                ],
                "correctIndex": 0,
                "explanation": "STAR (Situation, Task, Action, Result) menekankan hasil kuantitatif yang konkret agar cerita proyek meyakinkan.",
            },
        ),
    ]


def _pick_domain_questions(text_blob: str, bank: list[tuple[str, dict]], count: int, seed_offset: int) -> list[dict]:
    low = text_blob.lower()
    matched = []
    for kw, q in bank:
        if kw in low:
            matched.append(q)
    # Lengkapi dengan soal relevan yang belum terpilih secara deterministik
    if len(matched) < count:
        for idx in range(len(bank)):
            cand = bank[(idx + seed_offset) % len(bank)][1]
            if cand not in matched:
                matched.append(cand)
            if len(matched) >= count:
                break
    return matched[:count]


def build_meeting_quizzes() -> int:
    out_dir = SHARED / "quizzes" / "meetings"
    out_dir.mkdir(parents=True, exist_ok=True)
    bank = _topic_question_bank()
    kur_dir = ROOT / "kurikulum"
    meetings = sorted(kur_dir.glob("minggu-*/README.md"))
    total_q = 0

    all_deliverables = []
    parsed_list = [_parse_meeting(p) for p in meetings]
    for m in parsed_list:
        all_deliverables.append(m["deliverable"])

    for idx, m in enumerate(parsed_list):
        # 2 soal spesifik metadata & rincian minggu ini + 3 soal konsep teknis dari topik minggu ini
        distractor_delivs = [
            all_deliverables[(idx + 7) % len(all_deliverables)],
            all_deliverables[(idx + 17) % len(all_deliverables)],
            all_deliverables[(idx + 29) % len(all_deliverables)],
        ]
        # Pastikan distraktor unik
        opts_deliv = [m["deliverable"]]
        for d in distractor_delivs:
            if d not in opts_deliv:
                opts_deliv.append(d)
        while len(opts_deliv) < 4:
            opts_deliv.append(f"Ringkasan latihan tambahan modul {len(opts_deliv) + 1}")
        rot = idx % 4
        rotated_deliv = opts_deliv[rot:] + opts_deliv[:rot]
        correct_deliv = rotated_deliv.index(m["deliverable"])

        q1 = {
            "id": f"m{m['num']:02d}-q1",
            "question": _clean_prose(f"Pada Minggu {m['num']:02d} ({m['tema']}), apakah deliverable wajib yang harus diselesaikan di akhir pertemuan?"),
            "options": [_clean_prose(o) for o in rotated_deliv],
            "correctIndex": correct_deliv,
            "explanation": _clean_prose(f"Sesuai `kurikulum/{m['slug']}/README.md`, deliverable wajib Minggu {m['num']:02d} adalah: {m['deliverable']}."),
            "reference": f"kurikulum/{m['slug']}/README.md",
        }

        if m["rincian"]:
            focus_topic = m["rincian"][0]
            other_topics = [
                "Menginstal sistem operasi baru sebelum menjalankan script Python",
                "Menghapus seluruh data validasi agar skor latih mencapai 100 persen",
                "Mengganti semua evaluasi objektif dengan tebakan manual tanpa metrik",
            ]
            opts_t = [focus_topic] + other_topics
            rot2 = (idx + 1) % 4
            rot_opts_t = opts_t[rot2:] + opts_t[:rot2]
            q2 = {
                "id": f"m{m['num']:02d}-q2",
                "question": _clean_prose(f"Manakah bahasan inti yang termasuk dalam rincian pembelajaran Minggu {m['num']:02d} ({m['tema']})?"),
                "options": [_clean_prose(o) for o in rot_opts_t],
                "correctIndex": rot_opts_t.index(focus_topic),
                "explanation": _clean_prose(f"Topik tersebut tercatat langsung pada daftar Rincian Pembahasan Minggu {m['num']:02d} dan wajib dipahami dalam empat lapis (definisi, analogi, fungsi, contoh)."),
                "reference": f"kurikulum/{m['slug']}/README.md",
            }
        else:
            q2 = {
                "id": f"m{m['num']:02d}-q2",
                "question": _clean_prose(f"Apa pendekatan penjelasan empat lapis yang wajib diterapkan saat mempelajari Minggu {m['num']:02d} ({m['tema']})?"),
                "options": [
                    "Definisi, analogi, fungsi dan kegunaan, lalu contoh kode beserta kesalahan umum",
                    "Hanya menyalin kode tanpa menjalankan dan tanpa membaca output",
                    "Menghafal nama library saja tanpa eksperimen data",
                    "Langsung deploy ke produksi sebelum membuat baseline",
                ],
                "correctIndex": 0,
                "explanation": "Setiap topik kurikulum wajib dipahami dalam empat lapis agar konsep kuat dan tahan uji saat menghadapi dataset baru.",
                "reference": f"kurikulum/{m['slug']}/README.md",
            }

        blob = " ".join([m["slug"], m["tema"], " ".join(m["rincian"]), " ".join(m["notebooks"]), " ".join(m["bacaan"])])
        tech_qs = _pick_domain_questions(blob, bank, 3, seed_offset=idx * 3)
        questions = [q1, q2]
        for j, tq in enumerate(tech_qs, start=3):
            questions.append(
                {
                    "id": f"m{m['num']:02d}-q{j}",
                    "question": _clean_prose(tq["question"]),
                    "options": [_clean_prose(o) for o in tq["options"]],
                    "correctIndex": tq["correctIndex"],
                    "explanation": _clean_prose(tq["explanation"]),
                    "reference": f"kurikulum/{m['slug']}/README.md",
                }
            )

        payload = {
            "slug": m["slug"],
            "meetingNumber": m["num"],
            "title": _clean_prose(m["title"]),
            "tema": _clean_prose(m["tema"]),
            "questions": questions,
        }
        (out_dir / f"{m['slug']}.json").write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")
        total_q += len(questions)
    return total_q


def build_notebook_quizzes() -> int:
    out_dir = SHARED / "quizzes" / "notebooks"
    out_dir.mkdir(parents=True, exist_ok=True)
    bank = _topic_question_bank()
    nb_root = ROOT / "notebooks"
    nbs = sorted(nb_root.rglob("*.ipynb"))
    total_q = 0

    for idx, nb_path in enumerate(nbs):
        rel = nb_path.relative_to(nb_root).as_posix()
        quiz_key = rel.replace("/", "__").replace(".ipynb", "")
        nb = json.loads(nb_path.read_text(encoding="utf-8"))
        md_text = "\n".join("".join(c.get("source", [])) for c in nb["cells"] if c["cell_type"] == "markdown")
        code_text = "\n".join("".join(c.get("source", [])) for c in nb["cells"] if c["cell_type"] == "code")
        first_line = next((l.lstrip("# ").strip() for l in md_text.splitlines() if l.startswith("# ")), quiz_key)

        # Ekstrak istilah dari Kamus Istilah di notebook jika ada
        term_matches = re.findall(r"^\|\s*`([^`]+)`\s*\|\s*([^|]+)\|", md_text, flags=re.M)
        if term_matches:
            term, meaning = term_matches[0][0].strip(), term_matches[0][1].strip()
            distractors = [
                "Proses menghapus seluruh file dataset dari folder lokal sebelum analisis",
                "Konfigurasi tema warna editor tanpa pengaruh ke hasil komputasi",
                "Perintah mematikan kernel Python setiap kali sel selesai dieksekusi",
            ]
            opts = [meaning] + distractors
            rot = idx % 4
            rot_opts = opts[rot:] + opts[:rot]
            q1 = {
                "id": f"nb-{idx:02d}-q1",
                "question": _clean_prose(f"Pada kamus istilah notebook `{rel}`, apa arti singkat dari istilah `{term}`?"),
                "options": [_clean_prose(o) for o in rot_opts],
                "correctIndex": rot_opts.index(meaning),
                "explanation": _clean_prose(f"Dalam tabel Kamus Istilah notebook `{rel}`, `{term}` berarti: {meaning}."),
                "reference": f"notebooks/{rel}",
            }
        else:
            q1 = {
                "id": f"nb-{idx:02d}-q1",
                "question": _clean_prose(f"Mengapa cell pertama (bootstrap) di notebook `{rel}` memanggil `find_root()` dan menambahkan `ROOT` ke `sys.path`?"),
                "options": [
                    "Agar modul helper `src/` dan folder `data/` selalu ditemukan secara portabel dari folder mana pun",
                    "Agar notebook dapat berjalan tanpa instalasi Python",
                    "Agar semua grafik disembunyikan dari layar",
                    "Agar file CSV diubah menjadi file audio",
                ],
                "correctIndex": 0,
                "explanation": "Cell bootstrap menjamin notebook bebas path absolut dan selalu bisa mengimpor modul `src` serta membaca aset proyek.",
                "reference": f"notebooks/{rel}",
            }

        if len(term_matches) >= 2:
            t2, m2 = term_matches[1][0].strip(), term_matches[1][1].strip()
            opts2 = [
                m2,
                "Algoritma kompresi gambar khusus untuk file video mentah",
                "Kunci autentikasi akun cloud yang wajib ditulis di dalam kode",
                "Prosedur mengacak label target uji secara sembarangan",
            ]
            rot2 = (idx + 2) % 4
            rot_opts2 = opts2[rot2:] + opts2[:rot2]
            q2 = {
                "id": f"nb-{idx:02d}-q2",
                "question": _clean_prose(f"Masih dari notebook `{rel}`, bagaimana definisi tepat untuk istilah `{t2}`?"),
                "options": [_clean_prose(o) for o in rot_opts2],
                "correctIndex": rot_opts2.index(m2),
                "explanation": _clean_prose(f"Di notebook `{rel}`, `{t2}` didefinisikan sebagai: {m2}."),
                "reference": f"notebooks/{rel}",
            }
        else:
            q2 = {
                "id": f"nb-{idx:02d}-q2",
                "question": _clean_prose(f"Prinsip verifikasi utama sebelum menyelesaikan praktik di notebook `{rel}` adalah apa?"),
                "options": [
                    "Menjalankan Restart and Run All dari awal sampai akhir tanpa error serta memahami tiap baris kode",
                    "Hanya menjalankan cell terakhir tanpa menjalankan cell bootstrap",
                    "Menyalin output teks tanpa pernah mengeksekusi kode",
                    "Menghapus seluruh sel markdown penjelasan",
                ],
                "correctIndex": 0,
                "explanation": "Restart and Run All memastikan urutan state bersih, tidak ada variabel yatim, dan hasil benar benar reproducible.",
                "reference": f"notebooks/{rel}",
            }

        tech_qs = _pick_domain_questions(rel + " " + md_text[:1500] + " " + code_text[:1000], bank, 3, seed_offset=idx * 5 + 1)
        questions = [q1, q2]
        for j, tq in enumerate(tech_qs, start=3):
            questions.append(
                {
                    "id": f"nb-{idx:02d}-q{j}",
                    "question": _clean_prose(tq["question"]),
                    "options": [_clean_prose(o) for o in tq["options"]],
                    "correctIndex": tq["correctIndex"],
                    "explanation": _clean_prose(tq["explanation"]),
                    "reference": f"notebooks/{rel}",
                }
            )

        payload = {
            "notebookPath": f"notebooks/{rel}",
            "quizKey": quiz_key,
            "title": _clean_prose(first_line),
            "questions": questions,
        }
        (out_dir / f"{quiz_key}.json").write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")
        total_q += len(questions)
    return total_q


def build_mastery_quizzes() -> int:
    out_dir = SHARED / "quizzes" / "mastery"
    out_dir.mkdir(parents=True, exist_ok=True)
    phases = {
        "fase-14": [
            ("Mengapa Automatic Mixed Precision (FP16/BF16) sangat berguna saat melatih neural network di GPU RTX 4050 berkapasitas 6 GB VRAM?", ["Mempercepat perkalian matriks di Tensor Core sekaligus memangkas pemakaian memori aktivasi", "Menghapus kebutuhan fungsi loss", "Menghilangkan seluruh parameter model", "Mengubah PyTorch menjadi SQLite"], 0, "AMP memanfaatkan Tensor Core 16 bit sambil menjaga master weight tetap stabil di 32 bit."),
            ("Apa kegunaan teknik Gradient Accumulation pada GPU dengan VRAM terbatas?", ["Mensimulasikan ukuran batch besar dengan mengakumulasi gradien beberapa micro batch sebelum memanggil optimizer.step()", "Menghapus gradien setiap 10 epoch", "Menggandakan jumlah lapisan konvolusi otomatis", "Mematikan backpropagation pada lapisan awal"], 0, "Gradient accumulation menjaga kestabilan pembaruan batch besar tanpa terkena Out of Memory."),
            ("Langkah debugging paling cepat untuk memastikan arsitektur dan training loop PyTorch tidak mengandung bug adalah apa?", ["Menguji apakah model mampu overfit sempurna pada satu batch kecil terlebih dahulu", "Langsung melatih selama 100 epoch di seluruh dataset", "Menurunkan learning rate menjadi 0", "Menghapus fungsi aktivasi non linear"], 0, "Jika model gagal menurunkan loss mendekati nol pada satu batch kecil, hampir pasti ada bug di loss, label, atau optimizer."),
            ("Apa tujuan utama memanggil `optimizer.zero_grad()` sebelum `loss.backward()` pada setiap langkah pelatihan PyTorch?", ["Mengosongkan akumulasi gradien dari iterasi sebelumnya agar tidak menumpuk keliru", "Menghapus seluruh bobot model menjadi nol", "Memindahkan tensor dari GPU ke CPU", "Menyimpan checkpoint ke disk"], 0, "PyTorch secara bawaan menjumlahkan gradien baru ke `.grad` lama sehingga wajib di nol kan tiap langkah."),
            ("Kombinasi optimizer dan scheduler mana yang menjadi standar modern pada pelatihan Deep Learning?", ["AdamW (decoupled weight decay) dipadukan dengan Linear Warmup dan Cosine Annealing", "SGD tanpa learning rate", "K Means dengan Silhouette", "OLS tanpa regularisasi"], 0, "AdamW memisahkan weight decay dari adaptasi momen, sementara warmup dan cosine menjaga stabilitas awal dan konvergensi halus."),
        ],
        "fase-15": [
            ("Apa terobosan utama arsitektur ResNet (`y = F(x) + x`) pada Computer Vision dalam?", ["Skip connection menyediakan jalur langsung bagi aliran gradien sehingga jaringan sangat dalam tidak mengalami vanishing gradient", "Menghapus seluruh operasi konvolusi", "Mengurangi resolusi gambar menjadi 1x1 sejak awal", "Mengganti citra RGB menjadi teks BPE"], 0, "Residual connection memungkinkan pelatihan puluhan hingga ratusan lapisan dengan konvergensi jauh lebih stabil."),
            ("Bagaimana Vision Transformer (ViT) memproses sebuah gambar masukan?", ["Memecah gambar menjadi grid patch tetap, memproyeksikannya menjadi token embedding, lalu memprosesnya dengan Transformer Encoder", "Membaca satu piksel per detik dengan RNN", "Mengubah gambar menjadi file CSV mentah", "Hanya menghitung histogram warna rata rata"], 0, "Patch embedding memungkinkan mekanisme Self Attention global diterapkan langsung pada citra."),
            ("Apa peran Non Maximum Suppression (NMS) pada tahap akhir deteksi objek seperti YOLO?", ["Membuang kotak deteksi duplikat yang saling tumpang tindih tinggi (IoU besar) di objek yang sama dan mempertahankan skor tertinggi", "Menambah kontras gambar dengan CLAHE", "Menghitung loss cross entropy klasifikasi teks", "Mengompres bobot model ke ONNX"], 0, "NMS membersihkan banyak bounding box kandidat yang menunjuk satu objek yang sama."),
            ("Metrik manakah yang paling lazim untuk mengevaluasi tumpang tindih mask piksel pada segmentasi semantik seperti U Net?", ["Dice Score dan IoU (Jaccard Index)", "MAE dan R2", "Perplexity", "BLEU Score"], 0, "Dice dan IoU mengukur irisan dibandingkan gabungan area piksel sehingga tahan terhadap dominasi background."),
            ("Pada Diffusion Models, apa yang dipelajari oleh jaringan U Net atau DiT selama pelatihan?", ["Memprediksi noise (atau velocity) yang ditambahkan pada langkah t untuk membalik proses degradasi menjadi citra bersih", "Menghafal nama file gambar", "Mengelompokkan piksel dengan K Means", "Menjalankan query SQL pada gambar"], 0, "Proses reverse denoising iteratif mengubah noise Gaussian murni menjadi citra baru yang tajam."),
        ],
        "fase-16": [
            ("Mengapa Grouped Query Attention (GQA) banyak menggantikan Multi Head Attention standar di LLM modern seperti Llama 3 dan Qwen?", ["Beberapa head Query berbagi satu head Key dan Value sehingga ukuran KV Cache menyusut drastis tanpa mengorbankan kualitas", "GQA menghapus matriks Query sepenuhnya", "GQA hanya berjalan pada CPU", "GQA memaksa panjang konteks maksimal 32 token"], 0, "Berbagi Key dan Value memangkas bottleneck bandwidth memori KV Cache saat inferensi panjang."),
            ("Apa keunggulan Rotary Positional Embedding (RoPE) dibanding positional encoding sinusoidal penjumlahan klasik?", ["Menyandikan posisi relatif melalui rotasi vektor Query dan Key sehingga generalisasi panjang konteks lebih baik", "Menghapus kebutuhan tokenisasi", "Menghitung rata rata seluruh token menjadi satu angka", "Hanya berlaku untuk model encoder saja"], 0, "Hasil dot product Q dan K setelah rotasi RoPE bergantung langsung pada selisih posisi relatif kedua token."),
            ("Mengapa KV Cache wajib dipakai saat decoding autoregresif token demi token pada LLM?", ["Menyimpan hasil proyeksi Key dan Value token sebelumnya sehingga tidak dihitung ulang berulang kali dari kompleksitas kuadratik", "Menyimpan seluruh dataset latih di RAM", "Memperbesar ukuran bobot model 10 kali", "Menghapus perhatian kausal (causal mask)"], 0, "KV Cache mengubah biaya generasi per token baru dari O(N^2) menjadi O(N) dengan menukar memori GPU."),
            ("Menurut Chinchilla Scaling Laws, kesalahan umum pada pelatihan LLM generasi lama adalah apa?", ["Memperbesar jumlah parameter model secara berlebihan sementara jumlah token latih terlalu sedikit (undertrained)", "Memakai terlalu banyak token bersih pada model kecil", "Menggunakan RMSNorm di sebelum attention", "Menggunakan BPE tokenizer"], 0, "Chinchilla menunjukkan jumlah parameter dan jumlah token latih sebaiknya diskalakan seimbang untuk anggaran komputasi tertentu."),
            ("Bagaimana FlashAttention mempercepat perhitungan Attention tanpa aproksimasi hasil?", ["Melakukan tiling blok Q, K, V di dalam SRAM on chip GPU yang super cepat sehingga tidak menulis matriks perhatian N x N penuh ke HBM", "Membuang separuh token secara acak", "Mengganti softmax dengan nilai maksimum saja", "Menjalankan seluruh perhitungan di disk SSD"], 0, "FlashAttention bersifat IO aware dan menghasilkan keluaran eksak dengan konsumsi memori linear terhadap panjang sekuens."),
        ],
        "fase-17": [
            ("Bagaimana cara kerja LoRA (Low Rank Adaptation) dalam menghemat VRAM saat fine tuning LLM?", ["Membekukan bobot dasar W dan hanya melatih dua matriks kecil berperingkat rendah A dan B sehingga perubahan delta W = B A", "Melatih ulang 100 persen bobot model dalam presisi float64", "Menghapus separuh lapisan Transformer", "Mengganti seluruh kosakata tokenizer"], 0, "Jumlah parameter terlatih turun di bawah 1 sampai 2 persen sehingga fine tuning bisa dilakukan pada GPU konsumen."),
            ("Pada QLoRA, inovasi apa yang ditambahkan di atas LoRA agar model puluhan miliar parameter muat di satu GPU?", ["Mengkuantisasi bobot dasar beku ke 4 bit NormalFloat (NF4) dengan double quantization sementara adapter LoRA tetap dilatih di BF16", "Memindahkan seluruh model ke file CSV", "Menghapus fungsi softmax", "Menjalankan fine tuning hanya pada 1 contoh data"], 0, "NF4 mengoptimalkan representasi 4 bit untuk bobot berdistribusi normal dan menghemat VRAM secara dramatis."),
            ("Apa keunggulan utama DPO (Direct Preference Optimization) dibandingkan RLHF PPO klasik?", ["Mengoptimalkan preferensi pasangan jawaban terpilih versus ditolak secara langsung lewat loss klasifikasi tanpa melatih reward model terpisah", "Tidak memerlukan data preferensi sama sekali", "Hanya dapat dipakai pada model regresi linear", "Menghapus tahap SFT sepenuhnya"], 0, "DPO jauh lebih stabil dan hemat memori dibanding memelihara empat model sekaligus pada PPO klasik."),
            ("Bagaimana GRPO (Group Relative Policy Optimization) melatih kemampuan penalaran (reasoning) seperti gaya DeepSeek R1?", ["Mengambil sampel satu grup jawaban per prompt, memberi reward terverifikasi (RLVR), lalu membandingkan keunggulan relatif di dalam grup tanpa jaringan critic terpisah", "Menghafal jawaban pilihan ganda tanpa rantai pikir", "Menghapus fungsi reward", "Mengganti LLM dengan Decision Tree"], 0, "Baseline rata rata grup menghilangkan kebutuhan model value/critic raksasa dan sangat cocok untuk tugas berverifikasi objektif seperti kode dan matematika."),
            ("Saat melakukan Supervised Fine Tuning (SFT) pada format chat, bagian token manakah yang biasanya diberi label abaikan (`-100`) pada fungsi loss?", ["Token prompt sistem dan pertanyaan pengguna agar model fokus belajar memprediksi token jawaban asisten", "Seluruh token jawaban asisten", "Hanya tanda titik di akhir kalimat", "Tidak ada bagian yang dibedakan"], 0, "Masking loss pada prompt mencegah model membuang kapasitas untuk menghafal format pertanyaan pengguna."),
        ],
        "fase-18": [
            ("Mengapa Hybrid Search (BM25 digabung Dense Vector lewat RRF) umumnya lebih unggul dibanding pencarian vektor semantik saja?", ["BM25 presisi menangkap kata kunci eksak, kode fungsi, dan nomor ID, sedangkan dense embedding menangkap makna sinonim", "Hybrid Search selalu mengabaikan makna kalimat", "BM25 membutuhkan GPU 80 GB VRAM", "RRF hanya bekerja pada satu dokumen saja"], 0, "Kombinasi leksikal dan semantik menutup kelemahan masing masing metode pencarian."),
            ("Bagaimana prinsip Reciprocal Rank Fusion (RRF) menggabungkan daftar peringkat dari BM25 dan Dense Retrieval?", ["Menjumlahkan skor `1 / (k + rank)` dari tiap retriever tanpa perlu menyamakan skala skor mentah kedua sistem", "Mengalikan seluruh vektor dengan nol", "Mengambil hasil dari sistem kedua saja", "Mengurutkan dokumen berdasarkan panjang abjad judul"], 0, "RRF sederhana, tahan perbedaan distribusi skor, dan sangat efektif di produksi."),
            ("Apa perbedaan arsitektur retrieval dua tahap antara Bi Encoder dan Cross Encoder Reranker?", ["Bi Encoder menyandikan query dan dokumen terpisah agar super cepat untuk kandidat awal, sedangkan Cross Encoder membaca pasangan query dan dokumen bersama untuk peringkat akhir paling akurat", "Cross Encoder lebih cepat untuk 10 juta dokumen sekaligus", "Bi Encoder tidak menghasilkan vektor", "Keduanya memiliki kecepatan dan akurasi identik"], 0, "Pola retrieve lalu rerank memberi kompromi terbaik antara latensi milidetik dan presisi top K."),
            ("Pada evaluasi RAG ala RAGAS, apa yang diukur oleh metrik Faithfulness?", ["Sejauh mana klaim dalam jawaban yang dihasilkan benar benar didukung oleh konteks hasil retrieval tanpa halusinasi", "Kecepatan internet saat memanggil API", "Jumlah karakter rata rata per paragraf", "Persentase kata berbahasa Inggris"], 0, "Faithfulness memastikan jawaban tetap membumi pada dokumen sumber yang diambil."),
            ("Apa tujuan strategi Parent Child Chunking pada sistem RAG?", ["Melakukan pencarian memakai potongan kecil agar pencocokan presisi, lalu mengirimkan blok induk yang lebih utuh ke LLM agar konteks tidak terpotong", "Menghapus seluruh judul bab dari dokumen", "Memecah satu kata menjadi potongan huruf", "Menyimpan dokumen tanpa metadata sumber"], 0, "Pendekatan ini mengatasi dilema chunk terlalu kecil (miskin konteks) versus terlalu besar (pencarian kabur)."),
        ],
        "fase-19": [
            ("Apa siklus inti pola arsitektur agen ReAct (Reason and Act)?", ["Model bernalar tentang langkah berikutnya, memanggil alat eksternal (tool), mengamati keluaran alat, lalu mengulang sampai tugas selesai", "Model langsung menjawab sekali jalan tanpa pernah memakai alat", "Model melatih ulang bobotnya di setiap pertanyaan", "Model hanya menerjemahkan bahasa"], 0, "Loop observasi nyata membuat agen mampu memverifikasi data dan memperbaiki kesalahan secara mandiri."),
            ("Apa perbedaan khas pendekatan Code Agents (seperti pada `huggingface/smolagents`) dibanding pemanggilan tool berbasis JSON standar?", ["Agen menulis blok kode Python ringkas untuk memanggil dan menggabungkan beberapa fungsi sekaligus dalam satu langkah", "Code Agents tidak dapat menggunakan variabel", "Code Agents hanya boleh menulis HTML", "Code Agents tidak memerlukan sandbox keamanan"], 0, "Ekspresi kode lebih ringkas untuk komposisi logika, perulangan, dan manipulasi data dibanding banyak panggilan JSON terpisah."),
            ("Apa fungsi utama Model Context Protocol (MCP) dalam ekosistem agen AI modern?", ["Menyediakan protokol standar terbuka untuk menghubungkan model AI ke berbagai sumber data, alat, dan layanan eksternal secara konsisten", "Menggantikan bahasa pemrograman Python", "Melatih model difusi gambar", "Mengompres file CSV menjadi gambar PNG"], 0, "MCP bertindak seperti port USB C universal antara aplikasi AI dan tool atau database."),
            ("Guardrail keamanan paling krusial ketika agen AI diizinkan mengeksekusi kode atau query database adalah apa?", ["Sandboxing terisolasi, akses read only atau izin minimal, batas maksimum iterasi/timeout, dan validasi input", "Memberikan akses root penuh tanpa batas waktu", "Menyimpan seluruh password produksi di prompt sistem", "Mematikan pencatatan log aktivitas agen"], 0, "Prinsip least privilege dan batas iterasi mencegah kerusakan tidak disengaja maupun prompt injection."),
            ("Mengapa workflow graf stateful (seperti LangGraph) berguna untuk sistem multi agent di produksi?", ["Memungkinkan alur bercabang, retry terkontrol, checkpoint state, dan jeda persetujuan manusia (human in the loop) secara deterministik", "Menghapus kebutuhan evaluasi akhir", "Memaksa seluruh agen selalu berbicara serentak tanpa aturan", "Menghilangkan seluruh tipe data state"], 0, "Kontrol transisi state yang eksplisit membuat agen kompleks jauh lebih mudah di debug dan diuji."),
        ],
        "fase-20": [
            ("Masalah apa yang dipecahkan oleh PagedAttention di dalam engine serving `vLLM`?", ["Fragmentasi memori KV Cache di VRAM GPU dengan membagi cache menjadi blok halaman non kontigu ala memori virtual sistem operasi", "Keterlambatan pembacaan file CSV dari flashdisk", "Kurangnya jumlah layer pada MLP", "Kesalahan ejaan pada dokumentasi API"], 0, "PagedAttention menekan pemborosan VRAM KV Cache drastis sehingga throughput serving naik berlipat ganda."),
            ("Bagaimana Continuous Batching meningkatkan efisiensi server LLM dibanding static batching?", ["Permintaan baru langsung masuk menggantikan permintaan yang sudah selesai menghasilkan token EOS tanpa menunggu seluruh batch selesai", "Menunggu 1 jam penuh sebelum memproses seluruh antrean", "Memproses hanya satu pengguna per GPU", "Memotong jawaban semua pengguna pada 5 token"], 0, "Continuous batching menjaga utilisasi komputasi GPU tetap tinggi di bawah panjang jawaban yang beragam."),
            ("Apa tujuan utama quantization pasca latih seperti AWQ, GPTQ, atau GGUF 4 bit?", ["Memperkecil kebutuhan VRAM dan mempercepat bandwidth memori inferensi dengan penurunan kualitas akurasi yang sangat kecil", "Menambah jumlah parameter model dua kali lipat", "Mengubah model klasifikasi menjadi database relasional", "Menghilangkan kebutuhan GPU selamanya"], 0, "Inferensi token LLM umumnya terhambat bandwidth memori sehingga bobot 4 bit mempercepat generasi secara nyata."),
            ("Dalam desain sistem ML produksi, apa fungsi pola Shadow Deployment sebelum peluncuran penuh?", ["Mengirim salinan trafik produksi nyata ke model baru di latar belakang untuk membandingkan latensi dan kualitas prediksi tanpa berdampak ke pengguna", "Mematikan model lama langsung tanpa pengujian", "Menyembunyikan seluruh metrik error dari tim engineering", "Menjalankan model hanya saat malam hari"], 0, "Shadow mode mengungkap bug skema, lonjakan latensi, dan pergeseran skor secara aman sebelum live."),
            ("Pada Reinforcement Learning (seperti PPO di CleanRL), apa peran fungsi Reward dan Policy?", ["Policy memilih aksi berdasarkan state lingkungan, sedangkan Reward memberi sinyal umpan balik numerik untuk memaksimalkan total imbalan kumulatif jangka panjang", "Reward adalah jumlah baris CSV dan Policy adalah warna grafik", "Policy hanya berlaku pada unsupervised clustering", "Reward selalu bernilai konstan nol"], 0, "Agen RL belajar memetakan state ke aksi yang memaksimalkan expected discounted return."),
        ],
    }
    total_q = 0
    for phase_id, items in phases.items():
        qs = []
        for i, (q_txt, opts, ans, exp) in enumerate(items, start=1):
            qs.append(
                {
                    "id": f"{phase_id}-q{i}",
                    "question": _clean_prose(q_txt),
                    "options": [_clean_prose(o) for o in opts],
                    "correctIndex": ans,
                    "explanation": _clean_prose(exp),
                    "reference": f"ai-ml-mastery/{phase_id}",
                }
            )
        payload = {"phaseId": phase_id, "questions": qs}
        (out_dir / f"{phase_id}.json").write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")
        total_q += len(qs)
    return total_q


def _make_nb(title: str, intro: str, cells_spec: list[tuple[str, str]]) -> dict:
    cells = [
        {
            "cell_type": "markdown",
            "id": "intro-00",
            "metadata": {},
            "source": [f"# {title}\n\n{intro}\n"],
        },
        {
            "cell_type": "code",
            "execution_count": None,
            "id": "boot-00",
            "metadata": {},
            "outputs": [],
            "source": [
                "import os, sys\n"
                "from pathlib import Path\n\n"
                "os.environ.setdefault('MPLBACKEND', 'Agg')\n\n"
                "def find_root():\n"
                "    cur = Path.cwd().resolve()\n"
                "    for c in [cur, *cur.parents]:\n"
                "        if (c / 'requirements.txt').exists() and (c / 'data').exists():\n"
                "            return c\n"
                "    raise FileNotFoundError('Root belajar-data-science tidak ditemukan')\n\n"
                "ROOT = find_root()\n"
                "if str(ROOT) not in sys.path:\n"
                "    sys.path.insert(0, str(ROOT))\n"
                "print('ROOT:', ROOT)\n"
            ],
        },
    ]
    for idx, (md, code) in enumerate(cells_spec, start=1):
        cells.append({"cell_type": "markdown", "id": f"md-{idx:02d}", "metadata": {}, "source": [md + "\n"]})
        cells.append({"cell_type": "code", "execution_count": None, "id": f"code-{idx:02d}", "metadata": {}, "outputs": [], "source": [code + "\n"]})
    return {
        "cells": cells,
        "metadata": {
            "kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"},
            "language_info": {"name": "python", "version": "3.13"},
        },
        "nbformat": 4,
        "nbformat_minor": 5,
    }


def build_advanced_notebooks() -> int:
    out_dir = SHARED / "advanced-notebooks"
    out_dir.mkdir(parents=True, exist_ok=True)
    specs = [
        (
            "a01_xgboost_lightgbm_catboost_optuna_shap.ipynb",
            "Advanced 01: Benchmark XGBoost, LightGBM, CatBoost, Optuna, dan SHAP",
            "**Tujuan:** membandingkan tiga keluarga GBDT modern pada dataset nyata Kaggle Heart Failure, melakukan hyperparameter tuning dengan Optuna, blending OOF, dan interpretasi SHAP.",
            [
                (
                    "### 1. Memuat Dataset Kaggle Heart Failure dan Validasi CV 5 Fold",
                    "import pandas as pd, numpy as np\nfrom sklearn.model_selection import StratifiedKFold\nfrom sklearn.metrics import roc_auc_score\nfrom sklearn.pipeline import Pipeline\nfrom lightgbm import LGBMClassifier\nfrom xgboost import XGBClassifier\nfrom catboost import CatBoostClassifier\nfrom src.features import build_preprocessor\nfrom src.evaluation import oof_predict, blend_proba\n\ndf = pd.read_csv(ROOT / 'data' / 'kaggle' / 'heart_failure.csv')\nX = df.drop(columns=['HeartDisease'])\ny = df['HeartDisease']\nprint('Shape:', df.shape, '| Positif:', round(y.mean(), 3))\n\ncv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)\npre = build_preprocessor(X, scale_numeric=False)\n\nmodels = {\n    'LightGBM': LGBMClassifier(n_estimators=200, learning_rate=0.05, num_leaves=15, random_state=42, verbosity=-1),\n    'XGBoost': XGBClassifier(n_estimators=200, learning_rate=0.05, max_depth=4, tree_method='hist', eval_metric='logloss', random_state=42),\n    'CatBoost': CatBoostClassifier(iterations=250, depth=5, learning_rate=0.05, random_seed=42, verbose=0),\n}\noofs = {}\nfor name, m in models.items():\n    oof = oof_predict(Pipeline([('p', pre), ('m', m)]), X, y, cv)\n    oofs[name] = oof\n    print(f'{name:10s} | OOF ROC AUC: {roc_auc_score(y, oof):.4f}')\n\nblend = blend_proba(oofs['LightGBM'], oofs['XGBoost'], oofs['CatBoost'])\nprint('BLEND 3 GBDT | OOF ROC AUC:', round(roc_auc_score(y, blend), 4))",
                ),
                (
                    "### 2. Tuning Cepat dengan Optuna dan Explainability SHAP",
                    "import optuna, shap, matplotlib.pyplot as plt\noptuna.logging.set_verbosity(optuna.logging.WARNING)\n\npre_fit = build_preprocessor(X, scale_numeric=False)\nX_enc = pd.DataFrame(pre_fit.fit_transform(X), columns=pre_fit.get_feature_names_out())\n\ndef objective(trial):\n    params = {\n        'n_estimators': trial.suggest_int('n_estimators', 80, 260),\n        'max_depth': trial.suggest_int('max_depth', 3, 6),\n        'learning_rate': trial.suggest_float('learning_rate', 0.02, 0.15, log=True),\n        'subsample': trial.suggest_float('subsample', 0.7, 1.0),\n        'tree_method': 'hist',\n        'eval_metric': 'logloss',\n        'random_state': 42,\n    }\n    oof = oof_predict(XGBClassifier(**params), X_enc, y, cv)\n    return roc_auc_score(y, oof)\n\nstudy = optuna.create_study(direction='maximize', sampler=optuna.samplers.TPESampler(seed=42))\nstudy.optimize(objective, n_trials=8)\nprint('Best Optuna AUC:', round(study.best_value, 4), '| Params:', study.best_params)\n\nbest_xgb = XGBClassifier(**study.best_params, tree_method='hist', eval_metric='logloss', random_state=42).fit(X_enc, y)\nexplainer = shap.TreeExplainer(best_xgb)\nshap_vals = explainer.shap_values(X_enc.iloc[:150])\nmean_abs = pd.Series(np.abs(shap_vals).mean(axis=0), index=X_enc.columns).sort_values(ascending=False).head(8)\nax = mean_abs.iloc[::-1].plot(kind='barh', color='#0F766E', figsize=(7, 4))\nax.set_title('8 Fitur Terpenting Berdasarkan Mean |SHAP|')\nplt.tight_layout()\nplt.show()",
                ),
            ],
        ),
        (
            "a02_imbalanced_credit_stroke_calibration.ipynb",
            "Advanced 02: Imbalanced Classification, PR AUC, Kalibrasi, dan Biaya Keputusan",
            "**Tujuan:** menangani dataset imbalanced nyata Kaggle Stroke Prediction (~5 persen positif) dengan PR AUC, `scale_pos_weight`, kalibrasi probabilitas, dan optimasi threshold biaya.",
            [
                (
                    "### 1. Audit Imbalance dan Perbandingan Model Berbobot",
                    "import pandas as pd, numpy as np\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.calibration import CalibratedClassifierCV\nfrom sklearn.metrics import average_precision_score, roc_auc_score, brier_score_loss\nfrom lightgbm import LGBMClassifier\nfrom src.features import build_preprocessor\nfrom src.evaluation import best_threshold_by_cost\n\ndf = pd.read_csv(ROOT / 'data' / 'kaggle' / 'stroke_prediction.csv')\nX = df.drop(columns=[c for c in ['id', 'stroke'] if c in df.columns])\ny = df['stroke']\nprint('Positif rate:', round(y.mean() * 100, 2), '%')\n\nX_tr, X_va, y_tr, y_va = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)\npos_weight = (y_tr == 0).sum() / max((y_tr == 1).sum(), 1)\n\npipe = Pipeline([\n    ('pre', build_preprocessor(X_tr, scale_numeric=False)),\n    ('clf', LGBMClassifier(n_estimators=200, learning_rate=0.04, num_leaves=15, scale_pos_weight=pos_weight, random_state=42, verbosity=-1))\n])\npipe.fit(X_tr, y_tr)\np_raw = pipe.predict_proba(X_va)[:, 1]\n\ncal = CalibratedClassifierCV(pipe, method='sigmoid', cv=3).fit(X_tr, y_tr)\np_cal = cal.predict_proba(X_va)[:, 1]\n\nprint(f'Mentah -> ROC AUC: {roc_auc_score(y_va, p_raw):.4f} | PR AUC: {average_precision_score(y_va, p_raw):.4f} | Brier: {brier_score_loss(y_va, p_raw):.4f}')\nprint(f'Kalibr -> ROC AUC: {roc_auc_score(y_va, p_cal):.4f} | PR AUC: {average_precision_score(y_va, p_cal):.4f} | Brier: {brier_score_loss(y_va, p_cal):.4f}')\nbest, _ = best_threshold_by_cost(y_va, p_cal, cost_fn=1000, cost_fp=40)\nprint('Threshold optimal biaya klinis:', best)",
                ),
            ],
        ),
        (
            "a03_nlp_sentiment_airline_error_analysis.ipynb",
            "Advanced 03: NLP Sentimen Maskapai 3 Kelas dan Error Analysis Mendalam",
            "**Tujuan:** melatih pipeline klasifikasi sentimen 3 kelas (negatif, netral, positif) pada 14.640 tweet maskapai Kaggle, membandingkan model linear, dan menginspeksi kesalahan prediksi.",
            [
                (
                    "### 1. Pipeline TF IDF N Gram dan Evaluasi Macro F1",
                    "import pandas as pd\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.feature_extraction.text import TfidfVectorizer\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.svm import LinearSVC\nfrom sklearn.metrics import f1_score, classification_report\n\ndf = pd.read_csv(ROOT / 'data' / 'kaggle' / 'twitter_airline_sentiment.csv')[['text', 'airline_sentiment']].dropna()\nX_tr, X_va, y_tr, y_va = train_test_split(df['text'], df['airline_sentiment'], test_size=0.2, stratify=df['airline_sentiment'], random_state=42)\n\nfor name, clf in [('LogReg Balanced', LogisticRegression(max_iter=1000, class_weight='balanced')), ('LinearSVC', LinearSVC(class_weight='balanced'))]:\n    pipe = Pipeline([('tfidf', TfidfVectorizer(ngram_range=(1, 2), max_features=20000, sublinear_tf=True)), ('clf', clf)])\n    pipe.fit(X_tr, y_tr)\n    pred = pipe.predict(X_va)\n    print(f'{name:16s} | Macro F1: {f1_score(y_va, pred, average=\"macro\"):.4f}')\n\n# Inspeksi 5 contoh salah tebak\nerr = pd.DataFrame({'text': X_va.values, 'true': y_va.values, 'pred': pred})\nerr = err[err['true'] != err['pred']]\nprint('\\nContoh Error Analysis:')\ndisplay(err.head(5))",
                ),
            ],
        ),
        (
            "a04_mlops_fastapi_onnx_hf_spaces_drift.ipynb",
            "Advanced 04: MLOps End to End: ONNX Runtime, Benchmark Serving, dan PSI Drift",
            "**Tujuan:** mengekspor model Scikit Learn ke format ONNX, menguji kesamaan numerik dan kecepatan ONNX Runtime, serta menghitung Population Stability Index (PSI) untuk monitoring drift.",
            [
                (
                    "### 1. Ekspor ONNX dan Benchmark Kecepatan Inference",
                    "import time, numpy as np\nfrom sklearn.datasets import load_breast_cancer\nfrom sklearn.ensemble import RandomForestClassifier\nfrom skl2onnx import convert_sklearn\nfrom skl2onnx.common.data_types import FloatTensorType\nimport onnxruntime as ort\n\nX, y = load_breast_cancer(return_X_y=True)\nX = X.astype(np.float32)\nclf = RandomForestClassifier(n_estimators=120, random_state=42).fit(X, y)\n\nonx = convert_sklearn(clf, initial_types=[('float_input', FloatTensorType([None, X.shape[1]]))])\nsess = ort.InferenceSession(onx.SerializeToString(), providers=['CPUExecutionProvider'])\n\nt0 = time.perf_counter()\np_sk = clf.predict_proba(X)[:, 1]\nt_sk = (time.perf_counter() - t0) * 1000\n\nt0 = time.perf_counter()\np_ort = np.array([r[1] for r in sess.run(None, {'float_input': X})[1]])\nt_ort = (time.perf_counter() - t0) * 1000\nprint(f'Sklearn: {t_sk:.2f} ms | ONNX Runtime: {t_ort:.2f} ms | Max diff: {np.max(np.abs(p_sk - p_ort)):.6f}')",
                ),
                (
                    "### 2. Simulasi Monitoring Data Drift dengan PSI",
                    "from scipy.stats import ks_2samp\n\ndef psi(expected, actual, bins=10):\n    edges = np.quantile(expected, np.linspace(0, 1, bins + 1))\n    edges[0], edges[-1] = -np.inf, np.inf\n    e = np.histogram(expected, edges)[0] / len(expected) + 1e-6\n    a = np.histogram(actual, edges)[0] / len(actual) + 1e-6\n    return float(np.sum((a - e) * np.log(a / e)))\n\nrng = np.random.default_rng(42)\nbase = rng.normal(50, 10, size=4000)\nfor label, cur in [('Minggu 1 (Normal)', rng.normal(50.5, 10.2, 1500)), ('Minggu 8 (Drift)', rng.normal(63.0, 14.0, 1500))]:\n    v = psi(base, cur)\n    ks, p = ks_2samp(base, cur)\n    print(f'{label:20s} | PSI={v:.4f} | KS={ks:.4f} (p={p:.2e})')",
                ),
            ],
        ),
        (
            "a05_transformer_rope_gqa_lora_quantization_lab.ipynb",
            "Advanced 05: Lab Transformer Modern (RMSNorm, RoPE, GQA, LoRA, dan Quantization INT8/INT4)",
            "**Tujuan:** membangun komponen inti LLM modern secara eksplisit dengan NumPy agar mekanisme RMSNorm, RoPE, Grouped Query Attention, adapter LoRA, dan error quantization terlihat nyata.",
            [
                (
                    "### 1. Implementasi RMSNorm, RoPE, dan Grouped Query Attention (GQA)",
                    "import numpy as np\n\ndef rms_norm(x, eps=1e-6):\n    return x / np.sqrt(np.mean(x ** 2, axis=-1, keepdims=True) + eps)\n\ndef apply_rope(x):\n    seq_len, dim = x.shape\n    pos = np.arange(seq_len)[:, None]\n    freqs = 1.0 / (10000 ** (np.arange(0, dim, 2) / dim))\n    angles = pos * freqs\n    cos, sin = np.cos(angles), np.sin(angles)\n    x1, x2 = x[:, 0::2], x[:, 1::2]\n    out = np.empty_like(x)\n    out[:, 0::2] = x1 * cos - x2 * sin\n    out[:, 1::2] = x1 * sin + x2 * cos\n    return out\n\nrng = np.random.default_rng(42)\nx = rms_norm(rng.normal(size=(8, 16)))\nq_rope = apply_rope(x)\nprint('RMSNorm mean sq:', round(float(np.mean(x ** 2)), 4), '| RoPE norm preserved diff:', round(float(np.max(np.abs(np.linalg.norm(x, axis=-1) - np.linalg.norm(q_rope, axis=-1)))), 6))",
                ),
                (
                    "### 2. Simulasi Adapter LoRA dan Quantization Symmetric INT8 vs INT4",
                    "W = rng.normal(0, 0.05, size=(512, 512)).astype(np.float32)\nr = 8\nA = rng.normal(0, 0.02, size=(r, 512)).astype(np.float32)\nB = np.zeros((512, r), dtype=np.float32)\nprint(f'Parameter penuh W: {W.size:,} | Parameter LoRA (r={r}): {A.size + B.size:,} ({(A.size+B.size)/W.size*100:.2f}%)')\n\nfor bits in [8, 4]:\n    qmax = (2 ** (bits - 1)) - 1\n    scale = np.max(np.abs(W)) / qmax\n    W_q = np.clip(np.round(W / scale), -qmax, qmax)\n    W_deq = W_q * scale\n    mse = float(np.mean((W - W_deq) ** 2))\n    print(f'INT{bits} quantization | MSE rekonstruksi: {mse:.8f} | Hemat memori: {32/bits:.1f}x')",
                ),
            ],
        ),
        (
            "a06_hybrid_rag_reranking_agent_loop_lab.ipynb",
            "Advanced 06: Lab Production Hybrid RAG (BM25 + Dense + RRF) dan Agentic Loop",
            "**Tujuan:** membangun sistem Hybrid Search menggunakan BM25 dan TF IDF Cosine lalu menggabungkannya dengan Reciprocal Rank Fusion (RRF), mengevaluasi Recall@3 serta MRR, dan mensimulasikan ReAct Agent dengan guardrail.",
            [
                (
                    "### 1. Hybrid Retrieval BM25 + Cosine + RRF pada FAQ Lomba",
                    "import re, math, numpy as np, pandas as pd\nfrom collections import Counter\nfrom sklearn.feature_extraction.text import TfidfVectorizer\nfrom src import data as repo_data\n\nfaq = repo_data.load_faq()\ndocs = (faq['question'] + ' ' + faq['answer']).tolist()\ntok = lambda s: re.findall(r'[a-z0-9]+', s.lower())\ntokenized = [tok(d) for d in docs]\navgdl = np.mean([len(t) for t in tokenized])\ndf_counts = Counter(w for d in tokenized for w in set(d))\n\ndef bm25_rank(query, k1=1.5, b=0.75):\n    q_terms = tok(query)\n    scores = []\n    for d in tokenized:\n        tf = Counter(d)\n        s = 0.0\n        for w in q_terms:\n            if w in tf:\n                idf = math.log(1 + (len(docs) - df_counts[w] + 0.5) / (df_counts[w] + 0.5))\n                s += idf * (tf[w] * (k1 + 1)) / (tf[w] + k1 * (1 - b + b * len(d) / avgdl))\n        scores.append(s)\n    return np.argsort(scores)[::-1]\n\nvec = TfidfVectorizer()\nX_vec = vec.fit_transform(docs)\n\ndef hybrid_rrf(query, k=60, top_k=3):\n    r_bm25 = bm25_rank(query)\n    cos = (X_vec @ vec.transform([query]).T).toarray().ravel()\n    r_cos = np.argsort(cos)[::-1]\n    rrf = np.zeros(len(docs))\n    for rank, idx in enumerate(r_bm25): rrf[idx] += 1 / (k + rank + 1)\n    for rank, idx in enumerate(r_cos): rrf[idx] += 1 / (k + rank + 1)\n    top = np.argsort(rrf)[::-1][:top_k]\n    return [(faq.iloc[i]['faq_id'], faq.iloc[i]['question'], round(float(rrf[i]), 4)) for i in top]\n\nfor q in ['bagaimana mencegah data leakage?', 'apa bedanya ROC AUC dan PR AUC?']:\n    print('Q:', q)\n    for hit in hybrid_rrf(q):\n        print('  ->', hit)",
                ),
            ],
        ),
        (
            "a07_big_data_duckdb_polars_parquet_gpu_tuning.ipynb",
            "Advanced 07: Big Data Parquet (1,74 Juta Baris), DuckDB, Polars, dan GPU Tuning RTX 4050",
            "**Tujuan:** mempraktikkan analisis jutaan baris memakai DuckDB SQL OLAP dan Polars LazyFrame serta membandingkan kecepatan pelatihan dan tuning XGBoost pada GPU CUDA RTX 4050.",
            [
                (
                    "### 1. Benchmark DuckDB OLAP dan Polars LazyFrame atas 1,45 Juta Baris Taksi NYC",
                    "import time, duckdb, polars as pl\n\npq = ROOT / 'data' / 'bigdata' / 'nyc_taxi_trips.parquet'\nif pq.exists():\n    t0 = time.perf_counter()\n    d_res = duckdb.sql(f\"SELECT pickup_hour, COUNT(*) AS trips, ROUND(MEDIAN(trip_duration), 1) AS med_sec FROM read_parquet('{pq.as_posix()}') WHERE trip_duration BETWEEN 60 AND 7200 GROUP BY pickup_hour ORDER BY trips DESC LIMIT 6\").df()\n    t_duck = (time.perf_counter() - t0) * 1000\n    t0 = time.perf_counter()\n    p_res = pl.scan_parquet(pq).filter(pl.col('trip_duration').is_between(60, 7200)).group_by('pickup_hour').agg(pl.len().alias('trips'), pl.col('trip_duration').median().alias('med_sec')).sort('trips', descending=True).limit(6).collect()\n    t_pol = (time.perf_counter() - t0) * 1000\n    print(f'DuckDB: {t_duck:.1f} ms | Polars Lazy: {t_pol:.1f} ms')\n    display(d_res)\nelse:\n    print('Jalankan python scripts/fetch_bigdata_kaggle.py terlebih dahulu untuk mengunduh 1,45 juta baris Parquet.')",
                ),
                (
                    "### 2. Pelatihan Cepat XGBoost GPU CUDA pada 284 Ribu Transaksi Fraud",
                    "import numpy as np, xgboost as xgb\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.metrics import average_precision_score, roc_auc_score\n\nfraud_pq = ROOT / 'data' / 'bigdata' / 'creditcard_fraud.parquet'\ntry:\n    import torch\n    use_cuda = torch.cuda.is_available()\n    gpu_name = torch.cuda.get_device_name(0) if use_cuda else 'CPU'\nexcept Exception:\n    use_cuda, gpu_name = False, 'CPU'\n\nprint('Perangkat komputasi:', gpu_name)\nif fraud_pq.exists():\n    df_f = duckdb.sql(f\"SELECT * FROM read_parquet('{fraud_pq.as_posix()}')\").df()\n    X = df_f.drop(columns=['Class']).astype(np.float32)\n    y = df_f['Class'].astype(np.int32)\n    X_tr, X_va, y_tr, y_va = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)\n    t0 = time.perf_counter()\n    clf = xgb.XGBClassifier(n_estimators=250, max_depth=6, learning_rate=0.05, tree_method='hist', device='cuda' if use_cuda else 'cpu', eval_metric='aucpr', random_state=42)\n    clf.fit(X_tr, y_tr)\n    elapsed = time.perf_counter() - t0\n    p = clf.predict_proba(X_va)[:, 1]\n    print(f'Selesai dalam {elapsed:.2f}s | ROC AUC: {roc_auc_score(y_va, p):.4f} | PR AUC: {average_precision_score(y_va, p):.4f}')\nelse:\n    print('Parquet creditcard_fraud belum diunduh.')",
                ),
            ],
        ),
    ]

    for fname, title, intro, cells_spec in specs:
        nb = _make_nb(title, intro, cells_spec)
        (out_dir / fname).write_text(json.dumps(nb, indent=1, ensure_ascii=False), encoding="utf-8")
    return len(specs)


def build_datasets_catalog() -> int:
    catalog = [
        {"id": "titanic", "group": "Asli Repo", "title": "Titanic Survival Dataset", "path": "data/raw/titanic.csv", "format": "csv", "level": "Pemula", "domain": "EDA dan Klasifikasi", "target": "Survived", "sql_db": "belajar.db", "sql_table": "titanic", "description": "Dataset klasik 891 penumpang kapal Titanic untuk latihan Pandas, EDA, missing value, dan klasifikasi biner."},
        {"id": "tips", "group": "Asli Repo", "title": "Restaurant Tips Dataset", "path": "data/raw/tips.csv", "format": "csv", "level": "Pemula", "domain": "Visualisasi dan Regresi", "target": "tip", "sql_db": "belajar.db", "sql_table": "tips", "description": "Catatan 244 transaksi tagihan dan tip restoran untuk belajar distribusi, uji statistik, dan regresi dasar."},
        {"id": "penguins", "group": "Asli Repo", "title": "Palmer Penguins", "path": "data/raw/penguins.csv", "format": "csv", "level": "Pemula", "domain": "Data Cleaning dan Clustering", "target": "species", "sql_db": "belajar.db", "sql_table": "penguins", "description": "Pengukuran morfologi 344 penguin Antartika untuk latihan cleaning, outlier, dan clustering K Means."},
        {"id": "telco_churn", "group": "Asli Repo", "title": "IBM Telco Customer Churn", "path": "data/raw/telco_churn.csv", "format": "csv", "level": "Menengah", "domain": "Klasifikasi dan Biaya Bisnis", "target": "Churn", "sql_db": "belajar.db", "sql_table": "churn", "description": "Sebanyak 7.043 pelanggan telekomunikasi untuk latihan churn prediction, imbalance, dan optimasi threshold biaya."},
        {"id": "sms_spam", "group": "Asli Repo", "title": "SMS Spam Collection", "path": "data/raw/sms_spam.tsv", "format": "tsv", "level": "Menengah", "domain": "NLP TF IDF", "target": "label", "sql_db": None, "sql_table": None, "description": "Koleksi 5.572 pesan SMS ham dan spam untuk latihan text cleaning, TF IDF, dan error analysis token."},
        {"id": "faq_ara", "group": "Asli Repo", "title": "FAQ Kompetisi Lomba DS", "path": "data/raw/faq_ara.csv", "format": "csv", "level": "Menengah", "domain": "AI Modern dan RAG", "target": "answer", "sql_db": None, "sql_table": None, "description": "Tiga puluh pasangan tanya jawab kurasi untuk demo retrieval TF IDF, BM25, dan evaluasi RAG lokal."},
        {"id": "ara_train", "group": "Asli Repo", "title": "Simulasi Lomba Practice (Train)", "path": "data/ara_practice/train.csv", "format": "csv", "level": "Menengah sampai Lanjut", "domain": "Kompetisi Tabular dan Leakage", "target": "churn", "sql_db": None, "sql_table": None, "description": "Dataset latihan lomba berisi 2.000 baris lengkap dengan missing value, duplikat, outlier, dan kolom jebakan leakage."},
        {"id": "belajar_db", "group": "Asli Repo", "title": "Database Relasional belajar.db", "path": "data/processed/belajar.db", "format": "sqlite", "level": "Pemula sampai Lanjut", "domain": "SQL Dasar sampai Window", "target": "8 tabel relasional", "sql_db": "belajar.db", "sql_table": "orders", "description": "Database SQLite 8 tabel (titanic, tips, penguins, churn, customers, products, orders, order_items) untuk 20 query dan 20 latihan SQL."},
    ]

    kaggle_manifest = ROOT / "data" / "kaggle" / "manifest.json"
    if kaggle_manifest.exists():
        for item in json.loads(kaggle_manifest.read_text(encoding="utf-8")):
            catalog.append(
                {
                    "id": item["id"],
                    "group": "Kaggle API",
                    "kaggle_slug": item["slug"],
                    "title": item["title"],
                    "path": f"data/kaggle/{item['filename']}",
                    "format": "csv",
                    "level": item["level"],
                    "domain": item["domain"],
                    "target": item["target"],
                    "rows": item["rows"],
                    "cols": item["cols"],
                    "size_kb": item["size_kb"],
                    "sql_db": "kaggle_lab.db",
                    "sql_table": item["table"],
                    "description": _clean_prose(item["description"]),
                }
            )

    bigdata_defaults = [
        {
            "id": "nyc_taxi_bigdata",
            "group": "Big Data Parquet (Kaggle)",
            "kaggle_slug": "yasserh/nyc-taxi-trip-duration",
            "title": "NYC Taxi Trip Duration (1,45 Juta Baris)",
            "path": "data/bigdata/nyc_taxi_trips.parquet",
            "format": "parquet",
            "level": "Advanced Big Data",
            "domain": "Big Data DuckDB, Polars, dan GPU Regresi",
            "target": "trip_duration",
            "rows": 1458644,
            "cols": 14,
            "sql_db": "duckdb",
            "sql_table": "nyc_taxi",
            "description": "Lebih dari 1,45 juta perjalanan taksi New York dalam format Apache Parquet ZSTD untuk query OLAP DuckDB milidetik dan tuning cepat di GPU.",
        },
        {
            "id": "credit_card_fraud_bigdata",
            "group": "Big Data Parquet (Kaggle)",
            "kaggle_slug": "isaikumar/creditcardfraud",
            "title": "Credit Card Fraud Detection (284 Ribu Transaksi)",
            "path": "data/bigdata/creditcard_fraud.parquet",
            "format": "parquet",
            "level": "Advanced Big Data",
            "domain": "Big Data Extreme Imbalance dan GPU GBDT",
            "target": "Class",
            "rows": 284807,
            "cols": 31,
            "sql_db": "duckdb",
            "sql_table": "credit_fraud",
            "description": "Sebanyak 284.807 transaksi kartu kredit nyata (0,17 persen fraud) dalam format Parquet ZSTD untuk latihan PR AUC dan tuning XGBoost CUDA / CatBoost GPU.",
        },
    ]
    big_manifest = ROOT / "data" / "bigdata" / "manifest.json"
    if big_manifest.exists():
        bm = {m["id"]: m for m in json.loads(big_manifest.read_text(encoding="utf-8"))}
        for d in bigdata_defaults:
            if d["id"] in bm:
                d["rows"] = bm[d["id"]]["rows"]
                d["cols"] = bm[d["id"]]["cols"]
                d["size_mb"] = bm[d["id"]]["size_mb"]
    catalog.extend(bigdata_defaults)

    out_path = SHARED / "datasets-catalog.json"
    out_path.write_text(json.dumps({"total": len(catalog), "datasets": catalog}, indent=2, ensure_ascii=False), encoding="utf-8")
    return len(catalog)


def main() -> None:
    mq = build_meeting_quizzes()
    nq = build_notebook_quizzes()
    aq = build_mastery_quizzes()
    n_adv = build_advanced_notebooks()
    n_ds = build_datasets_catalog()
    print(f"OK shared assets -> meetings={mq}q, notebooks={nq}q, mastery={aq}q (TOTAL={mq+nq+aq}q), adv_notebooks={n_adv}, datasets={n_ds}")


if __name__ == "__main__":
    main()

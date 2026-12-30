"""Loader dataset lokal dan generator data tambahan deterministik."""
import numpy as np
import pandas as pd

try:
    from .paths import DATA_RAW, DATA_ARA, DATA_PROCESSED
except ImportError:
    from paths import DATA_RAW, DATA_ARA, DATA_PROCESSED


def _read_csv(path, **kwargs):
    return pd.read_csv(path, **kwargs)


def load_titanic():
    return _read_csv(DATA_RAW / "titanic.csv")


def load_tips():
    return _read_csv(DATA_RAW / "tips.csv")


def load_penguins():
    return _read_csv(DATA_RAW / "penguins.csv")


def load_telco():
    return _read_csv(DATA_RAW / "telco_churn.csv")


def load_sms():
    path = DATA_RAW / "sms_spam.tsv"
    df = pd.read_csv(path, sep="\t", header=None, names=["label", "text"], encoding="utf-8")
    return df[["label", "text"]].dropna().reset_index(drop=True)


def load_ara_train():
    return _read_csv(DATA_ARA / "train.csv")


def load_ara_test():
    return _read_csv(DATA_ARA / "test.csv")


def load_ara_labels():
    return _read_csv(DATA_ARA / "private_test_labels.csv")


def load_faq():
    return _read_csv(DATA_RAW / "faq_ara.csv")


def make_ara_practice_data(n_train=2000, n_test=800, seed=42):
    """Buat data simulasi churn untuk latihan Lomba.

    Mengembalikan dict berisi train, test, sample_submission, dan labels.
    Data sengaja memiliki missing value, duplikat, outlier, dan kolom jebakan
    cancellation_reason yang hanya terisi ketika churn bernilai 1.
    """
    rng = np.random.default_rng(seed)

    def generate(n, start_id=1):
        tenure = rng.integers(1, 73, size=n)
        contract = rng.choice(
            ["Month-to-month", "One year", "Two year"], size=n, p=[0.55, 0.25, 0.20]
        )
        payment = rng.choice(
            ["Electronic check", "Mailed check", "Bank transfer", "Credit card"],
            size=n,
            p=[0.35, 0.20, 0.25, 0.20],
        )
        internet = rng.choice(["DSL", "Fiber optic", "None"], size=n, p=[0.35, 0.45, 0.20])
        monthly = rng.normal(70, 25, size=n).clip(15, 160)
        monthly = np.round(monthly, 2)
        tickets = rng.poisson(1.5, size=n)
        late = rng.integers(0, 7, size=n)
        senior = rng.binomial(1, 0.18, size=n)
        partner = rng.binomial(1, 0.48, size=n)
        tier = rng.choice([1, 2, 3], size=n, p=[0.35, 0.40, 0.25])
        city_tier = np.where(rng.random(n) < 0.02, np.nan, tier)
        start = pd.Timestamp("2020-01-01")
        signup = start + pd.to_timedelta(rng.integers(0, 1800, size=n), unit="D")
        total = monthly * tenure * rng.uniform(0.95, 1.05, size=n)
        total = np.round(total, 2)
        # Beberapa outlier biaya untuk latihan deteksi anomali.
        outlier_idx = rng.choice(n, size=max(1, n // 100), replace=False)
        total[outlier_idx] = np.round(total[outlier_idx] * rng.uniform(5, 9, size=len(outlier_idx)), 2)
        # 3 persen total_charges missing.
        total = total.astype(float)
        missing_total = rng.random(n) < 0.03
        total[missing_total] = np.nan

        # Skor logistik dibuat agar proporsi churn sekitar 25 persen.
        contract_effect = np.where(contract == "Month-to-month", 0.95, np.where(contract == "One year", 0.10, -0.70))
        internet_effect = np.where(internet == "Fiber optic", 0.45, np.where(internet == "DSL", 0.05, -0.35))
        payment_effect = np.where(payment == "Electronic check", 0.35, 0.0)
        logit = (
            -0.55
            + contract_effect
            + internet_effect
            + payment_effect
            + 0.018 * tickets
            + 0.16 * late
            - 0.018 * tenure
            + 0.007 * monthly
            + 0.30 * senior
            - 0.25 * partner
            - 0.12 * (np.nan_to_num(city_tier, nan=2) - 2)
        )
        logit = logit + rng.normal(0, 0.45, size=n)
        prob = 1 / (1 + np.exp(-logit))
        churn = rng.binomial(1, prob)
        # Kalibrasi sederhana agar proporsi mendekati 25 persen.
        if churn.mean() < 0.20 or churn.mean() > 0.32:
            order = np.argsort(prob)
            target = max(1, int(round(0.25 * n)))
            churn = np.zeros(n, dtype=int)
            churn[order[-target:]] = 1
        cancellation_reason = pd.Series(
            rng.choice(["Price", "Support", "Moving", "Other"], size=n),
            dtype=object,
        ).where(churn == 1, np.nan)
        df = pd.DataFrame(
            {
                "customer_id": [f"Lomba{i:06d}" for i in range(start_id, start_id + n)],
                "tenure_months": tenure,
                "monthly_charges": monthly,
                "total_charges": total,
                "contract_type": contract,
                "payment_method": payment,
                "internet_service": internet,
                "num_support_tickets": tickets,
                "late_payments": late,
                "is_senior": senior,
                "has_partner": partner,
                "city_tier": city_tier,
                "signup_date": signup.strftime("%Y-%m-%d"),
                "cancellation_reason": cancellation_reason,
                "churn": churn,
            }
        )
        return df

    base_train = generate(n_train - 10, start_id=1)
    test_full = generate(n_test, start_id=100001)
    labels = test_full[["customer_id", "churn"]].copy()
    test = test_full.drop(columns=["churn", "cancellation_reason"])

    # Sepuluh duplikat di train untuk latihan deduplikasi, total tetap 2000 baris.
    dup_rows = base_train.sample(10, random_state=seed)
    train = pd.concat([base_train, dup_rows], ignore_index=True)


    sample = pd.DataFrame({"customer_id": test["customer_id"], "churn": 0.25})
    return {"train": train, "test": test, "sample_submission": sample, "labels": labels}


def make_time_series_data(days=730, seed=42):
    """Deret waktu penjualan harian dengan trend, musiman, dan noise."""
    rng = np.random.default_rng(seed)
    dates = pd.date_range("2023-01-01", periods=days, freq="D")
    t = np.arange(days)
    trend = 100 + 0.08 * t
    weekly = 18 * np.sin(2 * np.pi * t / 7)
    yearly = 25 * np.sin(2 * np.pi * t / 365.25)
    promo = np.where(rng.random(days) < 0.05, rng.uniform(20, 55, size=days), 0)
    noise = rng.normal(0, 12, size=days)
    sales = np.maximum(0, trend + weekly + yearly + promo + noise)
    df = pd.DataFrame({"date": dates, "sales": np.round(sales, 2)})
    df["day_of_week"] = df["date"].dt.dayofweek
    df["month"] = df["date"].dt.month
    df["is_weekend"] = df["day_of_week"].isin([5, 6]).astype(int)
    return df


def make_ab_test_data(n=20000, seed=42):
    """Data A/B test sintetis: control konversi 10 persen, treatment 11.5 persen."""
    rng = np.random.default_rng(seed)
    group = rng.choice(["control", "treatment"], size=n, p=[0.5, 0.5])
    p = np.where(group == "treatment", 0.115, 0.10)
    converted = rng.binomial(1, p)
    revenue = np.where(converted == 1, rng.lognormal(3.0, 0.4, size=n), 0.0)
    return pd.DataFrame(
        {
            "user_id": [f"U{i:06d}" for i in range(n)],
            "group": group,
            "converted": converted,
            "revenue": np.round(revenue, 2),
        }
    )


FAQ_ROWS = [
    ("Apa itu Lomba DS?", "Lomba DS adalah kompetisi analitik data tahunan yang diselenggarakan ITS dengan fokus pemodelan data tabular dan presentasi solusi."),
    ("Apa target utama Lomba?", "Target utama adalah membangun model prediksi yang akurat, memahami data, dan mengomunikasikan keputusan secara jelas."),
    ("Berapa komponen penilaian Lomba?", "Penilaian Lomba terdiri dari skor Kaggle 60 persen dan notebook 40 persen, lalu final menyumbang 65 persen dari total."),
    ("Apa itu data leakage?", "Data leakage terjadi ketika model belajar dari informasi yang tidak tersedia saat prediksi atau bocor dari target ke fitur."),
    ("Apa contoh data leakage?", "Menggunakan kolom cancellation_reason yang hanya terisi ketika churn bernilai 1 adalah contoh data leakage."),
    ("Apa itu cross validation?", "Cross validation adalah teknik membagi data latih menjadi beberapa fold untuk mengukur performa model secara lebih stabil."),
    ("Apa itu overfitting?", "Overfitting adalah kondisi model menghafal data latih sehingga skor latih tinggi tetapi performa data baru rendah."),
    ("Apa itu baseline model?", "Baseline model adalah model sederhana sebagai pembanding untuk mengetahui apakah model kompleks benar-benar memberi nilai tambah."),
    ("Apa itu LightGBM?", "LightGBM adalah algoritma gradient boosting berbasis pohon keputusan yang cepat dan kuat untuk data tabular."),
    ("Apa itu ensemble blend?", "Blend adalah menggabungkan prediksi beberapa model dengan bobot tertentu untuk mengurangi varians dan meningkatkan skor."),
    ("Apa itu feature engineering?", "Feature engineering adalah proses membuat fitur baru dari data mentah agar pola lebih mudah dipelajari model."),
    ("Apa itu one hot encoding?", "One hot encoding mengubah kategori menjadi beberapa kolom biner agar dapat diproses model numerik."),
    ("Apa itu target encoding?", "Target encoding mengganti kategori dengan rata rata target, harus dihitung di dalam fold agar tidak bocor."),
    ("Apa itu threshold?", "Threshold adalah batas probabilitas yang mengubah prediksi probabilitas menjadi label biner."),
    ("Apa itu ROC AUC?", "ROC AUC mengukur kemampuan model membedakan kelas positif dan negatif di seluruh threshold."),
    ("Apa itu PR AUC?", "PR AUC mengukur kualitas model pada data tidak seimbang dengan fokus pada precision dan recall."),
    ("Apa itu log loss?", "Log loss menghukum prediksi probabilitas yang percaya diri tetapi salah, semakin kecil semakin baik."),
    ("Apa itu kalibrasi model?", "Kalibrasi memastikan probabilitas yang dikeluarkan model sesuai dengan frekuensi kejadian sebenarnya."),
    ("Apa itu imbalance data?", "Imbalance data adalah kondisi ketika jumlah kelas minoritas jauh lebih sedikit daripada kelas mayoritas."),
    ("Apa itu feature importance?", "Feature importance mengukur seberapa besar kontribusi sebuah fitur terhadap prediksi model."),
    ("Apa itu permutation importance?", "Permutation importance mengukur penurunan skor saat nilai satu fitur diacak."),
    ("Apa itu PDP?", "Partial dependence plot menunjukkan hubungan rata rata prediksi dengan satu fitur."),
    ("Apa itu SHAP?", "SHAP adalah metode explainability yang menguraikan prediksi model menjadi kontribusi tiap fitur."),
    ("Apa itu SQL window function?", "Window function menghitung agregasi per grup tanpa meringkas baris, misalnya running total."),
    ("Apa itu CTE?", "Common Table Expression atau CTE adalah query sementara bernama yang membuat query kompleks lebih mudah dibaca."),
    ("Apa itu cluster?", "Cluster adalah kelompok data yang memiliki karakteristik mirip menurut algoritma clustering."),
    ("Apa itu PCA?", "Principal Component Analysis adalah teknik reduksi dimensi yang mencari arah varians terbesar."),
    ("Apa itu time series forecasting?", "Forecasting adalah memprediksi nilai masa depan berdasarkan pola historis."),
    ("Apa itu RAG?", "Retrieval Augmented Generation menggabungkan pencarian dokumen dengan model bahasa untuk menjawab pertanyaan."),
    ("Apa itu agent?", "Agent adalah sistem AI yang dapat merencanakan langkah, memanggil alat, dan mengevaluasi hasil."),
]


def make_faq_data():
    df = pd.DataFrame(FAQ_ROWS, columns=["question", "answer"])
    df.insert(0, "faq_id", [f"FQ{i:03d}" for i in range(1, len(df) + 1)])
    return df

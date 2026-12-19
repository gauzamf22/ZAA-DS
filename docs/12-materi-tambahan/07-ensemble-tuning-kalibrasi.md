# Ensemble, Tuning, dan Kalibrasi

## Definisi

Ensemble menggabungkan banyak model untuk mengurangi variance atau bias. Tuning menyetel hyperparameter. Kalibrasi memastikan probabilitas model sesuai frekuensi kejadian nyata.

## Analogi

Ensemble seperti konsil dokter: satu bisa keliru, tetapi pendapat gabungan lebih stabil. Tuning seperti menyetel alat musik sebelum konser. Kalibrasi seperti termometer yang benar-benar menunjukkan suhu sebenarnya, bukan sekadar lebih dingin atau lebih panas.

## Fungsi dan Kegunaan

1. Menaikkan skor tabular secara stabil.
2. Mengurangi overfitting.
3. Membuat probabilitas bisa dipakai untuk keputusan biaya.

## Jenis Ensemble

| Jenis | Cara kerja | Contoh |
|---|---|---|
| Bagging | model paralel pada bootstrap sample | Random Forest |
| Boosting | model berurutan memperbaiki error | LightGBM, XGBoost |
| Stacking | meta model di atas prediksi OOF | Ridge di atas prediksi model |
| Blend | rata rata terboboti prediksi | 0.5 LightGBM, 0.3 RF, 0.2 LR |

## Implementasi Blend

```python
from sklearn.model_selection import StratifiedKFold
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from lightgbm import LGBMClassifier
from src.evaluation import oof_predict, blend_proba, classification_metrics

cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
models = {
    "lr": LogisticRegression(max_iter=1000),
    "rf": RandomForestClassifier(n_estimators=300, random_state=42, n_jobs=1),
    "lgbm": LGBMClassifier(n_estimators=300, learning_rate=0.05, random_state=42, verbosity=-1),
}
oof = {name: oof_predict(m, X, y, cv) for name, m in models.items()}
blended = blend_proba(oof["lr"], oof["rf"], oof["lgbm"], weights=[0.2, 0.3, 0.5])
print(classification_metrics(y, blended))
```

## Tuning

```python
from sklearn.model_selection import RandomizedSearchCV
import numpy as np

param_dist = {
    "n_estimators": [200, 400, 600],
    "learning_rate": [0.01, 0.03, 0.05, 0.1],
    "num_leaves": [15, 31, 63],
    "min_child_samples": [10, 20, 40],
}
search = RandomizedSearchCV(
    LGBMClassifier(random_state=42, verbosity=-1),
    param_dist,
    n_iter=10,
    cv=cv,
    scoring="roc_auc",
    random_state=42,
    n_jobs=None,
)
search.fit(X, y)
print(search.best_params_, search.best_score_)
```

## Kalibrasi

```python
from sklearn.calibration import CalibratedClassifierCV

calibrated = CalibratedClassifierCV(model, method="isotonic", cv=5)
calibrated.fit(X_train, y_train)
```

Kalibrasi dipakai setelah model dipilih. Jangan pakai test set untuk kalibrasi.

## Kapan Dipakai

* Ensemble saat satu model sudah stabil dan kamu butuh skor lebih.
* Tuning setelah baseline dan feature engineering.
* Kalibrasi saat probabilitas dipakai untuk biaya atau threshold.

## Kesalahan Umum

1. Tuning sebelum baseline.
2. Memilih model dari skor publik.
3. Blend tanpa OOF sehingga leakage.
4. Overfitting hyperparameter ke CV yang sama.
5. Kalibrasi memakai test set.

## Latihan

1. Bandingkan blend sama bobot dan tidak sama bobot.
2. Cari bobot dengan pencarian grid kecil di OOF.
3. Ukur Brier score sebelum dan sesudah kalibrasi.
4. Tulis tabel CV setiap eksperimen.
5. Jelaskan kenapa blend bisa gagal.

## Referensi

* LightGBM docs.
* Approaching Almost Any Machine Learning Problem (Thakur).
* scikit-learn: calibration, ensemble.

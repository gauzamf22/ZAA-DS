# Time Series Lanjut

## Definisi

Time series adalah data yang diurutkan waktu dan saling terikat. Forecasting memprediksi nilai masa depan dengan menghormati urutan waktu.

## Analogi

Mengendarai mobil sambil melihat spion dan kaca depan. Kamu tidak boleh memakai data besok untuk memahami hari ini. Lag adalah spion, rolling mean adalah kaca spion yang diblur agar tidak pusing.

## Komponen

$$y_t = T_t + S_t + C_t + \epsilon_t$$

* Trend: naik atau turun jangka panjang.
* Seasonality: pola berulang.
* Cycle: fluktuasi panjang tidak tetap.
* Noise: sisa acak.

## Validasi Waktu

```python
import numpy as np
import pandas as pd
from sklearn.model_selection import TimeSeriesSplit

ts = pd.DataFrame({
    "date": pd.date_range("2023-01-01", periods=730),
})
ts["sales"] = 100 + 0.08 * np.arange(730) + 20 * np.sin(2 * np.pi * np.arange(730) / 7)

def add_features(df):
    out = df.copy()
    out["lag_1"] = out["sales"].shift(1)
    out["lag_7"] = out["sales"].shift(7)
    out["roll_7"] = out["sales"].shift(1).rolling(7).mean()
    out["dow"] = out["date"].dt.dayofweek
    out["month"] = out["date"].dt.month
    return out

feat = add_features(ts).dropna()
X = feat[["lag_1", "lag_7", "roll_7", "dow", "month"]]
y = feat["sales"]
tscv = TimeSeriesSplit(n_splits=5)
for fold, (tr, va) in enumerate(tscv.split(X), 1):
    print(fold, len(tr), len(va))
```

## Baseline dan Metrik

* Naive forecast: prediksi hari ini sama dengan kemarin.
* Seasonal naive: prediksi sama dengan 7 hari lalu.
* MAE, RMSE, MAPE.

```python
from src.evaluation import regression_metrics
import numpy as np

pred_naive = feat["lag_1"].values
print(regression_metrics(y, pred_naive))
```

## Walk Forward dan LightGBM

```python
from lightgbm import LGBMRegressor

model = LGBMRegressor(n_estimators=300, learning_rate=0.05, random_state=42, verbosity=-1)
model.fit(X.iloc[:500], y.iloc[:500])
pred = model.predict(X.iloc[500:])
print(regression_metrics(y.iloc[500:], pred))
```

Walk forward melatih ulang model pada jendela yang bergerak. Untuk produksi, lakukan rolling asal tetap menjaga masa depan tidak bocor.

## Kapan Dipakai

* Peramalan penjualan, stok, trafik.
* Deteksi anomali deret waktu.
* Perencanaan kapasitas.

## Kesalahan Umum

1. Split acak sehingga masa depan masuk latih.
2. Fitur rolling memakai nilai saat ini tanpa shift.
3. MAPE pada nilai nol atau negatif.
4. Menganggap pola musiman selalu stabil.
5. Lupa retrain berkala.

## Latihan

1. Bandingkan naive dan seasonal naive.
2. Tambahkan fitur libur atau akhir pekan.
3. Buat backtest tiga fold.
4. Plot residual.
5. Tulis rekomendasi retrain bulanan.

## Referensi

* Hyndman dan Athanasopoulos, Forecasting: Principles and Practice.
* notebook `notebooks/13_time_series_forecasting.ipynb`.

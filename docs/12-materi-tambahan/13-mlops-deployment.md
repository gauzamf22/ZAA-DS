# MLOps dan Deployment

## Definisi

MLOps adalah praktik, alat, dan budaya untuk membawa model ML dari eksperimen ke produksi secara reliabel: versioning, testing, packaging, deployment, monitoring, dan retraining.

## Analogi

Model di notebook seperti resep di buku catatan. MLOps adalah pabrik: bahan terukur, mesin terawat, kualitas dicek, produk dikirim dalam kotak yang sama, lalu dipantau keluhannya.

## Fungsi dan Kegunaan

1. Memastikan hasil eksperimen bisa direproduksi.
2. Menyediakan API atau batch job yang stabil.
3. Mendeteksi drift dan error produksi.
4. Mempercepat iterasi tim.

## Komponen MLOps

| Komponen | Tujuan | Alat contoh |
|---|---|---|
| Version control | melacak kode dan data | Git, DVC |
| Experiment tracking | mencatat skor dan parameter | MLflow |
| Packaging | menyatukan model dan preprocessing | joblib, pickle, Pipeline |
| Testing | cegah regresi | pytest, unittest |
| Serving | API prediksi | FastAPI, Flask |
| Container | lingkungan sama | Docker |
| Monitoring | pantau performa | Prometheus, Grafana, Evidently |
| CI CD | otomasi build dan deploy | GitHub Actions |

## Menyimpan Pipeline

```python
import joblib
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler

pipe = Pipeline([
    ("scaler", StandardScaler()),
    ("model", LogisticRegression(max_iter=1000)),
])
# pipe.fit(X_train, y_train)
# joblib.dump(pipe, "models/model.joblib")
# loaded = joblib.load("models/model.joblib")
```

Menyimpan Pipeline penting agar preprocessing identik saat inference.

## FastAPI Sederhana

```python
from fastapi import FastAPI
from pydantic import BaseModel
import joblib

app = FastAPI(title="Churn API")
model = joblib.load("models/model.joblib")

class Payload(BaseModel):
    tenure_months: float
    monthly_charges: float

@app.post("/predict")
def predict(p: Payload):
    proba = float(model.predict_proba([[p.tenure_months, p.monthly_charges]])[0, 1])
    return {"churn_proba": round(proba, 4)}
```

## Dockerfile Minimal

```dockerfile
FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]
```

## Monitoring Drift

* Feature drift: distribusi fitur baru berbeda dari latih.
* Prediction drift: distribusi prediksi berubah.
* Performance drift: metrik nyata menurun.
* PSI atau KS test untuk deteksi.

```python
import numpy as np

def psi(expected, actual, bins=10):
    breakpoints = np.quantile(expected, np.linspace(0, 1, bins + 1))
    breakpoints[0] = -np.inf
    breakpoints[-1] = np.inf
    e = np.histogram(expected, breakpoints)[0] / len(expected) + 1e-6
    a = np.histogram(actual, breakpoints)[0] / len(actual) + 1e-6
    return float(np.sum((a - e) * np.log(a / e)))
```

## Kapan Dipakai

* Begitu model akan dipakai rutin.
* Saat tim lebih dari satu orang.
* Saat audit dan keamanan penting.

## Kesalahan Umum

1. Hanya menyimpan bobot tanpa preprocessing.
2. Tidak ada test integritas input.
3. Deploy tanpa monitoring.
4. Rahasia di kode.
5. Skema input berubah tanpa versi.

## Latihan

1. Simpan Pipeline dan tulis test prediksi.
2. Buat API FastAPI dan jalankan lokal.
3. Buat Dockerfile.
4. Hitung PSI untuk fitur churn.
5. Tulis runbook jika model error.

## Referensi

* DataTalksClub mlops-zoomcamp.
* Made With ML.
* Designing Machine Learning Systems (Huyen).

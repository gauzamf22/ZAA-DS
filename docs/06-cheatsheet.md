# Cheatsheet Python, NumPy, Pandas, SQL, Scikit Learn, Metrik, dan Plot

Cheatsheet ini adalah rujukan cepat. Semua contoh kode bisa dijalankan di notebook.

## Python untuk Data

```python
# Variabel dan tipe
x = 10          # int
y = 3.14        # float
name = "ARА"     # str
flag = True     # bool
items = [1, 2]  # list
point = (1, 2)  # tuple
scores = {"a": 1}  # dict
unique = {1, 2, 3}  # set

# Comprehension
squares = [n ** 2 for n in range(5)]
even = [n for n in range(10) if n % 2 == 0]
lookup = {k: k * 2 for k in "abc"}

# Fungsi bawaan
len(items), sum(items), min(items), sorted([3, 1, 2])
enumerate(items), zip([1, 2], ["a", "b"])
```

## NumPy

```python
import numpy as np
arr = np.array([1, 2, 3])
mat = np.arange(6).reshape(2, 3)
mat.shape, mat.dtype, mat.ndim
mat[0, 1], mat[:, 1], mat[1, :]
mask = arr > 1
arr[mask]
arr * 2, arr + 1
np.mean(arr), np.sum(mat, axis=0)
rng = np.random.default_rng(42)
rng.normal(size=5)
```

## Pandas

```python
import pandas as pd
df = pd.read_csv("path.csv")
df.head(), df.shape, df.info(), df.describe()
df.columns.tolist(), df.dtypes
df["col"], df[["a", "b"]]
df.loc[0, "a"], df.iloc[0, 1]
df[df["a"] > 1]
df.query("a > 1 and b == 'x'")
df.sort_values("a", ascending=False)
df.assign(baru=df["a"] * 2)
df.value_counts("kategori")
df.groupby("kategori").agg(rata=("nilai", "mean"), jumlah=("nilai", "count"))
pd.merge(left, right, on="id", how="left")
pd.concat([df1, df2], ignore_index=True)
df.pivot_table(index="bulan", columns="produk", values="qty", aggfunc="sum")
pd.to_datetime(df["tanggal"])
df["tanggal"].dt.month
df["nilai"].fillna(df["nilai"].median())
df.dropna(subset=["penting"])
df.drop_duplicates()
df.rename(columns={"a": "alpha"})
```

## SQL

```sql
SELECT kolom FROM tabel WHERE kondisi ORDER BY kolom DESC LIMIT 10;
SELECT kategori, AVG(nilai) AS rata FROM tabel GROUP BY kategori HAVING AVG(nilai) > 10;
SELECT a.*, b.kolom FROM a JOIN b ON a.id = b.id;
SELECT * FROM a LEFT JOIN b ON a.id = b.id WHERE b.id IS NULL;
WITH cte AS (SELECT ... ) SELECT * FROM cte;
SELECT id, ROW_NUMBER() OVER (PARTITION BY grup ORDER BY nilai DESC) AS rn FROM tabel;
SELECT tanggal, SUM(nilai) OVER (ORDER BY tanggal) AS running FROM tabel;
SELECT COALESCE(kolom, 0) FROM tabel;
```

## Scikit Learn

```python
from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression, Ridge
from sklearn.ensemble import RandomForestClassifier, HistGradientBoostingClassifier

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
scores = cross_val_score(model, X, y, cv=cv, scoring="roc_auc")

pre = ColumnTransformer([
    ("num", Pipeline([("imputer", SimpleImputer(strategy="median")),
                      ("scaler", StandardScaler())]), num_cols),
    ("cat", Pipeline([("imputer", SimpleImputer(strategy="most_frequent")),
                      ("onehot", OneHotEncoder(handle_unknown="ignore"))]), cat_cols),
])
pipeline = Pipeline([("pre", pre), ("model", LogisticRegression(max_iter=1000))])
pipeline.fit(X_train, y_train)
pipeline.predict_proba(X_test)[:, 1]
```

## Metrik

```python
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    roc_auc_score, average_precision_score, log_loss,
    mean_absolute_error, mean_squared_error, r2_score
)
```

| Metrik | Rumus singkat | Kapan |
|---|---|---|
| MAE | rata rata abs error | regresi mudah dijelaskan |
| RMSE | akar rata rata kuadrat error | regresi hukuman error besar |
| R2 | 1 kurang SSE per SST | kualitas varians regresi |
| Accuracy | (TP plus TN) per total | kelas seimbang |
| Precision | TP per (TP plus FP) | biaya false positive tinggi |
| Recall | TP per (TP plus FN) | biaya false negative tinggi |
| F1 | 2PR per (P plus R) | seimbang |
| ROC AUC | area kurva TPR FPR | ranking umum |
| PR AUC | area precision recall | imbalance |
| Log loss | negatif rata rata log probabilitas benar | kalibrasi |

## Plot

```python
import matplotlib.pyplot as plt
import seaborn as sns

sns.set_theme(style="whitegrid")
fig, ax = plt.subplots()
sns.histplot(data=df, x="numerik", kde=True, ax=ax)
ax.set_title("Judul yang menjelaskan insight")
fig.tight_layout()
plt.show()
```

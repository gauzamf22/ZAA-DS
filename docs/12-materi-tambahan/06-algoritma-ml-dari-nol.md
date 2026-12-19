# Algoritma Machine Learning dari Nol

## Definisi

Algoritma dari nol berarti mengimplementasikan model dengan NumPy tanpa memanggil `fit` dari library: linear regression, logistic regression, KNN, dan K Means.

## Analogi

Membongkar motor di meja kerja. Setelah tahu tiap baut, kamu tidak lagi bingung saat mesin berisik atau mogok.

## Fungsi dan Kegunaan

1. Memahami hubungan loss, gradien, dan learning rate.
2. Mampu menulis model saat library tidak tersedia.
3. Menjadi dasar untuk deep learning.

## Linear Regression

```python
import numpy as np

class LinearRegressionScratch:
    def __init__(self, lr=0.01, epochs=1000):
        self.lr = lr
        self.epochs = epochs

    def fit(self, X, y):
        X = np.asarray(X, dtype=float)
        y = np.asarray(y, dtype=float)
        self.w = np.zeros(X.shape[1])
        self.b = 0.0
        for _ in range(self.epochs):
            pred = X @ self.w + self.b
            err = pred - y
            self.w -= self.lr * (X.T @ err) / len(y)
            self.b -= self.lr * err.mean()
        return self

    def predict(self, X):
        return np.asarray(X, dtype=float) @ self.w + self.b
```

## Logistic Regression

$$\hat{p} = \sigma(Xw + b), \quad L = -\frac{1}{n}\sum [y\log \hat{p} + (1-y)\log(1-\hat{p})]$$

```python
def sigmoid(z):
    return 1 / (1 + np.exp(-z))

class LogisticScratch:
    def __init__(self, lr=0.1, epochs=1000):
        self.lr = lr
        self.epochs = epochs

    def fit(self, X, y):
        X = np.asarray(X, dtype=float)
        y = np.asarray(y, dtype=float)
        self.w = np.zeros(X.shape[1])
        self.b = 0.0
        for _ in range(self.epochs):
            p = sigmoid(X @ self.w + self.b)
            self.w -= self.lr * (X.T @ (p - y)) / len(y)
            self.b -= self.lr * (p - y).mean()
        return self

    def predict_proba(self, X):
        return sigmoid(np.asarray(X, dtype=float) @ self.w + self.b)
```

## KNN

```python
import numpy as np

class KNNScratch:
    def __init__(self, k=5):
        self.k = k

    def fit(self, X, y):
        self.X = np.asarray(X, dtype=float)
        self.y = np.asarray(y)
        return self

    def predict(self, X):
        X = np.asarray(X, dtype=float)
        out = []
        for row in X:
            dist = np.sqrt(((self.X - row) ** 2).sum(axis=1))
            idx = np.argsort(dist)[: self.k]
            vals, counts = np.unique(self.y[idx], return_counts=True)
            out.append(vals[np.argmax(counts)])
        return np.array(out)
```

## K Means

```python
import numpy as np

class KMeansScratch:
    def __init__(self, k=3, seed=42, epochs=50):
        self.k = k
        self.seed = seed
        self.epochs = epochs

    def fit(self, X):
        X = np.asarray(X, dtype=float)
        rng = np.random.default_rng(self.seed)
        self.centers = X[rng.choice(len(X), self.k, replace=False)]
        for _ in range(self.epochs):
            dist = ((X[:, None, :] - self.centers[None, :, :]) ** 2).sum(axis=2)
            labels = dist.argmin(axis=1)
            new_centers = np.array([
                X[labels == i].mean(axis=0) if (labels == i).any() else self.centers[i]
                for i in range(self.k)
            ])
            if np.allclose(new_centers, self.centers):
                break
            self.centers = new_centers
        self.labels_ = labels
        return self
```

## Kapan Dipakai

* Belajar dan debugging.
* Model kecil di lingkungan tanpa library.
* Membangun intuisi sebelum memakai library.

## Kesalahan Umum

1. Learning rate terlalu besar sehingga divergen.
2. Lupa normalisasi fitur untuk KNN dan gradient descent.
3. Tidak menambahkan bias.
4. Salah menghitung gradien.
5. K Means tanpa standarisasi sehingga fitur besar mendominasi.

## Latihan

1. Bandingkan model dari nol dengan Scikit Learn di diabetes.
2. Tambahkan L2 regularization.
3. Tambahkan mini batch.
4. Ukur pengaruh learning rate.
5. Nilai KNN untuk k berbeda.

## Referensi

* notebook `notebooks/optional/01_ml_dari_nol.ipynb`.
* StatQuest playlist machine learning.
* rasbt/LLMs-from-scratch untuk intuisi training loop.

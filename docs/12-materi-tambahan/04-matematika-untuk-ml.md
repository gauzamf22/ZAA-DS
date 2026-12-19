# Matematika untuk Machine Learning

## Definisi

Matematika ML adalah tiga pilar: aljabar linear untuk representasi data, kalkulus untuk optimasi, dan probabilitas untuk ketidakpastian.

## Analogi

Data adalah titik di ruang koordinat. Model adalah bentuk geometris yang memisahkan atau memetakan titik. Pelatihan adalah memutar dan menggeser bentuk itu sedikit demi sedikit agar kesalahan mengecil, seperti menyetel kursi dan meja sampai nyaman.

## Fungsi dan Kegunaan

1. Memahami kenapa model belajar dan kapan gagal.
2. Menalar metrik, gradien, regularisasi, dan probabilitas.
3. Membaca paper dan dokumentasi lanjutan.

## Aljabar Linear

Vektor `x` berdimensi `d`, matriks fitur `X` berukuran `n x d`. Regresi linear memprediksi:

$$\hat{y} = Xw + b$$

Rumus normal persamaan:

$$w = (X^T X)^{-1} X^T y$$

Implementasi:

```python
import numpy as np
X = np.array([[1.0, 2.0], [3.0, 4.0], [5.0, 6.0]])
y = np.array([5.0, 11.0, 17.0])
w = np.linalg.pinv(X.T @ X) @ X.T @ y
print(w)
```

## Kalkulus dan Gradient Descent

Turunan menunjukkan arah perubahan. Gradient descent memperbarui parameter:

$$w \leftarrow w - \eta \nabla L(w)$$

```python
import numpy as np

X = np.array([[1.0], [2.0], [3.0], [4.0]])
y = np.array([2.0, 4.0, 6.0, 8.0])
w = 0.0
lr = 0.05
for epoch in range(100):
    pred = X[:, 0] * w
    grad = np.mean((pred - y) * X[:, 0])
    w -= lr * grad
print(round(w, 3))
```

## Probabilitas

Bayes:

$$P(A|B) = \frac{P(B|A) P(A)}{P(B)}$$

Binary cross entropy untuk klasifikasi:

$$L = -\frac{1}{n}\sum \left[y_i \log p_i + (1-y_i)\log(1-p_i)\right]$$

## Statistik dan Matriks

* Mean, variance, covariance, correlation.
* Eigenvector dan eigenvalue untuk PCA.
* Singular value decomposition untuk reduksi dimensi.

```python
import numpy as np
Xc = X - X.mean(axis=0)
U, S, Vt = np.linalg.svd(Xc, full_matrices=False)
print(S)
```

## Kapan Dipakai

* Saat debugging model tidak konvergen.
* Saat mengimplementasikan model dari nol.
* Saat menalar metrik dan kalibrasi.
* Saat membaca paper.

## Kesalahan Umum

1. Lupa normalisasi satuan sebelum gradient descent.
2. Menganggap matriks selalu bisa diinvers lalu error singular.
3. Salah dimensi broadcasting.
4. Menganggap korelasi sebagai sebab.
5. Tidak memahami skala learning rate.

## Latihan

1. Turunkan gradien MSE dan OLS.
2. Implementasikan gradient descent untuk regresi.
3. Hitung covariance dan correlation manual.
4. Implementasikan PCA dengan SVD.
5. Hitung cross entropy untuk dua prediksi.

## Referensi

* Mathematics for Machine Learning (Deisenroth, Faisal, Ong).
* 3Blue1Brown: Essence of Linear Algebra dan Calculus.
* StatQuest.

# Computer Vision

## Definisi

Computer vision adalah bidang AI yang membuat mesin memahami gambar dan video: klasifikasi, deteksi objek, segmentasi, dan pelacakan.

## Analogi

Klasifikasi gambar seperti memberi label pada kotak foto. Deteksi objek seperti melingkari wajah pada foto grup. Segmentasi seperti mewarnai tiap objek di foto.

## Fungsi dan Kegunaan

1. Inspeksi kualitas di pabrik.
2. Deteksi penyakit dari citra medis.
3. Pengenalan produk dan teks.
4. Kendaraan otonom.

## CNN dari Sederhana

```python
import numpy as np

def conv2d_simple(image, kernel):
    h, w = image.shape
    kh, kw = kernel.shape
    out = np.zeros((h - kh + 1, w - kw + 1))
    for i in range(out.shape[0]):
        for j in range(out.shape[1]):
            out[i, j] = (image[i:i+kh, j:j+kw] * kernel).sum()
    return out

img = np.random.default_rng(0).normal(size=(6, 6))
kernel = np.array([[1, 0, -1], [1, 0, -1], [1, 0, -1]])
print(conv2d_simple(img, kernel).shape)
```

## Transfer Learning

```python
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
from sklearn.neural_network import MLPClassifier
from sklearn.metrics import accuracy_score

digits = load_digits()
X_train, X_test, y_train, y_test = train_test_split(
    digits.data / 16.0, digits.target, test_size=0.2, random_state=42, stratify=digits.target
)
model = MLPClassifier(hidden_layer_sizes=(64,), max_iter=300, random_state=42)
model.fit(X_train, y_train)
print(accuracy_score(y_test, model.predict(X_test)))
```

Untuk gambar nyata, gunakan CNN atau vision transformer dari PyTorch. Notebook wajib hanya memakai digits agar ringan.

## Augmentasi

* Rotasi kecil, crop, flip.
* Perubahan kecerahan dan kontras.
* Hati hati flip horizontal untuk tulisan atau gambar medis.

## Kapan Dipakai

* Ada data gambar dan label.
* Masalah klasifikasi atau deteksi tidak bisa diselesaikan dengan fitur tabular sederhana.
* Cukup data atau siap transfer learning.

## Kesalahan Umum

1. Normalisasi tidak konsisten antara latih dan uji.
2. Augmentasi terlalu agresif.
3. Split acak pada frame video yang sama.
4. Evaluasi hanya akurasi tanpa per kelas.
5. Overfit pada kelas dominan.

## Latihan

1. Ubah ukuran digits dan bandingkan MLP.
2. Tambahkan noise ke gambar uji dan ukur ketahanan.
3. Buat confusion matrix digits.
4. Jelaskan kenapa CNN lebih hemat parameter.
5. Rencana transfer learning untuk dataset pilihanmu.

## Referensi

* PyTorch deep learning course (mrdbourke).
* fastai fastbook.
* Computer Vision: Algorithms and Applications (Szeliski).

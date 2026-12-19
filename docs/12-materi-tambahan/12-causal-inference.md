# Causal Inference

## Definisi

Causal inference adalah metode mengukur efek sebab akibat dari suatu intervensi, bukan sekadar menemukan korelasi. Pertanyaan kuncinya: apa yang terjadi pada unit yang sama jika menerima perlakuan dan tidak menerima perlakuan?

## Analogi

Korelasi seperti melihat orang yang rajin minum vitamin lebih jarang sakit. Bisa jadi mereka juga lebih sehat karena pola makan. Causal inference seperti memilih dua kelompok pelajar dengan latar setara lalu memberi kelompok satu vitamin dan satu plasebo.

## Fungsi dan Kegunaan

1. Mengevaluasi kebijakan dan kampanye.
2. Menghitung ROI intervensi.
3. Menghindari keputusan berdasarkan korelasi palsu.

## Potensi Outcome

$$ATE = E[Y(1) - Y(0)]$$

Kita tidak bisa melihat kedua outcome pada unit yang sama (fundamental problem of causal inference). Desain eksperimen dan kontrol statistik membantu memperkirakan itu.

## Difference in Differences

$$DiD = (E[Y_{t=1}|T] - E[Y_{t=0}|T]) - (E[Y_{t=1}|C] - E[Y_{t=0}|C])$$

```python
import pandas as pd

df = pd.DataFrame({
    "unit": ["T1", "T2", "T3", "C1", "C2", "C3"] * 2,
    "time": [0] * 6 + [1] * 6,
    "treatment": [1, 1, 1, 0, 0, 0] * 2,
    "outcome": [10, 12, 11, 9, 10, 8, 15, 17, 16, 11, 12, 10],
})
means = df.groupby(["treatment", "time"])["outcome"].mean().unstack()
did = (means.loc[1, 1] - means.loc[1, 0]) - (means.loc[0, 1] - means.loc[0, 0])
print(means)
print("DiD estimate:", round(did, 2))
```

## Parallel Trend

Asumsi utama DiD adalah tren kelompok kontrol dan treatment sejajar sebelum intervensi. Cek dengan plot tren pra perlakuan. Jika tidak sejajar, pertimbangkan synthetic control atau metode lain.

## Kapan Dipakai

* Ada intervensi yang tidak bisa diacak.
* Ada data sebelum dan sesudah.
* Ada kelompok pembanding yang meyakinkan.

## Kesalahan Umum

1. Menganggap regresi OLS sama dengan causal.
2. Confounding yang tidak diukur.
3. Melanggar parallel trend.
4. Post treatment bias.
5. Mengabaikan efek heterogen.

## Latihan

1. Hitung DiD manual dan dengan regresi interaksi.
2. Plot tren pra dan pasca.
3. Tambahkan covariate dan bandingkan.
4. Jelaskan confounder yang mungkin.
5. Kerjakan `notebooks/optional/05_causal_difference_in_differences.ipynb`.

## Referensi

* Causal Inference for the Brave and True (Facure).
* Causal Inference: The Mixtape (Cunningham).
* Potential Outcomes approach (Rubin).

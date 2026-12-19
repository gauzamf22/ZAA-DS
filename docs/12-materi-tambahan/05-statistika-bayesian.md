# Statistika Bayesian dan A/B Testing Bayesian

## Definisi

Statistika Bayesian memperbarui keyakinan (prior) dengan data (likelihood) menjadi keyakinan baru (posterior). Untuk data biner dipakai distribusi Beta sebagai prior dan Binomial sebagai likelihood, sehingga posterior juga Beta.

## Analogi

Frequentist bertanya "seberapa sering hasil seperti ini terjadi jika tidak ada efek?". Bayesian bertanya "setelah melihat bukti, seberapa percaya saya bahwa treatment lebih baik?". Analogi: kamu punya dugaan awal tentang peluang koin, lalu melempar koin beberapa kali dan memperbarui dugaan itu.

## Fungsi dan Kegunaan

1. Menjawab pertanyaan probabilitas langsung: peluang treatment lebih baik.
2. Interval kredibel yang lebih mudah ditafsirkan.
3. Keputusan berurutan yang tidak bergantung p value.

## Rumus

Prior Beta:

$$p \sim \text{Beta}(\alpha, \beta)$$

Setelah `k` sukses dari `n` percobaan:

$$p | data \sim \text{Beta}(\alpha + k, \beta + n - k)$$

Peluang treatment lebih baik diestimasi dengan simulasi posterior:

```python
import numpy as np

rng = np.random.default_rng(42)
control = rng.beta(100 + 1200, 900 + 10000 - 1200, size=20000)
treatment = rng.beta(100 + 1380, 900 + 10000 - 1380, size=20000)
print("Peluang treatment lebih baik:", np.mean(treatment > control))
print("Selisih rata rata:", np.mean(treatment - control))
print("Credible interval 95 persen:", np.quantile(treatment - control, [0.025, 0.975]))
```

## Decision Rule

1. Tetapkan prior.
2. Hitung posterior kedua grup.
3. Hitung peluang selisih positif dan expected uplift.
4. Bandingkan dengan biaya dan risiko.
5. Putuskan ship, iterate, atau hentikan.

## Kapan Dipakai

* Eksperimen dengan sampel kecil.
* Keputusan yang butuh probabilitas langsung.
* Analisis berulang tanpa masalah p-hacking berlebih.

## Kesalahan Umum

1. Prior yang terlalu kuat tanpa justifikasi.
2. Menganggap posterior probabilitas benar mutlak.
3. Menghentikan percobaan terus menerus tanpa aturan.
4. Mengabaikan metrik guardrail seperti refund.

## Latihan

1. Ubah prior menjadi lemah dan ulangi simulasi.
2. Bandingkan hasil Bayesian dengan uji proporsi frequentist.
3. Hitung expected loss dari keputusan salah.
4. Tambahkan guardrail revenue per user.
5. Buat laporan keputusan satu halaman.

## Referensi

* Allen Downey, Think Bayes.
* Evan Miller, Bayesian A/B testing.
* notebook `notebooks/optional/02_bayesian_ab_testing.ipynb`.

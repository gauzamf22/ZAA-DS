# Persiapan Interview Data Science, ML, SQL, dan Statistika

Dokumen ini berisi bank pertanyaan, kerangka jawaban, dan latihan mock interview.

## Struktur Jawaban STAR

* Situation: konteks singkat.
* Task: tugas dan batasan.
* Action: tindakan teknis yang kamu lakukan.
* Result: angka hasil dan pelajaran.

## Pertanyaan Data Science Umum

1. Apa perbedaan supervised dan unsupervised? Beri contoh industri.
2. Bagaimana kamu memulai proyek data science baru?
3. Bagaimana mengubah pertanyaan bisnis menjadi metrik?
4. Apa itu data leakage dan bagaimana mencegahnya?
5. Bagaimana menangani data tidak seimbang?
6. Bagaimana memilih metrik klasifikasi?
7. Apa itu overfitting dan bagaimana mendeteksinya?
8. Bagaimana melakukan validasi model time series?
9. Bagaimana kamu menjelaskan model ke stakeholder non teknis?
10. Apa itu CRISP DM?

## Pertanyaan Machine Learning

1. Jelaskan bias variance tradeoff.
2. Kenapa Random Forest mengurangi variance?
3. Bagaimana gradient boosting bekerja?
4. Apa perbedaan LightGBM dan Random Forest?
5. Kenapa perlu scaling untuk Logistic Regression tetapi tidak untuk pohon?
6. Apa fungsi cross validation?
7. Kapan memakai StratifiedKFold dan GroupKFold?
8. Apa itu kalibrasi probabilitas?
9. Bagaimana menginterpretasikan feature importance?
10. Apa risiko deploy model tanpa monitoring?

## Pertanyaan SQL

1. Bedakan WHERE dan HAVING.
2. Bedakan INNER JOIN dan LEFT JOIN.
3. Tulis query running total dengan window function.
4. Tulis query top 3 per grup.
5. Bagaimana menangani NULL di SQL?
6. Apa itu CTE dan kapan dipakai?
7. Bagaimana menemukan duplikat?
8. Bagaimana menghitung retensi cohort?
9. Apa itu indeks dan kapan membantu?
10. Bagaimana mengoptimalkan query lambat?

## Pertanyaan Statistika

1. Bedakan mean, median, dan modus.
2. Apa itu p value secara jujur?
3. Bedakan Type I dan Type II error.
4. Bagaimana menghitung ukuran sampel A/B test?
5. Apa itu confidence interval?
6. Apa itu CLT dan kenapa penting?
7. Bedakan korelasi dan sebab akibat.
8. Kapan memakai t test Welch?
9. Kapan memakai chi square?
10. Apa itu power analysis?

## Jawaban Ringkas untuk Pertanyaan Kunci

| Pertanyaan | Jawaban ringkas |
|---|---|
| leakage | informasi target atau masa depan masuk fitur; cegah dengan split sebelum preprocessing dan pipeline |
| imbalance | pakai PR AUC, class weight, threshold tuning; jangan hanya accuracy |
| bias variance | model terlalu sederhana underfitting, terlalu kompleks overfitting; seimbangkan dengan CV |
| GBDT | pohon berurutan memperbaiki residual model sebelumnya dengan learning rate kecil |
| WHERE vs HAVING | WHERE menyaring baris sebelum agregasi, HAVING menyaring hasil agregasi |
| p value | peluang melihat data sejauh ini jika hipotesis nol benar, bukan peluang hipotesis benar |
| Type I dan II | Type I false positive, Type II false negative; keduanya tradeoff lewat alpha dan power |
| time series CV | TimeSeriesSplit, tidak boleh shuffle masa depan ke latih |

## Mock Interview 45 Menit

1. Menit 0 sampai 5: ceritakan proyek portofolio terbaikmu.
2. Menit 5 sampai 15: tanya jawab konsep ML.
3. Menit 15 sampai 25: live SQL.
4. Menit 25 sampai 35: studi kasus metrik bisnis.
5. Menit 35 sampai 45: pertanyaan perilaku dan pertanyaan balik.

## Checklist Portofolio

* [ ] Dua proyek end to end dengan README jelas.
* [ ] Satu proyek deployment atau API.
* [ ] Satu laporan A/B test.
* [ ] Satu proyek SQL.
* [ ] Satu proyek AI modern (NLP, CV, atau RAG).
* [ ] Slide atau video 5 menit untuk proyek utama.

# ARA Practice Dataset

Dataset simulasi untuk latihan notebook 16 dan 17 sebelum lomba ARA ITS 8.0.

## File

| File | Baris | Fungsi |
|---|---:|---|
| `train.csv` | 2000 | data latih berlabel `churn`, termasuk 10 duplikat, missing value, outlier, dan kolom jebakan |
| `test.csv` | 800 | data uji tanpa `churn` dan tanpa `cancellation_reason` |
| `sample_submission.csv` | 800 | contoh format submission: `customer_id`, `churn` |
| `private_test_labels.csv` | 800 | label uji untuk skor simulasi; JANGAN dipakai sebagai fitur |

## Konvensi Submission

* Dua kolom: `customer_id` dan `churn`.
* `churn` berisi probabilitas 0 sampai 1.
* Urutan baris dan `customer_id` sama dengan `test.csv`.

## Kamus Data

| Kolom | Arti |
|---|---|
| `customer_id` | identitas pelanggan |
| `tenure_months` | lama berlangganan dalam bulan |
| `monthly_charges` | biaya bulanan |
| `total_charges` | total biaya, 3 persen missing, ada outlier |
| `contract_type` | tipe kontrak: Month-to-month, One year, Two year |
| `payment_method` | metode pembayaran |
| `internet_service` | layanan internet: DSL, Fiber optic, None |
| `num_support_tickets` | jumlah tiket dukungan |
| `late_payments` | jumlah keterlambatan bayar |
| `is_senior` | status senior 0 atau 1 |
| `has_partner` | punya pasangan 0 atau 1 |
| `city_tier` | tier kota 1, 2, 3; 2 persen missing |
| `signup_date` | tanggal mendaftar |
| `cancellation_reason` | hanya terisi ketika churn 1; contoh data leakage, wajib di-drop |

## Aturan Simulasi

1. Split stratifikasi 5 fold dengan seed 42.
2. Semua preprocessing di dalam Pipeline agar tidak leakage.
3. Kolom `cancellation_reason` dan `private_test_labels.csv` dilarang dipakai sebagai fitur.
4. Validasi submission sebelum menyimpan.
5. Catat hipotesis, skor CV, dan keputusan di learning log.

## Peringatan Leakage

`cancellation_reason` hanya terisi jika `churn` bernilai 1. Jika kolom ini dipakai, model seperti mendapat kunci jawaban. Di data nyata, kolom seperti ini sering muncul setelah kejadian dan tidak tersedia saat prediksi. Selalu tanya: apakah kolom ini sudah ada saat prediksi?

Data dihasilkan deterministik oleh `src/data.py` dengan seed 42. Skor simulasi dihitung dengan `src/ara.py`.

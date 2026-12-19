# Dataset Lokal

Semua dataset diunduh manual lewat `scripts/fetch_data.py`, disimpan lokal, dan tidak diunduh ulang saat notebook dijalankan.

| File | Sumber | Baris | Kolom | Target | Missing | Lisensi |
|---|---|---:|---|---|---:|---|
| `data/raw/titanic.csv` | https://raw.githubusercontent.com/datasciencedojo/datasets/master/titanic.csv | 891 | 12 | `Survived` | 866 | Publik untuk pembelajaran (datasciencedojo/datasets) |
| `data/raw/tips.csv` | https://raw.githubusercontent.com/mwaskom/seaborn-data/master/tips.csv | 244 | 7 | `tip` | 0 | BSD 3-Clause (seaborn-data) |
| `data/raw/penguins.csv` | https://raw.githubusercontent.com/mwaskom/seaborn-data/master/penguins.csv | 344 | 7 | `species` | 19 | CC0 (seaborn-data, dataset Palmer Penguins) |
| `data/raw/telco_churn.csv` | https://raw.githubusercontent.com/IBM/telco-customer-churn-on-icp4d/master/data/Telco-Customer-Churn.csv | 7043 | 21 | `Churn` | 0 | IBM sample dataset, publik untuk pembelajaran |
| `data/raw/sms_spam.tsv` | https://raw.githubusercontent.com/justmarkham/pycon-2016-tutorial/master/data/sms.tsv | 5572 | 2 | `label` | 0 | UCI SMS Spam Collection, publik untuk pembelajaran |

## Catatan Kolom

* `titanic.csv`: target `Survived` biner; kolom `Age`, `Cabin`, `Embarked` memiliki missing.
* `tips.csv`: target regresi `tip`; kolom kategorikal `sex`, `smoker`, `day`, `time`.
* `penguins.csv`: target klasifikasi `species`; beberapa kolom numerik memiliki missing.
* `telco_churn.csv`: target `Churn`; `TotalCharges` dibaca sebagai string karena berisi spasi, harus dikonversi ke numerik.
* `sms_spam.tsv`: tab separated tanpa header, diganti nama kolom menjadi `label` dan `text`; label `ham` dan `spam`.

## Data Tambahan

* `data/ara_practice/` dibuat oleh `scripts/make_extra_data.py` dengan seed 42.
* `data/processed/penguins_clean.csv` dibuat notebook 04.
* `data/processed/belajar.db` dibuat `scripts/setup_sql.py`.

## Lisensi

Semua dataset dipakai untuk pembelajaran. Sumber dan lisensi tercantum di tabel. Jangan menjual ulang dataset.

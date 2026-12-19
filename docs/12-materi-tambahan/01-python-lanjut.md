# Python Lanjut untuk Data Science

## Definisi

Python lanjut adalah pemanfaatan fitur bahasa untuk menulis kode yang bersih, modular, efisien, dan aman: type hint, dataclass, generator, context manager, decorator, error handling, modul dan package, serta testing.

## Analogi

Python dasar seperti memakai pisau dapur satu alat untuk semua. Python lanjut seperti menata dapur: setiap alat punya tempat, resep ditulis baku, dan ada prosedur kebersihan yang mencegah kontaminasi.

## Fungsi dan Kegunaan

1. Kode lebih mudah dibaca dan dirawat tim.
2. Memproses data besar dengan hemat memori lewat generator.
3. Mengelola file dan koneksi dengan aman lewat context manager.
4. Menghindari bug diam diam dengan type hint dan test.

## Type Hint dan Dataclass

```python
from dataclasses import dataclass

@dataclass
class Experiment:
    name: str
    cv_score: float
    notes: str = ""

exp = Experiment(name="baseline", cv_score=0.812)
print(exp)
```

Type hint bukan pengecekan runtime, tetapi dokumentasi yang bisa dicek mypy dan membantu editor.

## Generator

```python
def read_large_lines(path):
    with open(path, encoding="utf-8") as f:
        for line in f:
            yield line.strip()

for line in read_large_lines("data/raw/sms_spam.tsv"):
    pass
```

Generator mengembalikan item satu per satu sehingga memori hemat untuk file besar.

## Context Manager

```python
import sqlite3
from contextlib import contextmanager

@contextmanager
def connect(path):
    conn = sqlite3.connect(path)
    try:
        yield conn
    finally:
        conn.close()

with connect("data/processed/belajar.db") as conn:
    print(conn.execute("SELECT COUNT(*) FROM titanic").fetchone())
```

## Decorator

```python
import time
from functools import wraps

def timer(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = fn(*args, **kwargs)
        print(f"{fn.__name__}: {time.perf_counter() - start:.3f} detik")
        return result
    return wrapper

@timer
def train_model(n):
    return sum(range(n))
```

## Kapan Dipakai

* Type hint dan dataclass saat membuat modul bersama.
* Generator saat membaca file atau stream besar.
* Context manager untuk koneksi database, file, dan lock.
* Decorator untuk logging, timing, cache, dan validasi.
* Test untuk fungsi yang dipakai ulang.

## Kesalahan Umum

1. Mutable default argument `def f(items=[])` yang dibagi antar panggilan.
2. Menangkap `except Exception` lalu diam saja.
3. Menyimpan data rahasia di log.
4. Menggunakan `eval` pada input pengguna.
5. Mengimpor `*` sehingga menimpa nama.

## Latihan

1. Ubah loader dataset menjadi dataclass `DatasetSpec`.
2. Tulis generator yang membaca CSV baris per baris.
3. Buat decorator yang mencetak waktu eksekusi `fit`.
4. Tambahkan type hint pada tiga fungsi di `src/evaluation.py`.
5. Tulis unit test untuk decorator timer.

## Referensi

* Python Documentation: dataclasses, typing, contextlib, functools.
* Asabeneh/30-Days-Of-Python.
* Effective Python (Brett Slatkin).

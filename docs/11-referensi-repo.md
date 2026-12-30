# Referensi Repo Eksternal

Repo referensi di-clone oleh `scripts/clone_references.py` ke folder `references/`. Folder `references/` di-ignore dari Git; hanya file README ini yang di-track. Semua clone memakai `--depth 1 --single-branch` dan `GIT_LFS_SKIP_SMUDGE=1`.

## Daftar Repo

| No | Repo | Alasan | Urutan baca | Mapping notebook |
|---:|---|---|---:|---|
| 1 | `microsoft/Data-Science-For-Beginners` | kurikulum luas untuk pemula | 1 | 00, 01, 03, 05 |
| 2 | `Asabeneh/30-Days-Of-Python` | latihan Python harian | 2 | 01 |
| 3 | `rougier/numpy-100` | 100 latihan NumPy | 3 | 02 |
| 4 | `guipsamora/pandas_exercises` | latihan Pandas dari nyata | 4 | 03, 04 |
| 5 | `jakevdp/PythonDataScienceHandbook` | referensi Pandas dan visualisasi | 5 | 03, 05 |
| 6 | `AllenDowney/ThinkStats2` | statistika dengan kode | 6 | 06 |
| 7 | `microsoft/ML-For-Beginners` | kurikulum ML aplikatif | 7 | 08 sampai 11 |
| 8 | `ageron/handson-ml3` | ML end to end modern | 8 | 08 sampai 11, 15 |
| 9 | `DataTalksClub/machine-learning-zoomcamp` | pipeline dan deployment | 9 | 08, 11, 16 |
| 10 | `matheusfacure/python-causality-handbook` | causal inference praktis | 10 | optional 05 |
| 11 | `DataTalksClub/mlops-zoomcamp` | MLOps praktis | 11 | 11, 16, 17 |
| 12 | `GokuMohandas/Made-With-ML` | ML produksi | 12 | 08 sampai 11 |
| 13 | `ossu/data-science` | peta belajar umum | 13 | 00 |
| 14 | `mrdbourke/pytorch-deep-learning` | deep learning dengan PyTorch | 14 | 15 |
| 15 | `karpathy/nn-zero-to-hero` | neural network dari nol | 15 | 15, optional 03 |
| 16 | `fastai/fastbook` | deep learning aplikatif | 16 | 15 |
| 17 | `huggingface/course` | NLP dan Transformer | 17 | 14, 18 |
| 18 | `huggingface/transformers` | dokumentasi library | 18 | 14, 18 |
| 19 | `rasbt/LLMs-from-scratch` | membangun LLM dari nol | 19 | 18, optional 03 |
| 20 | `huggingface/peft` | fine tuning efisien | 20 | 18 |
| 21 | `unslothai/unsloth` | fine tuning cepat | 21 | 18 |
| 22 | `huggingface/optimum` | optimasi inference | 22 | 18 |
| 23 | `microsoft/onnxruntime` | inference lintas platform | 23 | 17 |
| 24 | `vllm-project/vllm` | serving LLM | 24 | 17, 18 |
| 25 | `chiphuyen/dmls-book` | design ML systems | 25 | 17 |
| 26 | `chiphuyen/machine-learning-systems-design` | desain sistem ML | 26 | 17 |
| 27 | `gradio-app/gradio` | demo antarmuka model | 27 | 17 |
| 28 | `abhishekkrthakur/approachingalmost` | strategi lomba Kaggle | 28 | 16, 17 |

## Cara Clone

```bash
python scripts/clone_references.py
python scripts/clone_references.py --check
```

Jika clone gagal, script mencatat di laporan dan melanjutkan repo berikutnya. Ulangi yang gagal satu kali.

## Urutan Belajar

1. Fase fondasi: repo 1 sampai 6.
2. Fase ML: repo 7 sampai 9.
3. Fase Lomba dan MLOps: repo 10 sampai 13.
4. Fase AI modern: repo 14 sampai 28.

Setelah clone selesai, file `references/README.md` akan memuat commit hash dan ukuran tiap repo.

# Repo Referensi

Repo referensi di-clone ke folder ini oleh `scripts/clone_references.py`. Seluruh isi folder di-ignore dari Git kecuali file README ini.

## Cara Clone

```bash
python scripts/clone_references.py
python scripts/clone_references.py --check
```

## Daftar Repo dan Urutan Baca

| Urutan | Repo | Alasan | Mapping notebook |
|---:|---|---|---|
| 1 | `microsoft/Data-Science-For-Beginners` | kurikulum luas untuk pemula | 00, 01, 03, 05 |
| 2 | `Asabeneh/30-Days-Of-Python` | latihan Python harian | 01 |
| 3 | `rougier/numpy-100` | 100 latihan NumPy | 02 |
| 4 | `guipsamora/pandas_exercises` | latihan Pandas dari nyata | 03, 04 |
| 5 | `jakevdp/PythonDataScienceHandbook` | referensi Pandas dan visualisasi | 03, 05 |
| 6 | `AllenDowney/ThinkStats2` | statistika dengan kode | 06 |
| 7 | `microsoft/ML-For-Beginners` | kurikulum ML aplikatif | 08 sampai 11 |
| 8 | `ageron/handson-ml3` | ML end to end modern | 08 sampai 11, 15 |
| 9 | `DataTalksClub/machine-learning-zoomcamp` | pipeline dan deployment | 08, 11, 16 |
| 10 | `matheusfacure/python-causality-handbook` | causal inference praktis | optional 05 |
| 11 | `DataTalksClub/mlops-zoomcamp` | MLOps praktis | 11, 16, 17 |
| 12 | `GokuMohandas/Made-With-ML` | ML produksi | 08 sampai 11 |
| 13 | `ossu/data-science` | peta belajar umum | 00 |
| 14 | `mrdbourke/pytorch-deep-learning` | deep learning dengan PyTorch | 15 |
| 15 | `karpathy/nn-zero-to-hero` | neural network dari nol | 15, optional 03 |
| 16 | `fastai/fastbook` | deep learning aplikatif | 15 |
| 17 | `huggingface/course` | NLP dan Transformer | 14, 18 |
| 18 | `huggingface/transformers` | dokumentasi library | 14, 18 |
| 19 | `rasbt/LLMs-from-scratch` | membangun LLM dari nol | 18, optional 03 |
| 20 | `huggingface/peft` | fine tuning efisien | 18 |
| 21 | `unslothai/unsloth` | fine tuning cepat | 18 |
| 22 | `huggingface/optimum` | optimasi inference | 18 |
| 23 | `microsoft/onnxruntime` | inference lintas platform | 17 |
| 24 | `vllm-project/vllm` | serving LLM | 17, 18 |
| 25 | `chiphuyen/dmls-book` | design ML systems | 17 |
| 26 | `chiphuyen/machine-learning-systems-design` | desain sistem ML | 17 |
| 27 | `gradio-app/gradio` | demo antarmuka model | 17 |
| 28 | `abhishekkrthakur/approachingalmost` | strategi lomba Kaggle | 16, 17 |

## Status Clone

Jalankan `python scripts/clone_references.py --check` untuk verifikasi. Setelah clone berhasil, status dan commit hash dicatat di bagian bawah file ini oleh script. Jika clone gagal karena jaringan, script mencatat kegagalan dan notebook tetap bisa dipelajari tanpa repo referensi.

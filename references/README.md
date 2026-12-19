# Repo Referensi

Repo referensi di-clone ke folder ini oleh `scripts/clone_references.py`. Seluruh isi folder di-ignore dari Git kecuali file README ini.

Mode: `check`. Jumlah repo: 28.

| No | Repo | URL | Alasan | Status | Commit | Ukuran MB |
|---:|---|---|---|---|---|---:|
| 1 | `microsoft/Data-Science-For-Beginners` | https://github.com/microsoft/Data-Science-For-Beginners | kurikulum luas untuk pemula | belum lengkap | `` | 0.0 |
| 2 | `Asabeneh/30-Days-Of-Python` | https://github.com/Asabeneh/30-Days-Of-Python | latihan Python harian | ada | `50c11a8` | 97.9 |
| 3 | `rougier/numpy-100` | https://github.com/rougier/numpy-100 | 100 latihan NumPy | ada | `cf3b5a2` | 0.2 |
| 4 | `guipsamora/pandas_exercises` | https://github.com/guipsamora/pandas_exercises | latihan Pandas dari nyata | ada | `daf0fd2` | 97.8 |
| 5 | `jakevdp/PythonDataScienceHandbook` | https://github.com/jakevdp/PythonDataScienceHandbook | referensi Pandas dan visualisasi | ada | `d662314` | 62.4 |
| 6 | `AllenDowney/ThinkStats2` | https://github.com/AllenDowney/ThinkStats2 | statistika dengan kode | ada | `89b34f9` | 404.2 |
| 7 | `microsoft/ML-For-Beginners` | https://github.com/microsoft/ML-For-Beginners | kurikulum ML aplikatif | belum lengkap | `` | 0.0 |
| 8 | `ageron/handson-ml3` | https://github.com/ageron/handson-ml3 | ML end to end modern | ada | `ef1c9f5` | 47.4 |
| 9 | `DataTalksClub/machine-learning-zoomcamp` | https://github.com/DataTalksClub/machine-learning-zoomcamp | pipeline dan deployment | ada | `f5c2dce` | 152.2 |
| 10 | `matheusfacure/python-causality-handbook` | https://github.com/matheusfacure/python-causality-handbook | causal inference praktis | ada | `4df1445` | 65.7 |
| 11 | `DataTalksClub/mlops-zoomcamp` | https://github.com/DataTalksClub/mlops-zoomcamp | MLOps praktis | ada | `1d2234a` | 28.9 |
| 12 | `GokuMohandas/Made-With-ML` | https://github.com/GokuMohandas/Made-With-ML | ML produksi | ada | `3361aeb` | 3.9 |
| 13 | `ossu/data-science` | https://github.com/ossu/data-science | peta belajar umum | ada | `ccb52fe` | 1.0 |
| 14 | `mrdbourke/pytorch-deep-learning` | https://github.com/mrdbourke/pytorch-deep-learning | deep learning dengan PyTorch | belum lengkap | `` | 0.0 |
| 15 | `karpathy/nn-zero-to-hero` | https://github.com/karpathy/nn-zero-to-hero | neural network dari nol | ada | `73c3fcc` | 1.8 |
| 16 | `fastai/fastbook` | https://github.com/fastai/fastbook | deep learning aplikatif | ada | `971f028` | 99.6 |
| 17 | `huggingface/course` | https://github.com/huggingface/course | NLP dan Transformer | ada | `8b893f0` | 24.8 |
| 18 | `huggingface/transformers` | https://github.com/huggingface/transformers | dokumentasi library | ada | `71c2a8c` | 115.1 |
| 19 | `rasbt/LLMs-from-scratch` | https://github.com/rasbt/LLMs-from-scratch | membangun LLM dari nol | ada | `5c08640` | 9.7 |
| 20 | `huggingface/peft` | https://github.com/huggingface/peft | fine tuning efisien | ada | `30d89ba` | 37.1 |
| 21 | `unslothai/unsloth` | https://github.com/unslothai/unsloth | fine tuning cepat | ada | `2948fac` | 327.8 |
| 22 | `huggingface/optimum` | https://github.com/huggingface/optimum | optimasi inference | ada | `483a0ee` | 1.0 |
| 23 | `microsoft/onnxruntime` | https://github.com/microsoft/onnxruntime | inference lintas platform | belum lengkap | `` | 0.0 |
| 24 | `vllm-project/vllm` | https://github.com/vllm-project/vllm | serving LLM | belum lengkap | `` | 0.0 |
| 25 | `chiphuyen/dmls-book` | https://github.com/chiphuyen/dmls-book | design ML systems | belum lengkap | `` | 0.0 |
| 26 | `chiphuyen/machine-learning-systems-design` | https://github.com/chiphuyen/machine-learning-systems-design | desain sistem ML | belum lengkap | `` | 0.0 |
| 27 | `gradio-app/gradio` | https://github.com/gradio-app/gradio | demo antarmuka model | belum lengkap | `` | 0.0 |
| 28 | `abhishekkrthakur/approachingalmost` | https://github.com/abhishekkrthakur/approachingalmost | strategi lomba Kaggle | belum lengkap | `` | 0.0 |

## Cara Clone

```bash
python scripts/clone_references.py
python scripts/clone_references.py --check
```

## Catatan

Clone memakai `--depth 1 --single-branch` dan `GIT_LFS_SKIP_SMUDGE=1`. Jika satu repo gagal, script mencatat dan melanjutkan. Ulangi yang gagal satu kali.

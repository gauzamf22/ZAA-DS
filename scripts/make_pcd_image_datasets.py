"""Pembuat dataset gambar ringan untuk praktik Pengolahan Citra Digital (PCD) dan Computer Vision.

Menghasilkan:
  1. data/images_pcd/pcd_samples/ (6 citra PNG khusus eksperimen akuisisi, kontras, noise, FFT, morfologi, segmentasi)
  2. data/images_pcd/pcd_samples_index.csv (indeks metadata 6 gambar PCD)
  3. data/images_pcd/digits_mini/ (100 gambar PNG 32x32 angka tulisan tangan nyata kelas 0 sampai 9)
  4. data/images_pcd/digits_mini_labels.csv (label CSV siap untuk PIL/PyTorch Dataset/HOG+SVM)
"""
from __future__ import annotations

import csv
from pathlib import Path

import numpy as np
from PIL import Image
from sklearn.datasets import load_digits

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "data" / "images_pcd"
PCD_DIR = OUT_DIR / "pcd_samples"
DIGITS_DIR = OUT_DIR / "digits_mini"


def generate_pcd_samples() -> list[dict[str, object]]:
    PCD_DIR.mkdir(parents=True, exist_ok=True)
    H, W = 192, 192
    yy, xx = np.mgrid[0:H, 0:W]
    rng = np.random.default_rng(42)
    rows: list[dict[str, object]] = []

    # 1. Citra Geometri & Warna RGB (untuk Ruang Warna RGB/HSV, Otsu, Contours)
    img1 = np.zeros((H, W, 3), dtype=np.uint8)
    bg = np.clip((xx / W) * 75 + 25, 0, 255).astype(np.uint8)
    img1[:, :, 0] = bg
    img1[:, :, 1] = bg
    img1[:, :, 2] = np.clip(bg + 18, 0, 255)
    c1 = (xx - 60) ** 2 + (yy - 96) ** 2 <= 36 ** 2
    s1 = (xx >= 112) & (xx <= 168) & (yy >= 44) & (yy <= 116)
    tri = (yy >= 130) & (yy <= 176) & (xx >= 90 - (yy - 130) * 0.7) & (xx <= 90 + (yy - 130) * 0.7)
    img1[c1] = [215, 65, 55]
    img1[s1] = [45, 165, 105]
    img1[tri] = [55, 125, 220]
    Image.fromarray(img1, mode="RGB").save(PCD_DIR / "01_geometri_warna.png", optimize=True)
    rows.append({"filename": "data/images_pcd/pcd_samples/01_geometri_warna.png", "topik_pcd": "Akuisisi, RGB/HSV, Contours", "mode": "RGB", "width": W, "height": H})

    # 2. Citra Gelap Berkontras Rendah (untuk Gamma, Contrast Stretching, Histogram Equalization, CLAHE)
    gray1 = (0.299 * img1[:, :, 0] + 0.587 * img1[:, :, 1] + 0.114 * img1[:, :, 2]).astype(np.uint8)
    dark = np.clip(gray1.astype(float) * 0.34 + 12, 0, 255).astype(np.uint8)
    Image.fromarray(dark, mode="L").save(PCD_DIR / "02_low_contrast_gelap.png", optimize=True)
    rows.append({"filename": "data/images_pcd/pcd_samples/02_low_contrast_gelap.png", "topik_pcd": "Gamma, Contrast Stretching, CLAHE", "mode": "Grayscale", "width": W, "height": H})

    # 3. Citra Noise Salt & Pepper (untuk Median Filter vs Gaussian Blur)
    noisy = gray1.copy()
    noisy[rng.random((H, W)) < 0.05] = 255
    noisy[rng.random((H, W)) < 0.05] = 0
    Image.fromarray(noisy, mode="L").save(PCD_DIR / "03_noise_salt_pepper.png", optimize=True)
    rows.append({"filename": "data/images_pcd/pcd_samples/03_noise_salt_pepper.png", "topik_pcd": "Median Filter vs Gaussian Blur", "mode": "Grayscale", "width": W, "height": H})

    # 4. Citra Pola Tekstur & Frekuensi Periodik (untuk Sobel, Canny, FFT 2D, GLCM)
    wave = 128 + 55 * np.sin(2 * np.pi * xx / 16.0) + 45 * np.cos(2 * np.pi * yy / 24.0)
    checker = (((xx // 24) + (yy // 24)) % 2) * 35
    tex = np.clip(wave + checker, 0, 255).astype(np.uint8)
    Image.fromarray(tex, mode="L").save(PCD_DIR / "04_tekstur_garis_fft.png", optimize=True)
    rows.append({"filename": "data/images_pcd/pcd_samples/04_tekstur_garis_fft.png", "topik_pcd": "Sobel, Canny, FFT Frekuensi, GLCM", "mode": "Grayscale", "width": W, "height": H})

    # 5. Citra Biner untuk Morfologi (Erosi, Dilasi, Opening, Closing)
    morph = np.zeros((H, W), dtype=np.uint8)
    morph[(xx - 64) ** 2 + (yy - 96) ** 2 <= 38 ** 2] = 255
    morph[(xx >= 120) & (xx <= 170) & (yy >= 52) & (yy <= 140)] = 255
    # Tambahkan lubang kecil di dalam objek (untuk uji Closing) dan bintik putih di latar (untuk uji Opening)
    morph[92:97, 60:65] = 0
    morph[88:93, 142:147] = 0
    morph[14:18, 18:22] = 255
    morph[170:174, 150:154] = 255
    morph[22:25, 165:168] = 255
    Image.fromarray(morph, mode="L").save(PCD_DIR / "05_morfologi_biner.png", optimize=True)
    rows.append({"filename": "data/images_pcd/pcd_samples/05_morfologi_biner.png", "topik_pcd": "Erosi, Dilasi, Opening, Closing", "mode": "Binary", "width": W, "height": H})

    # 6. Citra Multi Objek Terpisah (untuk Threshold Otsu, Connected Components, Watershed)
    seg = np.full((H, W), 38, dtype=np.uint8)
    centers = [(48, 52, 22, 210), (138, 56, 26, 225), (60, 140, 24, 195), (140, 142, 22, 235)]
    for cx, cy, rad, val in centers:
        seg[(xx - cx) ** 2 + (yy - cy) ** 2 <= rad ** 2] = val
    seg = np.clip(seg.astype(float) + rng.normal(0, 7, (H, W)), 0, 255).astype(np.uint8)
    Image.fromarray(seg, mode="L").save(PCD_DIR / "06_objek_segmentasi.png", optimize=True)
    rows.append({"filename": "data/images_pcd/pcd_samples/06_objek_segmentasi.png", "topik_pcd": "Otsu Threshold, Connected Components, Watershed", "mode": "Grayscale", "width": W, "height": H})

    with (OUT_DIR / "pcd_samples_index.csv").open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["filename", "topik_pcd", "mode", "width", "height"])
        writer.writeheader()
        writer.writerows(rows)
    return rows


def generate_digits_mini() -> list[dict[str, object]]:
    DIGITS_DIR.mkdir(parents=True, exist_ok=True)
    digits = load_digits()
    images = digits.images
    targets = digits.target
    rows: list[dict[str, object]] = []

    # Ambil tepat 10 gambar nyata per kelas (0 sampai 9) = 100 gambar PNG 32x32 super ringan
    for cls in range(10):
        idxs = np.where(targets == cls)[0][:10]
        for rank, idx in enumerate(idxs):
            arr = np.clip(images[idx] * (255.0 / 16.0), 0, 255).astype(np.uint8)
            im = Image.fromarray(arr, mode="L").resize((32, 32), Image.Resampling.BILINEAR)
            fname = f"digit_{cls}_{rank:02d}.png"
            im.save(DIGITS_DIR / fname, optimize=True)
            rows.append(
                {
                    "filepath": f"data/images_pcd/digits_mini/{fname}",
                    "label": int(cls),
                    "split": "train" if rank < 8 else "val",
                    "width": 32,
                    "height": 32,
                }
            )

    with (OUT_DIR / "digits_mini_labels.csv").open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["filepath", "label", "split", "width", "height"])
        writer.writeheader()
        writer.writerows(rows)
    return rows


def main() -> None:
    pcd_rows = generate_pcd_samples()
    dig_rows = generate_digits_mini()
    total_kb = sum(p.stat().st_size for p in OUT_DIR.rglob("*") if p.is_file()) / 1024.0
    print(f"OK: {len(pcd_rows)} citra PCD + {len(dig_rows)} citra Digits Mini berhasil dibuat ({total_kb:.1f} KB total).")


if __name__ == "__main__":
    main()

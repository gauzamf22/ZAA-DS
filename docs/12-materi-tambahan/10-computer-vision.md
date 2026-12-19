# Computer Vision: Pipeline 12 Tahap dari Image Enhancement sampai Deployment

Dokumen ini adalah panduan tahap demi tahap computer vision (CV) yang dipakai di notebook 19 dan optional 06. Fokusnya bukan hanya "pakai CNN", tetapi urutan kerja yang benar: mulai dari pertanyaan bisnis, data, enhancement, augmentasi, feature engineering, model, evaluasi, sampai deploy. Setiap tahap punya tujuan, input, output, cara mengerjakan, kesalahan umum, dan kriteria lulus.

## Kamus Istilah

| Istilah | Arti singkat |
|---|---|
| `pixel` | satu titik gambar dengan nilai intensitas |
| `channel` | lapisan warna: 1 grayscale, 3 RGB, 4 RGBA |
| `dtype` | tipe angka pixel: `uint8` 0 sampai 255, `float32` 0 sampai 1 atau ternormalisasi |
| `resize` | mengubah ukuran gambar |
| `interpolation` | cara menghitung pixel baru saat resize: nearest, bilinear, bicubic, lanczos |
| `enhancement` | memperbaiki kualitas visual/sinyal gambar: kontras, gamma, denoise, sharpen |
| `augmentation` | menambah variasi data latih agar model generalisasi |
| `CLAHE` | Contrast Limited Adaptive Histogram Equalization, pemerataan histogram lokal |
| `denoise` | mengurangi noise acak pada gambar |
| `unsharp mask` | menajamkan tepi dengan mengurangkan versi blur |
| `HOG` | Histogram of Oriented Gradients, fitur bentuk klasik |
| `CNN` | Convolutional Neural Network |
| `transfer learning` | memakai model yang sudah dilatih di dataset besar lalu fine tune |
| `IoU` | Intersection over Union, irisan dibagi gabungan dua area |
| `NMS` | Non Maximum Suppression, membuang kotak deteksi duplikat |
| `mAP` | mean Average Precision, metrik deteksi objek |
| `Dice` | metrik segmentasi, mirip IoU untuk mask |
| `TTA` | Test Time Augmentation, prediksi beberapa augmentasi lalu rata rata |
| `ONNX` | format model lintas framework untuk inference |
| `quantization` | menurunkan presisi bobot/aktivasi, misalnya float32 ke int8 |

## Analogi Besar

Pipeline computer vision seperti klinik radiologi:

1. **Rumah sakit menentukan pertanyaan**: bukan "cari yang menarik", tapi "apakah ada nodul berbahaya?".
2. **Foto diambil dengan standar**: pencahayaan dan posisi pasien konsisten.
3. **Gambar dibersihkan dan diperjelas**: dikoreksi kontras, noise, dan pencahayaannya. Ini **image enhancement**.
4. **Dokter dilatih dengan banyak variasi**: gambar diputar, dicerminkan, digelapkan, supaya tidak hafal satu kondisi.
5. **Dokter memeriksa dengan alat**: CNN atau fitur klasik.
6. **Hasil diperiksa ulang dan dievaluasi**: berapa sensitivitas, spesifisitas, dan di area mana ia sering salah.
7. **Laporan dikirim ke sistem**: model dioptimasi dan dipantau di produksi.

Jika tahap 2 sampai 4 kacau, model yang bagus pun akan belajar artefak, bukan penyakit. Karena itu urutannya penting.

## Peta 12 Tahap

```mermaid
flowchart TD
    T0[0. Problem framing dan metrik] --> T1[1. Akuisisi data dan anotasi]
    T1 --> T2[2. Representasi gambar dan loader]
    T2 --> T3[3. Preprocessing dan image enhancement]
    T3 --> T4[4. Augmentasi data latih]
    T4 --> T5[5. Fitur klasik dan baseline]
    T5 --> T6[6. CNN dan transfer learning]
    T6 --> T7[7. Deteksi objek]
    T6 --> T8[8. Segmentasi]
    T7 --> T9[9. Evaluasi dan error analysis]
    T8 --> T9
    T9 --> T10[10. Optimasi dan deployment]
    T10 --> T11[11. Monitoring dan tata kelola]
```

## Tahap 0: Problem Framing dan Metrik

**Tujuan:** mengubah kebutuhan bisnis menjadi formalisasi masalah CV yang bisa diukur.

**Input:** keluhan pengguna, proses bisnis, contoh gambar, batasan biaya dan waktu.

**Output:** satu halaman spesifikasi: jenis tugas, kelas, metrik utama, ambang keputusan, dan risiko.

| Jenis tugas | Output model | Metrik utama | Metrik pendukung | Contoh |
|---|---|---|---|---|
| Klasifikasi | satu label per gambar | macro F1, accuracy berimbang | confusion matrix, kalibrasi | deteksi produk cacat |
| Deteksi objek | banyak bounding box dan label | mAP@0.5, mAP@0.5:0.95 | recall per kelas, latensi | hitung kendaraan |
| Segmentasi semantik | mask per pixel | Dice, IoU per kelas | pixel accuracy | area tumor |
| Segmentasi instance | mask per objek | mask mAP | recall, boundary F1 | hitung sel |
| Retrieval gambar | peringkat gambar mirip | recall@k, mAP | latensi | pencarian produk |
| OCR / teks gambar | urutan teks | character error rate | word accuracy | struk belanja |

**Aturan penting:**

* Tentukan **biaya false positive dan false negative** sejak awal. Di pemeriksaan kanker, false negative jauh lebih mahal; di filter spam gambar, false positive lebih mengganggu.
* Tetapkan **ambang keputusan** dari kurva biaya, bukan default 0.5.
* Tentukan **performa minimum yang berguna**, misalnya recall cacat minimal 0.95 pada 1 persen false alarm.
* Tulis **localisasi**: apakah perlu tahu di mana objeknya atau cukup label? Deteksi dan klasifikasi punya biaya anotasi berbeda.

**Kesalahan umum:** langsung memilih YOLO atau ResNet tanpa menanya apakah outputnya harus kotak, mask, atau label; mengejar accuracy padahal data 95 persen normal.

**Kriteria lulus:** ada dokumen singkat berisi pertanyaan bisnis, jenis tugas, metrik utama, metrik pendukung, dan ambang.

## Tahap 1: Akuisisi Data, Anotasi, dan Split

**Tujuan:** mendapatkan data yang mewakili kondisi nyata dan membaginya tanpa kebocoran.

**Input:** kamera, arsip, sensor, atau dataset publik.

**Output:** dataset gambar terstruktur plus metadata, label, dan split latih/validasi/test.

### 1.1 Akuisisi

* Catat **sumber**, **kondisi pencahayaan**, **alat kamera**, **resolusi**, **waktu**, dan **lokasi**. Metadata ini penting untuk mendeteksi bias dan drift.
* Kumpulkan variasi: sudut, jarak, background, waktu siang/malam, kelas sulit, dan contoh negatif.
* Jangan hanya mengambil gambar "cantik". Data produksi berisik; model harus melihat kondisi berisik.
* Simpan gambar **asli** di `data/raw` dan hasil proses di `data/processed`. Jangan pernah menimpa raw.

### 1.2 Anotasi

| Tugas | Panduan anotasi | Jebakan |
|---|---|---|
| Klasifikasi | kisi label, aturan saat ambigu, label confidence | label biner dipaksa padahal ada "tidak tahu" |
| Deteksi | definisi kotak batas objek, batas termasuk bayangan atau tidak | kotak longgar/konsisten beda antar anotator |
| Segmentasi | batas piksel jelas, kelas overlap, objek kecil apakah diabaikan | tergesa-gesa sehingga mask tidak rapi |
| OCR | transliterasi persis, tanda baca | format ulang yang mengubah kebenaran |

Selalu lakukan **quality assurance**: sampel 10 sampai 20 persen gambar dianotasi ulang oleh peninjau kedua. Ukur **inter-annotator agreement** (Cohen kappa untuk label kategori). Jika rendah, definisi label harus diperjelas sebelum model dilatih.

### 1.3 Split anti-leakage

* **Classification:** split `train 70-80%`, `val 10-15%`, `test 10-15%`, **stratified** per kelas.
* **Deteksi/segmentasi:** split berdasarkan **gambar**, bukan potongan patch. Jangan membagi level piksel.
* **Data berkelompok:** jika ada beberapa gambar dari pasien, kamera, atau video yang sama, split berdasarkan **grup/patient-id/scene-id**. Kalau tidak, model akan hafal orang atau latar dan skor test palsu.
* **Duplikat dan near-duplicate:** cek hash piksel, perceptual hash, atau kemiripan embedding. Hapus duplikat dari train agar tidak bocor ke test.
* **Augmentasi hanya di train**. Validasi dan test tidak diaugmentasi. TTA boleh di test saat inference, tetapi evaluasi utama memakai gambar bersih test.

**Kesalahan umum:** split acak setelah augmentasi (gambar asli dan hasil copy jatuh di train dan test), resize/denoise di-fit pada seluruh dataset, atau test set dipakai berulang untuk memilih model sehingga menjadi validasi.

**Kriteria lulus:** ada daftar file split yang tersimpan, distribusi kelas dilaporkan, tidak ada duplikat lintas split, dan grup tidak bocor.

## Tahap 2: Representasi Gambar dan Loader

**Tujuan:** memahami format gambar sebelum diproses agar tidak terjadi bug warna atau skala.

**Input:** file JPEG, PNG, TIFF, atau video frame.

**Output:** array numerik dengan shape dan dtype yang konsisten.

### 2.1 Hal teknis yang wajib dicek

| Aspek | Penjelasan | Bug jika diabaikan |
|---|---|---|
| Shape | `(H, W, C)` atau `(C, H, W)` tergantung library | sumbu tertukar, gambar miring |
| Channel | RGB vs BGR vs RGBA vs grayscale | warna merah/biru tertukar |
| Dtype | `uint8` 0-255 atau `float32` 0-1 | overflow, gambar terlalu terang/gelap |
| EXIF orientation | foto HP menyimpan rotasi di metadata | gambar tampak miring |
| Letterbox/padding | rasio asli dipertahankan | objek gepeng saat resize paksa |
| Alpha channel | transparansi | noise hitam putih |

Contoh loader aman:

```python
from PIL import Image, ImageOps
import numpy as np

def load_rgb(path, size=(224, 224)):
    img = Image.open(path)
    img = ImageOps.exif_transpose(img)      # hormati rotasi EXIF
    img = img.convert("RGB")                # buang alpha, samakan channel
    img = img.resize(size, Image.Resampling.BILINEAR)
    arr = np.asarray(img, dtype=np.float32) / 255.0
    return arr

arr = load_rgb("data/raw/contoh.jpg")
print(arr.shape, arr.min(), arr.max())
```

**Kenapa penting:** model neural network hanya melihat array angka. Jika skala tidak konsisten (train 0-1, test 0-255), akurasi akan hancur tanpa error. Simpan fungsi loader di satu tempat dan pakai untuk train, val, test.

**Kriteria lulus:** satu fungsi loader teruji untuk gambar grayscale, RGB, RGBA, dan gambar ber-EXIF; shape dan rentang nilai tercetak di notebook.

## Tahap 3: Preprocessing dan Image Enhancement

Ini tahap yang diminta paling tegas: **image enhancement**. Enhancement bukan sekadar membuat foto lebih "cantik"; tujuannya menonjolkan sinyal yang relevan dan menekan variasi yang tidak relevan (pencahayaan, noise, kontras rendah) tanpa menciptakan informasi palsu.

### 3.1 Tabel metode enhancement

| Metode | Cara kerja | Kapan dipakai | Risiko |
|---|---|---|---|
| Resize | interpolasi pixel ke ukuran target | menyamakan input model | memperkecil detail kecil |
| Grayscale | `0.299R+0.587G+0.114B` | bentuk/tekstur tanpa warna | kehilangan informasi warna |
| Normalisasi `[0,1]` atau z-score | bagi 255 atau `(x-mean)/std` | input CNN | train/test harus sama |
| White balance gray-world | koreksi kanal agar rata rata abu | pencahayaan berubah warna | warna asli bisa bergeser |
| Gamma correction | `output = input ** gamma` | gelap terlalu gelap / terang terlalu terang | gamma salah membuat kontras hilang |
| Contrast stretching | rentang pixel diregangkan | gambar berkontras rendah | outlier menekan rentang |
| Histogram equalization global | CDF intensitas disamakan | kontras rendah merata | noise ikut menguat |
| CLAHE | equalization lokal per tile dengan clip | citra medis, satelit, pencahayaan tidak merata | parameter salah membuat artifak |
| Gaussian blur | rata rata tetangga | mengurangi noise halus | mengaburkan tepi |
| Median filter | ambil median tetangga | menghapus salt-and-pepper | detail kecil hilang |
| Bilateral filter | blur dengan bobot kemiripan warna | denoise sambil jaga tepi | lebih lambat |
| Unsharp mask | `x + alpha * (x - blur(x))` | menajamkan tepi | memperkuat noise dan halo |
| Background subtraction / illumination correction | kurangi estimasi latar lambat | dokumen, foto tidak rata cahaya | latar bergradasi bisa terhapus |
| Morphological opening/closing | erosi lalu dilatasi, atau sebaliknya | mask biner: hilangkan bintik atau tutup lubang | ukuran kernel salah merusak bentuk |
| Supersolution | model rekonstruksi | memperbesar gambar | halusinasi detail, bukan bukti nyata |

### 3.2 Formula inti

Gamma correction:

$$I_{out} = 255 \cdot \left(\frac{I_{in}}{255}\right)^{\gamma}$$

Jika `gamma > 1`, gambar menjadi lebih gelap (menekan highlight). Jika `gamma < 1`, gambar menjadi lebih terang (mengangkat shadow).

Histogram equalization global memakai CDF:

$$T(r) = 255 \cdot \frac{CDF(r) - CDF_{min}}{N - CDF_{min}}$$

CLAHE membagi gambar menjadi tile (misal 8x8), melakukan equalization per tile, memotong histogram pada batas `clipLimit` agar noise tidak meledak, lalu menginterpolasi antar tile.

Unsharp mask:

$$I_{sharp} = I + \alpha (I - G_{\sigma} * I)$$

### 3.3 Contoh implementasi pure NumPy/Pillow

```python
import numpy as np
from PIL import Image, ImageFilter

def to_float(img):
    return np.asarray(img, dtype=np.float32) / 255.0

def gamma_correct(arr, gamma=1.2):
    return np.clip(arr ** gamma, 0, 1)

def contrast_stretch(arr, low_pct=2, high_pct=98):
    lo, hi = np.percentile(arr, [low_pct, high_pct])
    stretched = (arr - lo) / max(hi - lo, 1e-6)
    return np.clip(stretched, 0, 1)

def unsharp_mask(arr, amount=1.0, radius=2):
    blur = np.asarray(Image.fromarray((arr * 255).astype(np.uint8)).filter(
        ImageFilter.GaussianBlur(radius=radius)), dtype=np.float32) / 255.0
    return np.clip(arr + amount * (arr - blur), 0, 1)

def local_hist_equalize(arr, tiles=4):
    # versi sederhana tiled histogram equalization (bukan CLAHE penuh)
    arr = arr.astype(np.float32)
    out = np.zeros_like(arr)
    h, w = arr.shape
    th, tw = max(h // tiles, 1), max(w // tiles, 1)
    for y in range(0, h, th):
        for x in range(0, w, tw):
            patch = arr[y:y+th, x:x+tw]
            hist, bins = np.histogram(patch.ravel(), bins=256, range=(0, 1))
            cdf = hist.cumsum()
            cdf = (cdf - cdf.min()) / max(cdf.max() - cdf.min(), 1)
            mapping = np.interp(patch.ravel(), bins[:-1] + (bins[1]-bins[0])/2, cdf)
            out[y:y+th, x:x+tw] = mapping.reshape(patch.shape)
    return np.clip(out, 0, 1)
```

Catatan: untuk produksi, `cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8,8))` lebih cepat dan sudah teruji. Notebook 19/06 memakai versi Pillow/NumPy agar repo tetap jalan tanpa OpenCV, dan versi `cv2` dipakai otomatis jika tersedia.

### 3.4 Urutan pipeline enhancement yang aman

1. **Load benar** (EXIF transpose, RGB/grayscale, dtype).
2. **Crop ROI** jika ada area relevan (hindari background dominan).
3. **Koreksi pencahayaan**: white balance, background subtraction, gamma.
4. **Perbaiki kontras**: contrast stretch, histogram equalization/CLAHE jika perlu.
5. **Kurangi noise**: Gaussian/median/bilateral; jangan berlebihan.
6. **Tajamkan** terakhir (unsharp mask) dengan jumlah kecil.
7. **Resize** ke ukuran model (atau resize sebelum blur untuk menghemat waktu, tetapi konsisten antara train dan test).
8. **Normalisasi** sesuai arsitektur (mean/std ImageNet untuk pretrained CNN).
9. **Validasi visual** sebelum dan sesudah, plus cek metrik.

### 3.5 Menguji enhancement dengan ablation

Jangan berasumsi enhancement lebih baik. Ukur:

| Eksperimen | Data latih | Data uji | Akurasi test |
|---|---|---|---|
| Baseline | gambar asli | gambar asli | X |
| Enhancement konsisten | gambar enhanced | gambar enhanced | X1 |
| Noise robustness | gambar asli + noise | gambar + noise | X2 |
| Enhancement + augmentasi noise | enhanced + augmentasi | enhanced + noise | X3 |

Keputusan diambil dari data, bukan selera: jika enhancement menurunkan akurasi pada gambar bersih, pakai enhancement hanya jika data produksi memang berisik atau tidak merata. Sebaiknya enhancement ditempatkan **di dalam pipeline preprocessing** agar aplikasi latih dan inferensi sama persis.

**Kesalahan umum:**

1. Memakai `PIL.Image` lalu lupa konversi ke float dan overflow `uint8` saat menjumlahkan.
2. Melakukan enhancement berbeda antara training dan inference.
3. Histogram equalization pada gambar yang sudah baik justru menguatkan noise.
4. Denoise berlebihan menghapus detail kecil yang menentukan kelas.
5. Menyimpan gambar JPEG berulang (compression artifact).
6. CLAHE/denoise di-fit pada test set.

**Kriteria lulus:** ada panel before/after, histogram perbandingan, dan tabel ablation yang menunjukkan dampak kuantitatif. Pipeline enhancement berfungsi identik di train dan inference.

## Tahap 4: Augmentasi Data Latih

**Tujuan:** membuat model invarian terhadap variasi alami dan menambah data efektif tanpa mengubah label.

### 4.1 Jenis augmentasi

| Kategori | Transformasi | Contoh parameter aman | Catatan domain |
|---|---|---|---|
| Geometrik | horizontal flip | p=0.5 | jangan untuk karakter/orientasi yang bermakna (misal huruf, citra medis lateralis) |
| Geometrik | rotasi kecil | -15 sampai +15 derajat | rotasi 90/180 hanya jika label tetap valid |
| Geometrik | crop/random resized crop | skala 0.8 sampai 1.0 | jangan buang objek utama |
| Geometrik | translation/affine | +-10 persen | isi area kosong dengan warna yang wajar |
| Fotometrik | brightness/contrast | +-10 sampai 20 persen | simulasi pencahayaan berbeda |
| Fotometrik | saturasi/hue/gamma | kecil | jangan sampai warna objek berubah makna |
| Noise | Gaussian/salt pepper | sigma kecil | simulasi sensor buruk |
| Blur | Gaussian motion blur | radius kecil | simulasi goyang |
| Occlusion | cutout/random erasing | 1 sampai 4 blok kecil | simulasi objek tertutup |
| Mix | Mixup/CutMix | alpha 0.2 sampai 1.0 | untuk klasifikasi, label ikut dicampur; hati hati untuk medis/keselamatan |
| Domain | warna kulit, lensa, resized JPEG | realistis | selalu cek visual |

### 4.2 Aturan augmentasi

1. Terapkan hanya di **train**. Validasi dan test menerima gambar bersih.
2. Gunakan **seeds** dan simpan konfigurasi augmentasi agar eksperimen bisa diulang.
3. Jangan augmentasi yang mengubah label: memotong objek kecil, membalik tulisan, memutar foto ECG.
4. Untuk deteksi/segmentasi, kotak dan mask harus ditransformasikan dengan **matriks yang sama** (homography/affine).
5. Ukur dampak dengan validasi: augmentasi berlebihan membuat training lebih sulit sampai underfit.
6. TTA di inference: lakukan flip horizontal + flip vertikal + brightness kecil, prediksi rata rata. Hanya jika terbukti menaikkan validasi.

### 4.3 Implementasi manual

```python
from PIL import ImageOps

def augment_basic(arr, rng):
    img = Image.fromarray((arr * 255).astype(np.uint8))
    if rng.random() < 0.5:
        img = ImageOps.mirror(img)
    if rng.random() < 0.5:
        angle = rng.uniform(-12, 12)
        img = img.rotate(angle, resample=Image.Resampling.BILINEAR, expand=False)
    out = np.asarray(img, dtype=np.float32) / 255.0
    if rng.random() < 0.5:
        out = np.clip(out * rng.uniform(0.85, 1.15) + rng.uniform(-0.05, 0.05), 0, 1)
    if rng.random() < 0.3:
        out = np.clip(out + rng.normal(0, 0.02, out.shape), 0, 1)
    return out
```

Untuk produksi, gunakan `torchvision.transforms`, `Albumentations`, atau `imgaug`; simpan pipeline augmentasi sebagai konfigurasi, bukan kode tersebar.

**Kesalahan umum:** augmentasi pada validasi (skor tidak stabil), augmentasi terlalu ekstrem sampai label rusak, lupa transform mask/box, dan tidak membandingkan hasil dengan baseline.

**Kriteria lulus:** panel 8 sampai 12 gambar hasil augmentasi diperiksa visual; ada eksperimen baseline vs augmentasi di validation; aturan domain ditulis.

## Tahap 5: Fitur Klasik dan Baseline

**Tujuan:** punya baseline cepat dan dapat dijelaskan sebelum deep learning.

| Metode fitur | Menangkap | Kelebihan | Kekurangan |
|---|---|---|---|
| Pixel + PCA | pola global | sangat cepat | tidak invariant geser |
| HOG | arah tepi lokal | bagus untuk bentuk | sensitif rotasi |
| LBP | tekstur mikro | ringan | kurang untuk objek kompleks |
| Color histogram | distribusi warna | invariant geser | tidak tahu bentuk |
| SIFT/ORB | keypoint dan deskriptor | invariant skala/rotasi | perlu matching/encoding |
| GLCM | tekstur statistik | medis/tekstur | tidak menangkap bentuk |

Baseline klasik: `HOG + LogisticRegression/RandomForest/MLP` atau `pixel + PCA + SVM`. Simpan skor validasi sebagai pembanding. Jika model klasik sudah memenuhi kebutuhan bisnis, tidak selalu perlu CNN. Untuk data kecil (di bawah beberapa ribu), fitur klasik + augmentasi sering lebih tahan overfit daripada CNN dilatih dari nol.

**Kesalahan umum:** menormalisasi fitur sebelum split, memakai fitur yang di-fit di seluruh data, atau menganggap CNN selalu mengalahkan baseline tanpa membuktikannya.

## Tahap 6: CNN dan Transfer Learning

**Tujuan:** membangun model representasi yang kuat untuk gambar.

### 6.1 Konsep inti CNN

* **Convolution:** kernel kecil `K x K` digeser ke seluruh gambar. Menghasilkan feature map. Jumlah parameter jauh lebih kecil dari fully connected karena **weight sharing**.
* **Receptive field:** area input yang memengaruhi satu neuron. Bertambah dengan layer, stride, dilation, dan pooling.
* **Pooling:** max/avg pooling memperkecil resolusi, memberi invariance kecil.
* **Batch normalization:** menstabilkan distribusi aktivasi, mempercepat training.
* **Dropout:** regularisasi.
* **Residual connection:** `y = F(x) + x`, memungkinkan jaringan dalam tanpa gradient hilang.
* **Depthwise separable convolution:** efisien untuk mobile (MobileNet).

Contoh menghitung ukuran output conv: `out = floor((in + 2*padding - kernel) / stride) + 1`.

### 6.2 Transfer learning

1. Pilih backbone pretrained (ResNet, EfficientNet, ConvNeXt, ViT) sesuai batasan kualitas dan latensi.
2. Ganti head dengan jumlah kelas target.
3. **Tahap 1:** freeze backbone, latih head 3 sampai 10 epoch.
4. **Tahap 2:** unfreeze beberapa blok terakhir, pakai learning rate kecil (misal 1/10 lr head) dan scheduler cosine.
5. Gunakan augmentasi train, early stopping berdasarkan validation, dan simpan best checkpoint.
6. Untuk data sangat kecil, freeze hampir seluruh backbone dan pakai regularisasi kuat.

### 6.3 Resep training

| Komponen | Pilihan umum | Catatan |
|---|---|---|
| Loss | cross entropy; focal loss atau class weight | imbalance |
| Optimizer | AdamW atau SGD momentum | AdamW lebih mudah untuk fine tuning |
| LR | head 1e-3, backbone 1e-4 | pakai warmup kecil |
| Scheduler | cosine anneal | turunkan halus |
| Batch size | 16 sampai 64 | sesuaikan memori |
| Epoch | 10 sampai 50 | berhenti dengan early stopping |
| Mixed precision | fp16/bf16 | hemat memori GPU |
| Label smoothing | 0.05 sampai 0.1 | kurangi overconfidence |
| Regularisasi | weight decay, dropout, augmentasi | jangan berlebihan |

**Kesalahan umum:** memakai `pretrained` dengan mean/std salah, melakukan resize paksa sampai objek gepeng, fine tune dengan LR terlalu besar sehingga backbone rusak, dan memilih epoch terakhir padahal validasi terbaik di epoch sebelumnya.

## Tahap 7: Deteksi Objek

**Tujuan:** menemukan lokasi dan kelas objek.

### 7.1 Istilah

* **Bounding box:** `(x_min, y_min, x_max, y_max)` atau `(cx, cy, w, h)`.
* **IoU:** area irisan dua kotak dibagi area gabungannya. IoU 0 berarti tidak tumpang tindih, 1 berarti identik.
* **Anchor:** kotak acuan dengan berbagai skala/rasio di satu sel grid.
* **NMS:** urutkan kotak berdasarkan confidence, buang kotak lain dengan IoU melebihi ambang terhadap kotak terpilih.
* **Confidence threshold:** minimal skor untuk mempertahankan deteksi.
* **mAP@0.5:** rata rata AP per kelas pada ambang IoU 0.5.
* **mAP@0.5:0.95:** rata rata mAP pada 10 ambang IoU 0.5 sampai 0.95. Lebih ketat.

### 7.2 Alur praktis YOLO

1. Format label YOLO: satu file `.txt` per gambar, baris `class cx cy w h` dalam koordinat relatif 0-1.
2. Siapkan `dataset.yaml`: path, `train`, `val`, `test`, nama kelas.
3. Mulai dari model pretrained (misal YOLOv8n/YOLO11n) untuk baseline cepat.
4. Latih dengan augmentasi geometrik, `imgsz`, batch, epoch; pantau mAP validasi.
5. Evaluasi per kelas dan per ukuran objek (`small`, `medium`, `large`).
6. Kesalahan deteksi dianalisis: objek terlewat (false negative), kotak dobel (NMS kurang), label tertukar, kotak terlalu longgar (IoU rendah).

**Kesalahan umum:** koordinat kotak tidak dinormalisasi, lupa mengubah format anotasi, split gambar tidak konsisten, dan menilai hanya mAP tanpa melihat kelas minoritas.

## Tahap 8: Segmentasi

**Tujuan:** memberi label per pixel.

| Jenis | Arti | Contoh arsitektur | Metrik |
|---|---|---|---|
| Semantik | tiap pixel kelas, objek sama tidak dibedakan | U-Net, DeepLab, SegFormer | Dice, IoU per kelas |
| Instance | tiap objek punya mask sendiri | Mask R-CNN, YOLO-seg | mask mAP |
| Panoptik | gabungan semantik + instance | Panoptic FPN | PQ |

**U-Net:** encoder mengecilkan resolusi untuk menangkap konteks, decoder memperbesar kembali, **skip connection** menyalin detail resolusi tinggi dari encoder ke decoder. Cocok untuk data kecil dan citra medis.

**Dice coefficient:**

$$Dice = \frac{2|A \cap B|}{|A| + |B|}$$

**IoU:**

$$IoU = \frac{|A \cap B|}{|A \cup B|}$$

**Post-processing:** threshold probabilitas, morphological opening/closing, buang komponen kecil, isi lubang. Selalu visualisasikan prediksi dengan overlay.

**Kesalahan umum:** mendata mask dengan nilai 0/255 lalu lupa normalisasi; kelas berlaku timpang sehingga model selalu memprediksi latar; memakai accuracy per pixel yang menipu; dan split patch merusak konteks.

## Tahap 9: Evaluasi dan Error Analysis

**Tujuan:** mengukur performa secara jujur dan memahami kegagalan.

### 9.1 Checklist evaluasi

1. **Confusion matrix** di test set, urutan label diperiksa.
2. **Per-class precision/recall/F1**, bukan hanya accuracy.
3. **Macro dan weighted average** dilaporkan.
4. **Kalibrasi:** reliability diagram, Brier score. Model dengan confidence 0.9 harus benar sekitar 90 persen.
5. **Analisis per slice:** ukuran objek, pencahayaan, kamera, rumah sakit, kelas, waktu.
6. **Robustness test:** noise, blur, brightness, rotasi, kompresi JPEG. Laporkan penurunan F1.
7. **Failure gallery:** simpan 20 gambar yang salah prediksi beserta confidence dan penyebab dugaan.
8. **Error cost:** hitung biaya FN/FP pada ambang terpilih.
9. **Kecepatan:** latensi p50/p95, throughput, memori.
10. **Perbandingan baseline:** fitur klasik, transfer learning, ensemble/TTA.

**Kesalahan umum:** memilih model dari test set (seharusnya validasi), hanya melaporkan satu angka, dan tidak memeriksa apakah kesalahan terpusat pada kondisi tertentu.

## Tahap 10: Optimasi dan Deployment

**Tujuan:** membawa model ke produksi dengan latensi, memori, dan biaya wajar.

| Teknik | Efek | Kapan dipakai |
|---|---|---|
| Export ONNX | interoperabel antar framework | serving lintas bahasa |
| Quantization int8 | model lebih kecil dan cepat | edge/mobile |
| Pruning | buang bobot kecil | hemat memori |
| Distillation | model kecil meniru model besar | latensi ketat |
| Batched inference | throughput naik | server |
| Resize/letterbox | latensi turun | kalau objek tetap terdeteksi |
| Caching | hemat inferensi berulang | gambar sama |
| Compile (ONNX Runtime, TorchScript, TensorRT) | optimasi grafik | produksi |

**Komponen deployment:**

1. **API/endpoint** dengan validasi input (format, ukuran, MIME).
2. **Versioning**: simpan nama model, hash, konfigurasi preprocessing, dan commit data.
3. **Monitoring**: distribusi skor, distribusi ukuran gambar, laju error, latensi, porsi kelas prediksi.
4. **Fallback**: jika confidence rendah, kirim ke human review.
5. **Logging**: input/output dengan retensi dan privasi diatur.
6. **A/B test**: bandingkan model baru terhadap lama pada subset trafik.
7. **Rollback**: model baru bisa dikembalikan dalam satu langkah.

**Kesalahan umum:** preprocessing deployment berbeda dengan training (resize, warna, normalisasi), model terlalu besar untuk perangkat target, dan tidak ada batas timeout.

## Tahap 11: Monitoring dan Tata Kelola

Model CV cenderung memburuk karena **distribution shift**: kamera baru, pencahayaan pabrik berubah, populasi berbeda. Pantau:

* **Input drift:** rata-rata kecerahan, ketajaman, ukuran, kompresi, distribusi warna.
* **Output drift:** distribusi prediksi, skor confidence, rasio human review.
* **Performance drift:** pakai sampel berlabel periodik atau proxy label.
* **Bias dan fairness:** performa per kelompok perangkat/lokasi/populasi.
* **Privasi:** wajah dan data pribadi disensor di log, akses dibatasi, dan retensi diatur.
* **Feedback loop:** human review dikembalikan ke dataset pelatihan setelah dideduplikasi dan diverifikasi.

## Pipeline End to End (Pseudo Code)

```python
# 0. Framing
task = "classify_product_defect"
primary_metric = "macro_f1"

# 1. Split
splits = make_grouped_split(df, group_col="batch_id", stratify_col="label", test_size=0.2)

# 2-3. Preprocessing
preprocess = Compose([
    exif_transpose(),
    resize((224, 224)),
    to_float01(),
    normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
])

# 4. Augmentasi train
train_aug = Compose([horizontal_flip(p=0.5), rotate(15), brightness(0.15), noise(0.02)])

# 5. Baseline klasik
features = HOG().fit_transform(images_train)
clf = LogisticRegression().fit(features, y_train)

# 6. CNN transfer learning
backbone = pretrained_resnet18()
freeze(backbone)
head = Linear(features=512, classes=num_classes)
train(backbone + head, lr=1e-3)
unfreeze_last_block(backbone)
train(backbone + head, lr=1e-4, scheduler=cosine)

# 7. Validasi, threshold, TTA
threshold = calibrate_threshold(valid_probs, y_valid, cost_fn=10, cost_fp=1)
test_probs = tta_predict(model, X_test, transforms=[identity, hflip])
metrics = evaluate(test_probs, y_test, threshold)

# 8. Deploy
export_onnx(model)
quantize_int8(model)
monitor(input_stats, prediction_stats, latency)
```

## Tabel Troubleshooting

| Gejala | Penyebab umum | Perbaikan |
|---|---|---|
| Akurasi train tinggi, validasi rendah | overfit | augmentasi, regularisasi, kurangi parameter, freeze backbone |
| Train dan validasi sama sama rendah | underfit/leak/ label salah | cek loader, LR, kapasitas model, noise label |
| Validasi bagus, test jelek | leakage split atau test berbeda distribusi | split berdasarkan grup, cek duplikat, cek domain test |
| Loss NaN | LR terlalu besar atau input overflow | turunkan LR, cek normalisasi, gradient clipping |
| Warna tertukar | RGB vs BGR | konversi eksplisit di loader |
| Akurasi enhancement turun | noise/artifact enhancement | ablation, haluskan parameter, terapkan hanya bagi data berisik |
| Deteksi objek kecil terlewat | resolusi rendah | naikkan `imgsz`, pakai fitur multi skala, augmentation skala |
| Mask grainy | threshold/postprocessing kurang | med/opening, conditional random field, kelas seimbang |
| Inference lambat | model besar | distillation/quantization/ONNX, batch, resize |

## Latihan Bertahap

1. Hitung histogram gambar gelap dan terang, lalu terapkan gamma 0.5 dan 2.0; jelaskan perbedaannya.
2. Implementasikan CLAHE dengan OpenCV dan bandingkan dengan versi tiled NumPy.
3. Buat augmentasi flip, rotasi, brightness, noise, cutout; tampilkan grid.
4. Bandingkan HOG+LogReg, pixel+PCA+LogReg, dan MLP pada digits.
5. Tambahkan noise saat test; ukur penurunan accuracy dan uji apakah augmentasi noise membantu.
6. Untuk deteksi, gambar kotak manual pada 5 gambar dan hitung IoU terhadap kotak prediksi.
7. Untuk segmentasi, hitung Dice dan IoU mask prediksi threshold vs mask ground truth.
8. Tulis failure gallery 10 gambar dan dugaan penyebabnya.
9. Rancang kartu model: tujuan, data, metrik, ambang, risiko, batasan.
10. Deploy model ke fungsi inference dengan validasi input dan versi model.

## Checklist Tahap

- [ ] Tahap 0: tugas, metrik, ambang, dan biaya kesalahan tertulis.
- [ ] Tahap 1: split anti-leakage dan label QA.
- [ ] Tahap 2: loader konsisten dan teruji.
- [ ] Tahap 3: enhancement terdokumentasi dan diuji ablation.
- [ ] Tahap 4: augmentasi hanya train, domain-aware, dilihat visual.
- [ ] Tahap 5: baseline klasik diukur.
- [ ] Tahap 6: transfer learning dan early stopping.
- [ ] Tahap 7: deteksi dievaluasi per kelas dan mAP.
- [ ] Tahap 8: segmentasi dievaluasi Dice/IoU dan overlay.
- [ ] Tahap 9: confusion matrix, per-class, robustness, failure gallery.
- [ ] Tahap 10: export, quantize, latensi, versioning.
- [ ] Tahap 11: monitoring drift, drift input, privasi.

## Referensi

* Michael Beyeler, Programming Computer Vision with Python (klasik).
* Adrian Rosebrock, PyImageSearch (enhancement, augmentation, praktik).
* Richard Szeliski, Computer Vision: Algorithms and Applications.
* mrdbourke/pytorch-deep-learning dan fastai/fastbook.
* Albumentations documentation untuk augmentasi domain.
* OpenCV documentation: CLAHE, denoising, morphology, HOG.
* Notebook 19 dan `notebooks/optional/06_cv_image_enhancement_lanjut.ipynb`.

# NLP Pipeline: 11 Tahap dari Teks Mentah sampai Transformer dan Serving

Dokumen ini menekankan urutan tahap NLP yang benar. Banyak pemula langsung memasukkan teks ke `TfidfVectorizer` atau memanggil `pipeline()` tanpa memahami apa yang terjadi di dalamnya. Di sini setiap tahap dijelaskan: tujuan, input, output, operasi, parameter penting, kesalahan umum, dan kriteria lulus. Notebook 20 menjalankan seluruh tahap dengan data SMS spam lokal dan corpus bahasa Indonesia sintetis.

## Kamus Istilah

| Istilah | Arti singkat |
|---|---|
| `corpus` | kumpulan dokumen teks |
| `document` | satu unit teks, misal satu SMS atau satu artikel |
| `token` | potongan teks: kata, subword, atau karakter |
| `normalisasi` | menyamakan bentuk teks: lowercase, hapus URL, perbaiki ejaan |
| `stopword` | kata sangat umum yang sering dibuang: "dan", "yang", "the" |
| `stemming` | memotong imbuhan ke bentuk dasar (kata dasar) |
| `lemmatization` | mengubah ke lemma sesuai kamus dan POS |
| `BoW` | Bag of Words, hitungan kemunculan kata tanpa urutan |
| `TF-IDF` | bobot kata: frekuensi di dokumen kali kebalikan frekuensi di korpus |
| `n-gram` | urutan n token: uni-gram, bi-gram, tri-gram |
| `sparse matrix` | matriks yang sebagian besar nilainya nol |
| `embedding` | vektor padat yang merepresentasikan makna token/dokumen |
| `contextual embedding` | embedding yang berubah sesuai konteks kalimat |
| `tokenizer subword` | memecah kata langka menjadi potongan yang sering muncul (BPE/WordPiece) |
| `attention` | bobot relevansi antar token dalam satu urutan |
| `fine tuning` | melanjutkan training model pretrained pada data tugas spesifik |
| `perplexity` | ukuran ketidakpastian model bahasa; makin kecil makin baik |
| `BLEU/ROUGE` | metrik generation berbasis n-gram overlap |
| `hallucination` | model menghasilkan klaim yang tidak didukung sumber |

## Analogi Besar

Pipeline NLP seperti **redaksi surat kabar**:

1. **Tentukan berita apa yang dicari** (tugas dan metrik).
2. **Kumpulkan naskah** dari sumber yang mewakili pembaca (data dan split).
3. **Editor mengetik ulang** singkatan dan salah ketik menjadi ejaan baku (normalisasi).
4. **Pemenggalan kata dan kalimat** (tokenisasi).
5. **Buang kata sambung yang tidak bermakna** (stopword) dan **kembalikan kata berimbuhan ke kata dasar** (stemming).
6. **Buat indeks topik** (BoW/TF-IDF/embedding).
7. **Latih editor junior** untuk mengklasifikasi topik (model klasik).
8. **Bila perlu, panggil editor senior yang memahami konteks** (transformer).
9. **Uji dengan data yang belum pernah dilihat** (evaluasi).
10. **Terbitkan dan pantau** (serving).
11. **Evaluasi pembaca dan perbaiki** (monitoring drift).

Urutan tidak boleh dibolak balik. Contoh: stemming sebelum split dalam pipeline yang di-fit pada seluruh data bisa menyebabkan kebocoran statistik kosakata; tokenisasi harus memakai tokenizer yang sama antara training dan inference.

## Peta 11 Tahap

```mermaid
flowchart TD
    N0[0. Tugas dan metrik] --> N1[1. Akuisisi dan split]
    N1 --> N2[2. Normalisasi teks]
    N2 --> N3[3. Tokenisasi]
    N3 --> N4[4. Preprocessing linguistik]
    N4 --> N5[5. Ekstraksi fitur]
    N5 --> N6[6. Model klasik dan error analysis]
    N6 --> N7[7. Model sekuens neural]
    N7 --> N8[8. Fine tuning transformer]
    N8 --> N9[9. Generation dan evaluasi]
    N9 --> N10[10. Deployment dan monitoring]
```

## Tahap 0: Tugas dan Metrik

**Tujuan:** memilih formulasi NLP yang tepat dan metrik yang sesuai konsekuensi bisnis.

| Tugas | Input | Output | Metrik utama |
|---|---|---|---|
| Klasifikasi teks | dokumen | label | macro F1, ROC AUC, PR AUC |
| Analisis sentimen | kalimat/ulasan | positif/negatif/netral | macro F1, akurasi per kelas |
| Deteksi spam | SMS/email | spam/ham | recall spam pada presisi target |
| NER | kalimat | span entitas | entity-level F1 |
| Question answering | pertanyaan + konteks | span/jawaban | exact match, token F1 |
| Retrieval | query | daftar dokumen | recall@k, MRR, nDCG |
| Ringkasan | dokumen panjang | ringkasan | ROUGE, evaluasi manusia |
| Text generation | prompt | teks | evaluasi manusia, groundedness |
| Topic modeling | korpus | topik | coherence, interpretasi manusia |

**Pertanyaan yang harus dijawab:**

1. Apakah data berlabel? Jika tidak, butuh weak labeling, zero-shot, atau unsupervised.
2. Bahasa apa? Multilingual atau campur kode Indonesia/Inggris?
3. Berapa panjang teks? SMS pendek (10 kata) dan artikel (2000 kata) butuh strategi berbeda.
4. Apakah ada biaya asimetris? Spam terlewat bisa lebih mahal daripada salah menahan pesan.
5. Apakah model harus dapat dijelaskan atau cukup akurat?

**Kesalahan umum:** memakai accuracy untuk kelas timpang; menyelesaikan semua NLP dengan LLM padahal TF-IDF + Logistic Regression sudah cukup dan lebih murah; tidak menetapkan baseline.

**Kriteria lulus:** formulasi tugas, metrik utama, ambang, dan baseline tertulis.

## Tahap 1: Akuisisi Data, Label, dan Split

**Tujuan:** data yang representatif dan split yang tidak bocor.

### 1.1 Akuisisi

* Kumpulkan teks dari sumber yang akan dipakai di produksi: SMS, tiket layanan, ulasan, email, transkrip.
* Simpan **teks mentah** apa adanya. Jangan bersihkan sebelum disimpan; simpan proses cleaning sebagai fungsi berversi.
* Catat metadata: sumber, waktu, bahasa, label, anotator.
* Untuk data publik seperti SMS Spam Collection (`data/raw/sms_spam.tsv`), cek lisensi dan karakteristiknya.

### 1.2 Label dan QA

* Buat panduan label dengan contoh kasus ambigu.
* Minimal 10 persen data diperiksa ulang; ukur Cohen kappa.
* Untuk kelas timpang, pastikan tiap kelas punya cukup contoh di train, val, test.
* Pisahkan **hard negatives**: teks yang mirip spam tetapi bukan spam (misal kata "gratis" di pesan sekolah).

### 1.3 Split

* Split **stratified**: 70-80 persen train, 10-15 persen validasi, 10-15 persen test.
* Jangan melakukan `fit_transform` pada seluruh data sebelum split. Simpan raw text, split dulu, lalu fit vectorizer di train dalam pipeline.
* Gunakan **group split** jika ada beberapa pesan dari pengirim/user yang sama, agar model tidak menghafal pengirim.
* Deduplikasi teks (exact dan near-duplicate) sebelum split.

**Kesalahan umum:** data leakage karena `TfidfVectorizer` di-fit sebelum split; duplikat tersebar di train dan test; test set dipakai berulang untuk tuning.

**Kriteria lulus:** `train/val/test` tersimpan, distribusi kelas dilaporkan, baseline pipeline bisa dijalankan, dan tidak ada teks identik lintas split.

## Tahap 2: Normalisasi Teks

**Tujuan:** mengurangi variasi ortografis yang tidak informatif tanpa menghapus sinyal penting.

### 2.1 Operasi normalisasi

| Operasi | Contoh | Kapan dibutuhkan | Perhatian |
|---|---|---|---|
| Unicode normalization | `é` decomposed -> composed | teks dari web | gunakan `unicodedata.normalize("NFKC")` |
| Lowercase | `SPAM` -> `spam` | hampir semua klasik | bisa menghilangkan entitas; untuk NER case-sensitive jangan lowercase |
| Hapus HTML/script | `<br>`, `<p>` | teks web | jangan hapus tag yang bermakna (misal kode) |
| Hapus URL/email | `http://...` -> `[URL]` | spam, sentimen | bisa jadi fitur penting (misal domain) |
| Ganti mention/hashtag | `@user` -> `[USER]` | media sosial | jangan hapus kata setelah `#` |
| Hapus angka/tanggal | `0812...` -> `[NUMBER]` | SMS | nomor telepon bisa jadi sinyal spam |
| Emoji | `😂` -> `:joy:` atau hapus | media sosial | emoji membawa sentimen |
| Tanda baca | hapus atau ganti `[PUNCT]` | BoW/TF-IDF | tanda tanya bisa informatif |
| Slang/ejaan tidak baku | `gk` -> `tidak`, `brb` -> `sebentar` | teks Indonesia informal | kamus harus berversi dan domain-specific |
| Pengulangan huruf | `mantaaap` -> `mantap` | media sosial | hanya kurangi sampai maksimal 2 pengulangan |
| Negasi | `tidak bagus` -> `tidak_bagus` | sentimen | jangan buang stopword "tidak" di teks sentimen |
| Case folding vs case preservation | `WHO` vs `who` | akronim | pertimbangkan fitur tambahan seperti rasio huruf kapital |

### 2.2 Contoh implementasi

```python
import re
import unicodedata

SLANG = {
    "gk": "tidak", "gak": "tidak", "ga": "tidak", "nggak": "tidak",
    "yg": "yang", "dgn": "dengan", "utk": "untuk", "tdk": "tidak",
    "bgt": "banget", "brb": "sebentar", "jw": "jawab",
}

URL_RE = re.compile(r"https?://\S+|www\.\S+")
EMAIL_RE = re.compile(r"\S+@\S+")
PHONE_RE = re.compile(r"\+?\d[\d\s\-]{7,}\d")
MENTION_RE = re.compile(r"@\w+")
HASHTAG_RE = re.compile(r"#(\w+)")
MULTI_SPACE_RE = re.compile(r"\s+")

def normalize_text(text, lowercase=True, keep_negation=True):
    text = unicodedata.normalize("NFKC", str(text))
    text = URL_RE.sub(" [URL] ", text)
    text = EMAIL_RE.sub(" [EMAIL] ", text)
    text = PHONE_RE.sub(" [PHONE] ", text)
    text = MENTION_RE.sub(" [USER] ", text)
    text = HASHTAG_RE.sub(r" \1 ", text)          # buang #, simpan kata
    text = re.sub(r"<[^>]+>", " ", text)          # hapus tag HTML
    text = re.sub(r"(\w)\1{2,}", r"\1\1", text)   # maksimal 2 huruf sama
    text = text.lower() if lowercase else text
    tokens = [SLANG.get(tok, tok) for tok in text.split()]
    text = " ".join(tokens)
    text = re.sub(r"[^a-z0-9\s\[\]_]", " ", text)
    text = MULTI_SPACE_RE.sub(" ", text).strip()
    return text

contoh = "PROMO!! beli sekarang http://promo.example.com hubungi 081234567890 yg gk sabar 😂 <br>"
print(normalize_text(contoh))
```

### 2.3 Keputusan desain

* **Simpan dua versi:** teks mentah dan teks bersih. Audit dan debugging butuh teks mentah.
* **Jangan membuang fitur yang punya sinyal:** di spam, `[URL]`, `[PHONE]`, dan token "gratis" justru penting.
* **Kamus slang harus dikurasi:** kesalahan mapping seperti `"bisa" -> "bisa"` aman, tetapi `"jir"` bisa ambigu. Catat sumber kamus.
* **Normalisasi harus di dalam pipeline** atau fungsi yang tersimpan, bukan dilakukan manual sekali di notebook lalu lupa saat inference.

**Kesalahan umum:** menghapus stopword "tidak" pada analisis sentimen; menghapus seluruh angka padahal nomor telepon membedakan spam; melakukan lowercase pada NER; memakai slang dictionary yang salah domain.

**Kriteria lulus:** contoh sebelum/sesudah ditampilkan; token khusus `[URL]`, `[EMAIL]`, `[PHONE]`, `[USER]` diuji; normalisasi dipakai sama di train dan inference.

## Tahap 3: Tokenisasi

**Tujuan:** memecah teks menjadi unit yang dimodelkan.

| Tokenizer | Cara kerja | Kelebihan | Kekurangan | Kapan pakai |
|---|---|---|---|---|
| Whitespace/regex | pisah spasi dan tanda baca | cepat, dapat dijelaskan | kata tidak dikenal (OOV) | BoW/TF-IDF |
| Word-level | satu kata satu token | sederhana | kosakata besar, OOV | data kecil bahasa formal |
| Character-level | satu karakter satu token | tangguh typo | urutan panjang | bahasa noisy, OCR |
| BPE | gabung pasangan karakter paling sering | subword, menangani kata langka | token tidak selalu bermakna linguistik | LLM modern |
| WordPiece | mirip BPE, pilih pasangan dengan likelihood | umum di BERT | implementasi | transformers |
| SentencePiece/Unigram | memodelkan probabilitas subword | bahasa tanpa spasi (CJK), multilingual | butuh training korpus | model multilingual |

### 3.1 BPE dari nol (ringkas)

```python
from collections import Counter

def bpe_learn(words, num_merges=20):
    # words: list of token tuple, misal [("l","o","w"), ...]
    vocab = Counter(words)
    merges = []
    for _ in range(num_merges):
        pairs = Counter()
        for word, freq in vocab.items():
            for a, b in zip(word, word[1:]):
                pairs[(a, b)] += freq
        if not pairs:
            break
        (a, b), _ = pairs.most_common(1)[0]
        merges.append((a, b))
        new_vocab = Counter()
        for word, freq in vocab.items():
            new_word = []
            i = 0
            while i < len(word):
                if i < len(word) - 1 and (word[i], word[i+1]) == (a, b):
                    new_word.append(a + b)
                    i += 2
                else:
                    new_word.append(word[i])
                    i += 1
            new_vocab[tuple(new_word)] += freq
        vocab = new_vocab
    return merges

print(bpe_learn([tuple("low"), tuple("lower"), tuple("newest"), tuple("widest")], num_merges=8))
```

### 3.2 Aturan tokenisasi praktis

* Untuk TF-IDF, gunakan `TfidfVectorizer(token_pattern=...)` dan konsisten antara fit dan transform.
* Untuk transformer, **wajib memakai tokenizer yang sama** dengan model pretrained. Parameter `max_length`, `truncation`, `padding` harus sama saat training dan inference.
* Perhatikan **fertilitas token** bahasa Indonesia: kalimat lebih panjang bisa terpotong karena tokenisasi subword yang boros. Cetak rasio token/kata dan panjang maksimum.
* Pastikan special token (`[CLS]`, `[SEP]`, `<pad>`, `<bos>`, `<eos>`) ditangani benar; jangan sampai mask loss untuk padding.
* Untuk model generatif, chat template harus dipakai (system/user/assistant) sesuai model.

**Kesalahan umum:** tokenizer dilatih di seluruh data sebelum split; `max_length` terlalu pendek sehingga info penting terpotong; padding dihitung dalam loss; token `[PAD]` dihitung dalam evaluasi.

**Kriteria lulus:** contoh teks dan hasil tokenisasi ditampilkan; panjang token diukur (persentil 50, 95, 99); token OOV/UNK dicek.

## Tahap 4: Preprocessing Linguistik

**Tujuan:** memanfaatkan struktur bahasa jika membantu model klasik atau analisis.

| Teknik | Penjelasan | Kapan membantu | Kapan merusak |
|---|---|---|---|
| Stopword removal | buang kata umum | BoW/TF-IDF untuk topik | sentimen, negasi, phrasal verbs |
| Stemming | potong imbuhan | klasifikasi teks Indonesia | transformer, makna berubah (`berjalan` vs `jalan`) |
| Lemmatization | kata ke lemma | analisis bahasa | butuh POS, lebih lambat |
| POS tagging | kelas kata | NER, parsing | data kecil |
| NER | ekstraksi nama, lokasi, organisasi | informasi terstruktur | label manual mahal |
| Dependency parsing | struktur kalimat | relasi | jarang untuk klasifikasi dasar |
| Negation handling | `tidak`+kata dianggap fitur negatif | sentimen, masalah medis | harus dicek tidak menimbulkan noise |

### 4.1 Stemming sederhana bahasa Indonesia

```python
PREFIXES = ("me", "ber", "di", "ter", "pe", "se", "ke")
SUFFIXES = ("kan", "an", "nya", "i", "lah", "kah", "pun")

def stem_id(word):
    word = word.lower()
    changed = True
    while changed:
        changed = False
        for suf in SUFFIXES:
            if word.endswith(suf) and len(word) > len(suf) + 3:
                word = word[:-len(suf)]
                changed = True
        for pre in PREFIXES:
            if word.startswith(pre) and len(word) > len(pre) + 3:
                word = word[len(pre):]
                changed = True
    return word

for w in ["membeli", "pembelajaran", "berjalan", "kebersihan", "kata-kata"]:
    print(w, "->", stem_id(w))
```

Stemming naif ini bisa salah (`beras` -> `as` jika tidak dilindungi aturan minimal 4 huruf dan kamus). Untuk produksi pakai library **Sastrawi** atau **Indonesian stemmer**, dan evaluasi dampaknya pada validasi. Untuk transformer, **tidak perlu stemming**; biarkan subword tokenizer bekerja.

### 4.2 Stopword

Daftar stopword harus disimpan di repo (`data/processed/stopwords_id.txt`) dan berversi. Perhatikan kata "tidak", "bukan", "belum", "jangan" adalah stopword yang sangat penting untuk sentimen. Untuk retrieval/RAG, jangan membuang stopword dari query tanpa evaluasi; TF-IDF sudah mengatur bobot.

**Kesalahan umum:** memakai stopword list Inggris untuk teks Indonesia; membuang negasi; stemming berlebihan di teks singkat; dan melakukan preprocessing yang terlalu agresif sampai token penting hilang.

## Tahap 5: Ekstraksi Fitur

**Tujuan:** mengubah teks bersih menjadi representasi numerik yang bisa dimodelkan.

### 5.1 Representasi klasik

* **Bag of Words (BoW):** hitung munculnya token. Sederhana, tapi kata umum mendominasi.
* **TF-IDF:**

$$TF(t,d) = \frac{f_{t,d}}{\sum_{t'} f_{t',d}}, \quad IDF(t) = \log\frac{1+n}{1+df(t)} + 1$$

$$w_{t,d} = TF(t,d) \cdot IDF(t)$$

  Scikit-learn memakai `smooth_idf` dan `norm='l2'` default. Parameter penting: `ngram_range`, `min_df`, `max_df`, `max_features`, `sublinear_tf`, `lowercase`, `token_pattern`, `stop_words`.

* **Char n-gram:** menangkap typo, imbuhan, kemiripan morfologi. Kombinasi word+char n-gram kuat untuk teks pendek tidak baku.
* **HashingVectorizer:** hemat memori dan stateless, tetapi tidak ada `idf_`.
* **LSA/TruncatedSVD:** reduksi dimensi TF-IDF menjadi embedding topik 50-300 dimensi; bisa untuk visualisasi dan retrieval.

### 5.2 Embedding statis dan kontekstual

| Jenis | Contoh | Kelebihan | Kekurangan |
|---|---|---|---|
| Statis | Word2Vec, FastText, GloVe | cepat, tanpa GPU | satu kata satu vektor, tidak peka konteks |
| Subword | FastText | tangguh typo dan imbuhan | dimensi tinggi |
| Kontekstual | BERT, IndoBERT, E5 | makna sesuai konteks | butuh GPU/latensi |
| Sentence embedding | Sentence-Transformers, E5, BGE | cocok retrieval semantik | butuh model dan normalisasi |

Untuk baseline lokal tanpa internet, gunakan TF-IDF + SVD sebagai embedding. Untuk produksi, pertimbangkan model multilingual yang mendukung bahasa Indonesia.

### 5.3 Contoh pipeline fitur

```python
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.decomposition import TruncatedSVD
from sklearn.pipeline import Pipeline, FeatureUnion

tfidf_word = TfidfVectorizer(ngram_range=(1, 2), min_df=2, max_df=0.9, sublinear_tf=True)
tfidf_char = TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5), min_df=2)

features = FeatureUnion([
    ("word", tfidf_word),
    ("char", tfidf_char),
])
pipe = Pipeline([
    ("features", features),
    ("svd", TruncatedSVD(n_components=100, random_state=42)),
])
```

**Kesalahan umum:** `fit_transform` pada seluruh data sebelum split; `min_df` terlalu tinggi untuk data kecil sehingga kosakata kosong; `max_features` terlalu kecil menghapus sinyal; lupa normalisasi L2 untuk cosine; dan memakai char n-gram terlalu besar sehingga matriks meledak.

**Kriteria lulus:** dimensi fitur, jumlah kosakata, sparsity, dan contoh top TF-IDF per kelas dicetak; pipeline di-fit hanya di train.

## Tahap 6: Model Klasik, Threshold, dan Error Analysis

**Tujuan:** baseline kuat, cepat, dan dapat dijelaskan.

| Model | Karakteristik | Cocok untuk |
|---|---|---|
| Multinomial Naive Bayes | cepat, asumsi independensi | baseline spam, data kecil |
| Logistic Regression | linear, koefisien bisa dibaca | baseline umum, probabilitas |
| Linear SVC | margin maksimal, kuat di sparse | teks berdimensi tinggi |
| Complement Naive Bayes | lebih baik untuk imbalance | kelas minoritas |
| SGDClassifier | sangat cepat, online learning | data besar |
| LightGBM/XGBoost | menangkap interaksi | fitur numerik/metadata tetapi kurang optimal untuk sparse mentah |
| MLPClassifier | non-linear ringan | embedding SVD/TF-IDF |

### 6.1 Cross validation dan imbalance

```python
from sklearn.model_selection import StratifiedKFold, cross_validate
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline

clf = Pipeline([
    ("tfidf", TfidfVectorizer(ngram_range=(1, 2), min_df=2, sublinear_tf=True)),
    ("model", LogisticRegression(max_iter=2000, class_weight="balanced", random_state=42)),
])
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
scores = cross_validate(clf, texts_train, y_train, cv=cv, scoring=["roc_auc", "average_precision", "f1"])
print(scores)
```

* Laporkan **ROC AUC** untuk ranking, **PR AUC** untuk kelas positif langka, dan **F1/precision/recall** pada ambang terpilih.
* `class_weight="balanced"` membantu tetapi tidak selalu cukup; coba threshold tuning di out-of-fold predictions.
* Kalibrasi probabilitas dengan `CalibratedClassifierCV` jika probabilitas dipakai untuk keputusan biaya.

### 6.2 Error analysis

1. Ambil 20 false positive dan 20 false negative dari validasi.
2. Tandai pola: sarcasm, campur bahasa, typo, kata domain, panjang teks.
3. Lihat koefisien/top fitur per kelas untuk model linear.
4. Perbaiki data/label/preprocessing berdasarkan temuan, bukan menebak.
5. Ulangi eksperimen dan catat perubahan metrik.

**Kesalahan umum:** hanya memakai accuracy; membandingkan model dengan split berbeda; tidak melakukan error analysis; tuning hyperparameter di test; mengubah preprocessing setelah split tanpa ulang pipeline.

## Tahap 7: Model Sekuens Neural (Opsional)

**Tujuan:** menangkap urutan dan konteks lokal ketika BoW kurang.

| Arsitektur | Ide | Catatan |
|---|---|---|
| Embedding + mean pooling | rata rata vektor kata | dasar sentence embedding |
| TextCNN | beberapa kernel convolution 1D | cepat, kuat untuk klasifikasi |
| RNN/LSTM/GRU | state berurutan | bisa hilang/vanishing, latih dengan gradient clipping |
| Attention | bobot relevansi | dasar transformer |
| Hybrid TF-IDF + embedding | gabungkan fitur sparse dan dense | sering menaikkan skor |

Pra-praktik:

* PADDING di akhir, mask di loss, panjang maksimum dari persentil 95.
* Vocabulary minimum frequency, token `<unk>`, `<pad>`.
* Embedding dimension 50-300 untuk data kecil; jangan mulai dari 512 jika data hanya ribuan.
* Pakai early stopping dan evaluasi per epoch di validasi.
* Untuk bahasa Indonesia, embedding pretrained (FastText multilingual / IndoBERT) jauh lebih efisien daripada training dari nol.

## Tahap 8: Fine Tuning Transformer

**Tujuan:** memanfaatkan model pretrained untuk akurasi maksimal.

### 8.1 Alur

1. Pilih model yang sesuai bahasa dan tugas: IndoBERT/IndoBERTweet untuk Indonesia, mBERT/XLM-R untuk multilingual, DeBERTa/ModernBERT untuk Inggris.
2. Tokenizer model + `max_length` berdasarkan distribusi panjang teks; truncation dan padding.
3. Format input: `[CLS] teks [SEP]` atau `text, text_pair` untuk NLI.
4. Tambahkan classification head (`num_labels`).
5. Hyperparameter awal: `lr=2e-5` sampai `5e-5`, `epochs=3` sampai `5`, `batch=16` atau `32`, `weight_decay=0.01`, warmup 10 persen, scheduler linear/cosine.
6. Gunakan mixed precision (`fp16`/`bf16`), gradient accumulation jika memori kecil.
7. Evaluasi setiap epoch pada validasi dengan macro F1, simpan checkpoint terbaik.
8. Untuk data sangat kecil, freeze layer bawah dan latih layer atas atau pakai LoRA.
9. Untuk imbalance, pakai `class_weight` di loss atau focal loss; threshold tuning di validasi.
10. Uji pada test sekali setelah semua keputusan selesai.

### 8.2 Contoh pseudo code

```python
from transformers import AutoTokenizer, AutoModelForSequenceClassification
from transformers import Trainer, TrainingArguments

model_name = "indobenchmark/indobert-base-p1"
tokenizer = AutoTokenizer.from_pretrained(model_name)

def tokenize(batch):
    return tokenizer(batch["text"], padding="max_length", truncation=True, max_length=128)

train_ds = train_ds.map(tokenize, batched=True)
model = AutoModelForSequenceClassification.from_pretrained(model_name, num_labels=2)

args = TrainingArguments(
    output_dir="models/indobert_spam",
    learning_rate=2e-5,
    per_device_train_batch_size=16,
    per_device_eval_batch_size=32,
    num_train_epochs=3,
    weight_decay=0.01,
    eval_strategy="epoch",
    save_strategy="epoch",
    load_best_model_at_end=True,
    metric_for_best_model="f1",
    fp16=False,
)
```

### 8.3 Parameter efisien: LoRA

LoRA membekukan bobot asli `W` dan menambahkan matriks low-rank `B A`:

$$W' = W + \frac{\alpha}{r} B A$$

dengan `r` kecil (4 sampai 64), `A` berbentuk `(r, d_in)`, `B` `(d_out, r)`. Jumlah parameter yang dilatih turun drastis (misal di bawah 1 persen), tetapi memori aktivasi masih perlu. Hyperparameter umum: `r=8` atau `16`, `lora_alpha=16` atau `32`, `lora_dropout=0.05`, target modul attention (`q_proj`, `v_proj`) atau semua linear.

**Kesalahan umum:** `max_length` terlalu pendek atau terlalu panjang (boros); learning rate terlalu besar untuk fine tuning; data validation ikut dilatih; melupakan `model.eval()` saat inferensi; tidak menormalkan embedding untuk cosine; label mapping tidak konsisten.

## Tahap 9: Generation, Decoding, dan Evaluasi

**Tujuan:** menghasilkan teks dan menilainya.

### 9.1 Strategi decoding

| Strategi | Cara | Efek |
|---|---|---|
| Greedy | ambil token paling mungkin tiap langkah | deterministik, bisa repetitif |
| Beam search | pertahankan `k` hipotesis terbaik | kualitas naik, lebih lambat |
| Top-k sampling | sampel dari k token teratas | kreatif, ada keacakan |
| Top-p (nucleus) | sampel dari kumulatif probabilitas p | adaptif terhadap distribusi |
| Temperature | `softmax(logits / T)` | T<1 fokus, T>1 beragam |
| Repetition penalty | penalti token yang sudah muncul | kurangi pengulangan |
| Length penalty | penyesuaian panjang | kontrol panjang ringkasan |

### 9.2 Metrik

* **Perplexity:** `exp(mean negative log likelihood)` pada data uji; makin kecil makin baik. Hanya sebanding untuk tokenizer yang sama.
* **BLEU:** presisi n-gram dengan brevity penalty; bagus untuk terjemahan, kurang untuk ringkasan bebas.
* **ROUGE-N/ROUGE-L:** recall overlap n-gram/longest common subsequence; standar ringkasan.
* **METEOR:** varian BLEU dengan sinonim/stemming.
* **BERTScore:** kemiripan embedding kontekstual.
* **Evaluasi manusia:** kebenaran, kelengkapan, keterbacaan, sitasi, keamanan.
* **LLM-as-judge:** murah dan cepat, tetapi bias posisi, panjang, dan model; selalu dikalibrasi dengan sampel manusia dan prompt yang terstruktur.

### 9.3 Hallucination dan sitasi

* Dekatkan jawaban ke sumber (grounding), minta sitasi `[1]`, `[2]`.
* Untuk pertanyaan di luar konteks, instruksikan menjawab `TIDAK TAHU`.
* Evaluasi **faithfulness**: apakah setiap klaim didukung konteks? Bisa manual atau dengan entailment model.
* Jangan menilai kefasihan sebagai kebenaran.

**Kesalahan umum:** membandingkan perplexity antar tokenizer berbeda; hanya memakai BLEU untuk ringkasan; prompt judge terlalu longgar; tidak ada pemeriksaan manusia.

## Tahap 10: Deployment dan Monitoring

**Tujuan:** model NLP berjalan stabil, cepat, dan aman.

1. **Serialisasi pipeline:** simpan vectorizer + model + fungsi cleaning dalam satu artefak (joblib/ONNX/TorchScript) atau kontainer.
2. **Konsistensi preprocessing:** fungsi normalisasi identik; versi kamus slang dan stopword disimpan.
3. **Optimasi:** batching, ONNX Runtime, quantization int8, distilasi model besar ke kecil, caching untuk query berulang.
4. **API kontrak:** validasi panjang maksimum, encoding UTF-8, handling teks kosong, timeout.
5. **Monitoring:** distribusi panjang teks, distribusi bahasa, distribusi prediksi, confidence, latensi p95, tingkat fallback/human review.
6. **Drift:** perubahan kosakata/slang, topik baru, domain baru. Simpan sampel untuk retraining.
7. **Privasi:** sensor PII sebelum logging, retensi terbatas, enkripsi.
8. **Evaluasi A/B:** metrik bisnis (resolusi tiket, konversi, waktu proses), bukan hanya F1 offline.

**Kesalahan umum:** training di environment berbeda dari production, model file besar tanpa kompresi, dan tidak ada batas input sehingga teks sangat panjang membuat timeout.

## Tahap 11: Kekhususan Bahasa Indonesia

1. **Morfologi produktif:** imbuhan `me-`, `ber-`, `pe-`, `ke-...-an` membuat kosakata sangat kaya. Stemming bisa membantu klasik tetapi merusak untuk transformer.
2. **Slang dan alay:** `gk`, `yw`, `bgt`, `td`, `dr`, `sm` umum di media sosial. Simpan kamus slang domain dan perbarui berkala.
3. **Campur kode:** Indonesia + Inggris dalam satu kalimat (`deadline besok`, `fix banget`). Model multilingual atau tokenizer yang menangani kedua bahasa lebih aman.
4. **Teks pendek:** SMS/tweet sangat pendek; char n-gram dan fitur tambahan (panjang, jumlah angka, URL) membantu.
5. **Sumber data:** gunakan dataset Indonesia yang sah lisensinya (misal IndoNLU, IndoBERT, Sastrawi, kamus KBBI untuk validasi).
6. **Evaluasi budaya:** sentimen sarkasme dan konteks lokal; validasi dengan annotator lokal.

## Troubleshooting

| Gejala | Penyebab umum | Perbaikan |
|---|---|---|
| Akurasi validasi tinggi, test rendah | leakage vectorizer, duplikat | split dulu, pipeline fit di train, hapus duplikat |
| Model selalu prediksi kelas mayoritas | imbalance, metrik accuracy | class weight, threshold, macro F1 |
| F1 kelas minoritas rendah | data sedikit, label berisik | oversampling/augmentasi teks, error analysis, few-shot |
| Score spam tinggi untuk teks normal | kata umum seperti "gratis" overfit | regularisasi, kalibrasi, hard negatives |
| Tokenizer warning panjang | `max_length` terpotong | cek distribusi token, naikkan atau ringkas |
| Loss NaN | LR terlalu besar | turunkan LR, gradient clipping, cek input |
| Retrieval buruk | stopword/embedding | evaluasi hit@k, hybrid BM25 + embedding, rerank |
| Fine tune overfit | epoch terlalu banyak | early stopping, weight decay, LoRA, data lebih banyak |
| Inference lambat | model besar | distill/quantize/ONNX, caching, batas max token |
| Teks Indonesia tidak dikenali | normalisasi Inggris | slang kamus ID, model multilingual, char n-gram |

## Latihan Bertahap

1. Tulis fungsi normalisasi yang mempertahankan negasi dan token `[URL]`; uji 10 contoh.
2. Bangun kamus slang 30 entri dan bandingkan dampaknya pada validasi.
3. Implementasikan tokenizer BPE kecil dari nol; cetak merges.
4. Bandingkan TF-IDF word, char, dan gabungan pada SMS spam.
5. Bandingkan Naive Bayes, Logistic Regression, Linear SVC dengan CV stratified.
6. Buat threshold biaya: spam terlewat biaya 10, spam palsu biaya 1.
7. Lakukan error analysis 20 FN dan 20 FP; kelompokkan penyebab.
8. Bangun klasifikasi sentimen Indonesia kecil (50 kalimat) dan bandingkan dengan TF-IDF.
9. Implementasikan embedding TF-IDF + SVD dan retrieval cosine.
10. Susun prompt evaluasi ringkasan dengan rubrik dan bandingkan dengan penilaian manusia.
11. Tulis kartu model: tujuan, data, preprocessing, metrik, ambang, risiko.

## Checklist Tahap

- [ ] Tahap 0: tugas dan metrik jelas.
- [ ] Tahap 1: split stratified, duplikat dihapus.
- [ ] Tahap 2: normalisasi berversi dan konsisten di train/inferensi.
- [ ] Tahap 3: tokenisasi sesuai bahasa, panjang dicek.
- [ ] Tahap 4: stopword/stemming diuji dampaknya.
- [ ] Tahap 5: fitur TF-IDF/embedding di-fit di train.
- [ ] Tahap 6: CV, kalibrasi, threshold, error analysis.
- [ ] Tahap 7: model sekuens memakai mask dan early stopping.
- [ ] Tahap 8: transformer fine tuning dengan checkpoint terbaik.
- [ ] Tahap 9: decoding dan metrik sesuai tugas.
- [ ] Tahap 10: deployment, versi, monitoring, privasi.
- [ ] Tahap 11: pemeriksaan khusus bahasa Indonesia.

## Referensi

* Jurafsky & Martin, Speech and Language Processing (edisi 3, draft).
* Hugging Face NLP Course dan dokumentasi tokenizer.
* IndoBERT dan IndoNLU (benchmark bahasa Indonesia).
* Sastrawi untuk stemming bahasa Indonesia.
* rasbt/LLMs-from-scratch dan karpathy/nn-zero-to-hero.
* Notebook 14, 20, dan `notebooks/optional/03_attention_dari_nol.ipynb`.

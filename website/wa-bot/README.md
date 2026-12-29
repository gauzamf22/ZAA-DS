# Bot WhatsApp Pengingat Belajar 07:00 WIB & AI Agent OVHcloud

Bot WhatsApp pribadi berbasis `@whiskeysockets/baileys` dan `node-cron` yang otomatis mengirimkan jadwal belajar harian Data Science setiap jam **07:00 WIB** lengkap dengan tautan langsung ke website Vercel, sekaligus berfungsi sebagai **AI Tutor Agent interaktif** di WhatsApp.

## Fitur Utama

1. **Pengingat Otomatis Jam 07:00 WIB (`Asia/Jakarta`)**: Mengirim target belajar hari ini dari kurikulum 57 minggu beserta tautan langsung pertemuan, notebook praktik, SQL Studio, dan AI Tutor di Vercel.
2. **Perintah Interaktif Pemilik**:
   * `jadwal` : Tampilkan target hari ini dan tautan web.
   * `selesai` : Tandai target hari ini selesai dan naikkan streak harian.
   * `kuis` : Kirim 1 soal kuis pilihan ganda dari minggu aktif (balas `A`, `B`, `C`, atau `D`).
   * `progres` : Tampilkan statistik progres 57 minggu dan skor kuis WA.
   * `minggu 5` : Pindah fokus jadwal ke minggu tertentu (`1` sampai `57`).
   * `link` : Kirim semua tautan cepat website belajar.
3. **AI Tutor Agent Gratis di WhatsApp**: Ketik pertanyaan Data Science, Python, SQL, atau ML apa saja, bot langsung menjawab memakai FastAPI lokal (906 chunk RAG jika Docker menyala) atau langsung ke OVHcloud AI Endpoints gratis.

## Cara Menjalankan Pertama Kali

1. Pastikan nomor bot dan nomor tujuan sudah terisi di `website/wa-bot/.env` (berkas ini otomatis masuk `.gitignore` agar nomor HP pribadimu tidak pernah naik ke GitHub).
2. Jalankan perintah berikut:
   ```powershell
   cd "D:\3. BELAJAR\data science\belajar-data-science\website\wa-bot"
   pnpm start
   ```
3. Terminal akan menampilkan **Kode Pairing 8 Digit** untuk nomor bot. Di HP nomor bot, buka **WhatsApp -> Titik Tiga -> Perangkat Tertaut -> Tautkan Perangkat -> Tautkan dengan nomor telepon**, lalu ketik kode 8 digit tersebut. (Atau jalankan `pnpm run start:qr` jika lebih suka scan QR.)
4. Untuk langsung mencoba kirim 1 pesan jadwal sekarang juga tanpa menunggu jam 07:00 pagi, jalankan `pnpm run send-now`.

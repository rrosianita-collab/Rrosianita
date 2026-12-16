# ClipForge — YouTube Clip Maker

Aplikasi web lokal untuk memotong file video yang Anda miliki atau punya izin untuk edit, lalu mengunduh hasilnya sebagai MP4.

## Penting tentang link YouTube
Kolom link YouTube hanya dipakai untuk menampilkan preview/embed. Aplikasi ini **tidak mengunduh atau mengekstrak stream dari YouTube**. YouTube Data/API resmi tidak menyediakan fungsi umum untuk mengunduh file video. Untuk membuat clip, unggah file sumber yang Anda miliki atau yang pemiliknya memberi izin.

## Kebutuhan
- Node.js 18+
- FFmpeg terpasang dan perintah `ffmpeg` tersedia di PATH

### Instal FFmpeg
- Windows: unduh build FFmpeg dari https://ffmpeg.org/download.html dan tambahkan folder `bin` ke PATH.
- macOS: `brew install ffmpeg`
- Ubuntu/Debian: `sudo apt update && sudo apt install ffmpeg`

## Menjalankan
```bash
npm install
npm start
```
Buka http://localhost:3000

## Fitur
- Preview link YouTube melalui embed resmi.
- Upload video sumber.
- Atur waktu mulai (detik) dan durasi (1–600 detik).
- Pilih output 9:16 vertikal atau 16:9 horizontal.
- Pemrosesan dengan FFmpeg dan unduhan MP4.

## Catatan produksi
Contoh ini ditujukan sebagai starter lokal. Sebelum dipublikasikan ke internet, tambahkan autentikasi, rate limiting, batas penyimpanan, antrean pekerjaan, validasi durasi/ukuran, pembersihan file berkala, HTTPS, dan kebijakan privasi. Jangan menerima URL arbitrer untuk di-fetch oleh server; hal itu dapat menimbulkan risiko SSRF.

## Deployment (server Node.js + FFmpeg)
Aplikasi ini bukan situs statis, jadi GitHub Pages tidak dapat menjalankan backend-nya. Gunakan layanan hosting yang dapat menjalankan container atau server Node.js dengan FFmpeg.

`Dockerfile` yang tersedia memasang Node.js dan FFmpeg, menjalankan aplikasi sebagai pengguna non-root, dan membaca port dari environment variable `PORT` (default 3000). Jika repository berisi aplikasi ini di subfolder, atur root directory layanan hosting ke `youtube-clip-maker`. Health check tersedia di `/healthz`.

Contoh lokal dengan Docker:
```bash
docker build -t youtube-clip-maker .
docker run --rm -p 3000:3000 youtube-clip-maker
```

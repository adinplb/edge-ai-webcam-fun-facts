# RootFacts — AI Vegetable Fun Fact App

Aplikasi web yang mengenali sayuran lewat kamera (TensorFlow.js) lalu menghasilkan fun fact unik tentang sayuran tersebut secara otomatis menggunakan generative AI lokal di browser (Transformers.js). Aplikasi ini juga dapat diinstal sebagai PWA dan tetap berfungsi tanpa koneksi internet setelah dibuka pertama kali.

## Fitur Utama
- **Si Mata**: deteksi sayuran real-time via kamera menggunakan model TensorFlow.js (Teachable Machine, 18 kelas sayuran), dengan backend adaptif WebGPU → fallback WebGL.
- **Si Otak**: fun fact dinamis dari Transformers.js (`Xenova/LaMini-Flan-T5-77M`, quantized q4), dengan pilihan gaya bahasa (Normal, Lucu, Profesional, Santai) dan device adaptif WebGPU → fallback WASM.
- **Offline-First (PWA)**: dapat diinstal ke Home Screen/Desktop, model AI vision (`.json`/`.bin`) di-precache oleh Service Worker (Workbox) sehingga deteksi tetap berjalan tanpa internet.

Kode sumber sudah lengkap diimplementasikan. Bagian di bawah ini adalah **langkah-langkah manual** yang perlu Anda kerjakan sendiri (setup lokal, deploy ke Netlify, dan verifikasi PWA) karena membutuhkan akun/perangkat Anda sendiri.

---

## 1. Prasyarat
- Node.js v18 ke atas
- Browser modern (disarankan Chrome atau Edge terbaru — mendukung WebGPU; browser lain otomatis fallback ke WebGL/WASM)
- Akun [Netlify](https://netlify.com) (gratis) untuk deploy

## 2. Setup Awal
Jika `node_modules` belum ada:
```bash
npm install
```
(Jika Anda sudah menjalankan `npm install` sebelumnya, langkah ini bisa dilewati.)

## 3. Menjalankan Mode Development
```bash
npm run dev
```
Buka `http://localhost:3001`. Saat pertama kali membuka aplikasi:
1. Izinkan akses kamera saat browser meminta.
2. Tunggu status di header berubah dari "Menunggu Model... NN%" menjadi **"Model AI Siap"** (mengunduh & memuat 2 model AI, bisa memakan waktu beberapa detik hingga menit tergantung koneksi — model generative diunduh dari CDN Hugging Face saat pertama kali).
3. Klik tombol scan, arahkan kamera ke sayuran (atau gambar/foto sayuran di layar lain), tunggu label dan fun fact muncul.
4. Coba ubah dropdown gaya bahasa (Normal/Lucu/Profesional/Santai) dan salin fun fact via tombol copy.

## 4. Build Production
```bash
npm run build      # menghasilkan folder dist/
npm run preview    # preview hasil build secara lokal sebelum deploy
```

## 5. Linter
```bash
npm run lint
```
Pastikan tidak ada error sebelum melakukan submission.

---

## 6. Deploy ke Netlify

Pilih salah satu opsi berikut.

### Opsi A — Netlify CLI (disarankan)
```bash
npm install -g netlify-cli   # sekali saja
netlify login
netlify deploy --prod
```
Saat diminta, isi:
- Build command: `npm run build`
- Publish directory: `dist`

Setelah selesai, CLI menampilkan **Production URL** — salin URL ini.

### Opsi B — Drag & Drop Dashboard (tanpa CLI)
1. Jalankan `npm run build` di lokal.
2. Buka [app.netlify.com](https://app.netlify.com) → **Add new site** → **Deploy manually**.
3. Drag folder `dist/` ke area upload.
4. Salin **Site URL** yang diberikan setelah proses selesai.

### Opsi C — Hubungkan Repository Git (auto-deploy)
1. Push proyek ke GitHub/GitLab (folder `node_modules` sebaiknya di-`.gitignore`).
2. Di Netlify dashboard → **Add new site** → **Import an existing project**.
3. Set Build command: `npm run build`, Publish directory: `dist`.
4. Deploy — konfigurasi `netlify.toml` di root proyek sudah menyediakan pengaturan build & redirect SPA secara otomatis.

## 7. Mengisi STUDENT.txt
Setelah mendapat URL dari salah satu opsi deploy di atas, buka `STUDENT.txt` di root proyek dan isi:
```
APP_URL=https://nama-situs-anda.netlify.app
```

---

## 8. Verifikasi PWA (Wajib Sebelum Submit)

Lakukan langkah berikut di **URL hasil deploy** (bukan `localhost`, karena Service Worker idealnya diuji di HTTPS production; `localhost` juga didukung browser tapi disarankan verifikasi final di URL production).

### a. Verifikasi Aplikasi Dapat Diinstal
1. Buka URL di Chrome/Edge.
2. Perhatikan ikon **Install** di address bar (atau menu **⋮ → Install RootFacts**).
3. Klik untuk memasang — aplikasi akan terbuka sebagai window standalone terpisah.

### b. Verifikasi Service Worker Aktif
1. Buka DevTools (F12) → tab **Application** → panel **Service Workers**.
2. Pastikan status `activated and is running` untuk `sw.js`.

### c. Verifikasi Cache Storage Berisi Model AI
1. DevTools → **Application** → **Cache Storage**.
2. Expand cache bernama `workbox-precache-...` → cari entri `model.json`, `weights.bin`, `metadata.json` (model vision) — ini **wajib ada** sesuai kriteria precaching model AI.
3. Setelah pernah melakukan generate fun fact minimal satu kali, cek juga cache `hf-transformers-cache` (model generative dari Hugging Face CDN) dan `ort-wasm-cache` (runtime ONNX).

### d. Uji Mode Offline
1. DevTools → tab **Network** → centang **Offline**.
2. Reload halaman — aplikasi tetap terbuka (bukti precaching HTML/CSS/JS berhasil).
3. Coba mulai scan — deteksi sayuran tetap berjalan (model vision sudah precached).
4. Fun fact tetap ter-generate jika model generative sudah pernah dimuat sebelumnya di perangkat yang sama.

---

## Struktur Proyek Singkat
```
src/
  services/
    CameraService.js      # Akses kamera (getUserMedia, FPS, start/stop)
    DetectionService.js   # TensorFlow.js: load model, backend adaptif, prediksi
    RootFactsService.js   # Transformers.js: pipeline text2text-generation, tone, prompt
  hooks/useAppState.js     # State management (useReducer)
  components/              # UI (Header, CameraSection, InfoPanel)
  utils/                   # config, helper kamera/error, style
public/model/               # Model TensorFlow.js (Teachable Machine, 18 kelas sayuran)
vite.config.js              # Konfigurasi vite-plugin-pwa (manifest + Workbox)
netlify.toml                # Konfigurasi build & redirect Netlify
```

## Catatan Teknis
- Model vision: Teachable Machine image model, input 224x224, 18 label sayuran.
- Model generative: `Xenova/LaMini-Flan-T5-77M`, dtype `q4`, task `text2text-generation`.
- Backend adaptif divalidasi lewat `navigator.gpu`: TensorFlow.js → WebGPU/WebGL, Transformers.js → WebGPU/WASM.
- Manajemen memori tensor TensorFlow.js menggunakan `tf.tidy()` dan dispose eksplisit pada setiap siklus prediksi.
- Loop deteksi kamera otomatis berhenti (kamera dimatikan) setelah satu fun fact berhasil/gagal dihasilkan, agar hasilnya sempat tampil alih-alih langsung ditimpa oleh siklus deteksi berikutnya. Tekan tombol scan lagi untuk memindai objek baru. Lihat `src/App.jsx` fungsi `stopScanning`.

## Setelah Mengubah Kode (mis. fix bug loading fun fact tak kunjung selesai)
Jika situs sudah pernah di-deploy sebelumnya, perubahan kode di `src/` **tidak otomatis muncul di URL production** kecuali Anda redeploy:
- **Opsi A/B di atas (CLI atau drag & drop manual)**: jalankan ulang `npm run build` lalu `netlify deploy --prod` (atau drag & drop ulang folder `dist/`) — ini langkah manual yang perlu Anda lakukan sendiri setiap kali source code berubah.
- **Opsi C (Git-connected)**: cukup commit & push ke repository — Netlify akan build & deploy otomatis, tidak perlu upload `dist/` manual.

## Apa itu Root Fact App
Root Fact App adalah aplikasi asisten berbasis web yang dirancang untuk menambah nilai interaktivitas pada pengalaman pengguna melalui kemampuan mengenali jenis sayuran dan menyajikan informasi unik secara otomatis. Aplikasi ini menggabungkan dua fungsionalitas utama.

Si Mata (Computer Vision): Menggunakan kamera untuk mengenali berbagai jenis sayuran.
Si Otak (Generative AI): Setelah sayuran dikenali, ia akan menceritakan fakta menarik (fun fact) yang unik tentang sayuran tersebut.


## Apa yang Akan Anda Kerjakan?
Misi utama Anda pada submission ini adalah menyempurnakan starter project yang telah kami sediakan agar menjadi aplikasi yang memberikan nilai tambah bagi penggunanya.

Kami telah menyiapkan sebuah TODO list sebagai bantuan agar Anda tetap fokus pada sasaran utama pembelajaran. Namun, Anda tidak harus terpaku sepenuhnya pada instruksi TODO tersebut. Kami sangat mendukung Anda untuk berkreasi dan menggunakan pendekatan atau logika berbeda sesuai pemahaman Anda, selama tujuan utama integrasi AI berhasil dicapai dengan baik. Fokus pengerjaan Anda meliputi.

Mengintegrasikan Model: Melengkapi logika penglihatan (TensorFlow.js) agar aplikasi mampu mengenali sayuran secara langsung melalui kamera.
Membangun Jembatan Logika: Menghubungkan hasil deteksi sayuran ke model bahasa (Transformers.js) untuk menciptakan konten fun fact yang menarik.
Menjamin Ketangguhan: Memastikan aplikasi tetap dapat memberikan informasi meskipun perangkat sedang tidak memiliki koneksi internet (Offline-First) melalui fitur instalasi aplikasi (PWA).


## Mengenai Codebase Sekarang
Codebase ini memilih Jalur Arsitektur (MVP atau React): yang Ditujukan bagi siapa aja yang ingin menguji kemampuan manajemen kode tingkat lanjut menggunakan pola arsitektur Model-View-Presenter (MVP) atau pustaka React. Jalur ini merupakan syarat wajib untuk memenuhi kriteria pengerjaan tingkat lanjut demi mendapatkan nilai maksimal Bintang 5.


## Kriteria 1: Mengembangkan Fitur Deteksi Sayuran (Computer Vision)
Memastikan aplikasi berhasil melihat dan memprediksi sayuran menggunakan TensorFlow.js.
- Aplikasi berhasil meminta atau mengakses izin kamera (MediaStream API).
- Model TensorFlow.js berhasil dimuat
- Aplikasi menampilkan label hasil prediksi pada antarmuka pengguna (UI).
- Fitur streaming kamera aktif dan model TensorFlow.js berhasil dimuat.
- Aplikasi dapat menampilkan label nama sayuran secara otomatis saat objek dideteksi.
- Menerapkan fitur FPS Limit yang dapat dikonfigurasi melalui UI atau kode.
- Menampilkan indikator loading atau status seperti "Menunggu Model..." disertai persentase saat inisialisasi awal.
- Menerapkan Backend Adaptif: Kode mampu melakukan pengecekan `navigator.gpu` untuk menggunakan WebGPU dengan fallback otomatis ke WebGL.
- Manajemen Memori: Secara disiplin menggunakan `tf.tidy()` atau `.dispose()` pada setiap siklus prediksi agar aplikasi tetap ringan di peramban pengguna.
Menggunakan arsitektur MVP atau library React.
- Gunakan library TensorFlow.js yang sama dengan versi latihan. Jika terdapat pembaruan gunakan versi yang spesifik seperti berikut.
https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js
- Ketika menerapkan strategi Backend Adaptif, Anda akan menemukan error berikut jika belum menyertakan pemanggilan library `tfjs-backend-webgpu`.


## Kriteria 2: Mengintegrasikan Generative AI untuk Konten Fun Fact
Memastikan aplikasi dapat memproses label prediksi menjadi teks kreatif menggunakan Transformers.js. 
- Konten Fun Fact bersifat dinamis
- Aplikasi menggunakan pustaka Generative AI lokal (Transformers.js) sesuai materi modul.
- Teks hasil generasi muncul di UI setelah objek berhasil dideteksi.
- Aplikasi berhasil mengirimkan hasil deteksi (label) ke dalam prompt AI secara dinamis.
- Berhasil menampilkan teks Fun Fact unik yang relevan dengan jenis sayuran yang dideteksi.
- Menerapkan fitur Salin ke Papan Klip (Copy to Clipboard) untuk teks hasil AI.
- Mengatur parameter `temperature`, `max_new_tokens`, `top_p`, dan `do_sample` untuk menjaga performa.
- Fitur Persona Dinamis: Menyediakan pilihan gaya bahasa (contoh: Gaya "Lucu" atau "Sejarah") melalui elemen dropdown/radio button yang secara otomatis mengubah gaya penulisan AI.
- Menerapkan Backend Adaptif: Kode mampu melakukan pengecekan `navigator.gpu` untuk menggunakan WebGPU dengan fallback otomatis ke WebGL.
- Karena keterbatasan konteks bahasa, berikan prompt menggunakan bahasa Inggris. 
- Gunakan pengaturan `max_new_tokens` maksimal 150 token agar proses generasi teks tetap responsif dan tidak menyebabkan browser pengguna menjadi macet atau 'freeze' karena beban komputasi lokal yang terlalu berat.
- Untuk mengerjakan tugas sederhana, Anda dapat menggunakan konfigurasi `{ dtype: “q4” }` agar library Transformers.js tidak mengunduh versi full dari model yang sedang digunakan.
- Gunakan `await navigator.clipboard.writeText(<generative-text>);` untuk membuat fitur copy to clipboard.



## Kriteria 3: Menerapkan Offline Capability dan Deployment
Memastikan aplikasi dapat diakses menggunakan URL publik dan berjalan secara luring (offline).
- Aplikasi berhasil di-deploy ke Netlify.
- Berhasil mengonfigurasi Web App Manifest dan Service Worker menggunakan Workbox.
- Menerapkan Precaching pada aset inti (HTML, CSS, dan JS) agar aplikasi tetap dapat terbuka meski tanpa internet.
- Melampirkan URL hasil deployment dalam STUDENT.txt
- Implementasi Linter: Menyertakan konfigurasi linter (seperti ESLint) di dalam proyek untuk menjaga konsistensi gaya penulisan kode di seluruh berkas.
- Aplikasi Dapat Diinstal: Berhasil mengonfigurasi Web App Manifest secara lengkap dan meregistrasikan Service Worker dengan benar sehingga aplikasi dikenali oleh browser sebagai aplikasi yang dapat diinstal (muncul tombol "Install" di address bar atau perintah "Add to Home Screen").
- Offline AI Model: Berhasil melakukan Precaching pada berkas model AI (file `.json` dan `.bin`) di `sw.js` sehingga proses deteksi tetap berfungsi meski dalam mode pesawat/tanpa internet.
- Pastikan berkas service worker sudah aktif melalui Developers Tools berikut.
- Sebelum mengirimkan submission, pastikan berkas cache dapat ditemukan pada Cache Storage.


## Ketentuan Berkas Submission
- Berkas submission yang dikirim merupakan folder proyek dari Fun Fact App dalam bentuk ZIP.
- Jika menggunakan MVP dan React, pastikan Anda menghapus folder node_modules sebelum membuat berkas ZIP.
- Anda boleh menambahkan berkas aset seperti gambar selama aset tersebut digunakan pada proyek Anda.



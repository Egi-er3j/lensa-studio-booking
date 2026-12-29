# Lensa Studio Booking

Bangun aplikasi web full-featured bernama "LensaStudio — Sistem Booking & Manajemen Studio Foto" dalam Bahasa Indonesia menggunakan React, TypeScript, Tailwind CSS, Lucide React Icons, dan Recharts.

ATURAN WAJIB SEBELUM MULAI:
- Jangan gunakan backend eksternal, database cloud, atau Supabase dulu. Seluruh state (akun, paket, booking, sesi login) WAJIB berjalan 100% langsung di browser menggunakan React state + localStorage (dilengkapi try/catch aman) dengan data mockup otomatis saat aplikasi pertama kali dibuka.
- Pastikan tidak ada halaman kosong (blank screen), tidak ada broken image, dan semua tombol, modal, filter, pencarian, chart, serta print invoice berfungsi penuh.
- Gunakan format mata uang Rupiah Indonesia (contoh: Rp 1.250.000), tanggal Bahasa Indonesia (contoh: Kamis, 17 Des 2026), dan zona waktu WITA.
- Gunakan identitas studio: "LensaStudio", alamat "Jl. Boulevard Raya, Panakkukang, Makassar", dan footer/invoice credit: "EGI ADRIAN • NIM: 10584112292".

================================================================
1. SISTEM DESAIN & ESTETIKA (EDITORIAL LUXURY)
================================================================
Buat desain bergaya butik studio foto editorial yang hangat, mewah, minimal, dan fotogenik (hindari tampilan SaaS biru generik):

Palet Warna Utama:
- Background halaman (Cream): #FAF7F2
- Permukaan sekunder (Sand): #F2EDE4
- Kartu (Card White): #FFFFFF dengan border 1px solid #E7E2D9 dan shadow sangat halus (0 2px 12px rgba(28,25,23,0.05))
- Teks utama (Charcoal Ink): #1C1917
- Teks sekunder (Muted Stone): #78716C
- Aksen utama (Warm Bronze): #B45309 (hover: #92400E)
- Highlight (Amber Studio): #D97706

Tipografi (Google Fonts):
- Heading, brand logo, angka KPI, total invoice: "Playfair Display" (serif elegan, editorial)
- Teks UI, form, tabel, badge, tombol: "Plus Jakarta Sans" (bersih, modern)

Visual Artwork Anti-Broken-Image:
- Buat komponen/helper generator SVG editorial artistik (gradasi mewah + siluet lengkung arsitektur + lingkaran cahaya/lens flare + tipografi minimal) sebagai artwork utama sekaligus fallback gambar otomatis untuk 6 tema warna:
  - warm: gradasi #2D2118 → #7C4A27, glow #F5C487
  - noir: gradasi #0F0E0D → #2B2623, glow #D97706
  - daylight: gradasi #EAE4DB → #CFC6B8, glow #FFFFFF (teks gelap #1C1917)
  - sage: gradasi #1F2A24 → #465B4F, glow #DCE7DD
  - rose: gradasi #3A2322 → #8B5A53, glow #F6D3CC
  - cobalt: gradasi #18222F → #3B4F66, glow #CBD5E1
- Jika Admin mengisi URL gambar custom pada paket atau galeri dan gambar gagal dimuat (onError), otomatis fallback ke artwork SVG temanya agar tampilan selalu tajam.

Status Badge Konsisten:
- Pending: bg-amber-50 text-amber-800 border-amber-200
- Paid: bg-blue-50 text-blue-800 border-blue-200
- Editing: bg-purple-50 text-purple-800 border-purple-200
- Selesai: bg-emerald-50 text-emerald-800 border-emerald-200
- Dibatalkan: bg-stone-100 text-stone-500 border-stone-200

Komponen & Micro-interaction:
- Header sticky (bg-white/95 backdrop-blur border-b border-[#E7E2D9]) yang hanya tampil setelah login:
  - Kiri: ikon aperture dalam kotak charcoal + judul "LensaStudio" & subjudul "Manajemen Studio & Galeri Klien".
  - Tengah (desktop): pill navigation bar berlatar Sand (#F2EDE4/70) dengan tombol aktif hitam Charcoal (#1C1917) teks putih: "Katalog", "Booking", "Pesanan & Galeri", dan "Dashboard Admin" (hanya muncul untuk role admin).
  - Kanan: badge pill "Mode Lokal" (dot amber), nama & role user aktif, tombol "Keluar".
  - Mobile: bar navigasi horizontal scrollable di bawah header agar nyaman di layar HP.
- Animasi transisi halaman fadeIn lembut (opacity + translateY 6px, 0.25s).
- Card hover terangkat halus (-2px) dengan shadow lebih lembut.
- Sistem Toast notification elegan di pojok kanan atas/bawah untuk setiap aksi (sukses hijau, error merah, info netral).
- Gunakan dialog konfirmasi sebelum aksi destruktif (batalkan pesanan, hapus paket, reset data demo).

================================================================
2. AUTENTIKASI, ROLE & PROTEKSI ROUTE
================================================================
- Role: "admin" dan "client".
- Simpan data state di localStorage key "lensastudio_state_v1" dan sesi user di "lensastudio_session_v1".
- Route aplikasi (5 halaman utama):
  1. /login — jika sudah login, arahkan otomatis ke /katalog.
  2. /katalog — wajib login.
  3. /booking — wajib login.
  4. /pesanan — wajib login.
  5. /admin — wajib login DAN wajib role "admin" (jika diakses client, tampilkan toast error dan redirect ke /katalog).
- Jika belum login dan membuka halaman selain /login, redirect ke /login.
- Scroll otomatis ke atas setiap berpindah halaman.

================================================================
3. DETAIL LENGKAP 5 HALAMAN
================================================================

--- HALAMAN 1: LOGIN & REGISTER (/login) ---
- Layout split-screen 2 kolom di desktop (stacked rapi di mobile):
  - Kolom kiri (Hero Visual Editorial): latar artwork studio "warm" penuh dengan overlay gelap lembut, badge kecil "Editorial Studio System", headline serif besar "Kelola Sesi & Momen Terbaik dalam Satu Ruang.", deskripsi singkat, serta 3 highlight fitur ringkas (Anti-Double Booking, Tarif Dinamis Otomatis, Galeri Digital Klien).
  - Kolom kanan (Form Auth): kartu putih elegan dengan tab beralih "Masuk" dan "Daftar Akun".
    - Tab Masuk: input Email, Password (dengan tombol show/hide password), tombol "Masuk ke Studio".
    - Tab Daftar: input Nama Lengkap, Email, No. WhatsApp, Password (min 6 karakter). Validasi email duplikat; akun baru otomatis ber-role "client" dan langsung login ke /katalog.
    - Section menonjol di bawah form bertajuk "Akses Cepat Demo (1-Klik)":
      - Tombol "Login Admin" (masuk sebagai admin@lensastudio.id)
      - Tombol "Login Client" (masuk sebagai egi@client.id)
    - Catatan kecil di bawah: info kredensial demo + kredit pengembang "EGI ADRIAN • NIM: 10584112292".

--- HALAMAN 2: KATALOG STUDIO & PAKET (/katalog) ---
- Hero Banner Editorial ringkas: salam personal ("Halo, [Nama User]"), headline serif tentang pengalaman sesi di LensaStudio, ringkasan angka cepat (3 Ruang Studio • 6 Paket Aktif • Slot Real-time), dan tombol CTA "Booking Sekarang".
- Section 1 — "Ruang Studio Kami":
  - Grid 3 kolom kartu ruangan: artwork visual sesuai tema ruangan, nama ruang, ukuran, jenis lighting, dan deskripsi singkat.
  - Tombol kecil "Booking di Ruang Ini" yang langsung mengarahkan ke /booking dengan ruangan tersebut sudah terpilih.
- Section 2 — "Paket Pemotretan":
  - Bar filter dengan 5 pill button: "Semua", "Portrait", "Pre-Wedding", "Produk", "Grup & Wisuda" + input pencarian real-time (cari berdasarkan nama, kategori, atau deskripsi paket).
  - Grid responsif (1 / 2 / 3 kolom) kartu paket:
    - Artwork/gambar aspect-ratio menarik + badge kategori di sudut gambar.
    - Nama paket (Playfair Display), deskripsi singkat, info durasi & jumlah foto edit (dengan ikon Lucide), harga Rupiah tegas, tombol "Pilih & Booking" yang membawa paket tersebut langsung terpilih di /booking.
  - Jika hasil pencarian kosong, tampilkan empty state elegan dengan tombol "Reset Filter".

--- HALAMAN 3: BOOKING ENGINE (/booking) ---
- Layout 2 kolom (kiri 7/12 atau 8/12 form pemesanan; kanan 5/12 atau 4/12 kartu Ringkasan Invoice sticky).
- Kolom Kiri (Form Bertahap):
  1. Informasi Klien: input Nama Pemesan (default terisi nama user login, bisa diedit).
  2. Paket & Ruang Studio: dropdown pilih Paket (menampilkan harga) dan dropdown pilih Ruang Studio.
  3. Jadwal Sesi: input Tanggal (default besok, tidak boleh tanggal masa lalu) disertai badge dinamis di samping label tanggal:
     - Jika Senin–Jumat: badge hijau "Diskon Weekday (-10%)"
     - Jika Sabtu–Minggu: badge amber "Biaya Akhir Pekan (+15%)"
  4. Grid Pilihan Jam (8 slot: 09:00, 10:30, 12:00, 13:30, 15:00, 16:30, 18:00, 19:30):
     - FITUR WAJIB — Anti-Double Booking Real-time: cek semua transaksi yang memiliki roomId + date + slot sama DAN status !== "Dibatalkan". Slot yang terisi wajib DISABLED, tampil pudar bergaris coret (line-through), dan berlabel "• Penuh".
     - Slot yang sedang dipilih berwarna Warm Bronze (#B45309) dengan teks putih.
     - Jika user mengganti ruangan atau tanggal dan slot terpilih menjadi penuh, otomatis reset pilihan slot.
  5. Layanan Tambahan (Add-On Opsional): 4 kartu checkbox rapi (nama, deskripsi singkat, harga).
  6. Metode Pembayaran: 2 pilihan radio card bergaya modern: "QRIS Instant" dan "Transfer Bank VA".
  7. Catatan Sesi: textarea opsional (contoh: konsep foto, warna backdrop, jumlah orang).
- Kolom Kanan (Ringkasan Invoice Sticky Real-time):
  - Menampilkan Paket terpilih, Ruang Studio, Tanggal & Jam WITA, rincian Harga Paket, Subtotal Add-On, Baris Strategi Harga Dinamis (warna hijau jika minus Diskon Weekday -10%, warna amber jika plus Biaya Akhir Pekan +15%), dan Total Pembayaran besar (Playfair Display).
  - Rumus WAJIB:
    - subtotal = basePrice + addonsPrice
    - rate = (Sabtu atau Minggu) ? +0.15 : -0.10
    - strategyAmount = Math.round(subtotal * rate)
    - totalPrice = subtotal + strategyAmount
  - Tombol utama "Buat Pesanan & Invoice": validasi slot wajib dipilih + double-check konflik Anti-Double Booking sebelum menyimpan. Generate ID unik berformat "LS-2026-XXXX", simpan pesanan dengan status "Pending", tampilkan toast sukses, reset catatan & slot, lalu redirect ke /pesanan.

--- HALAMAN 4: PESANAN SAYA & GALERI (/pesanan) ---
- Header halaman + pill filter status ("Semua", "Pending", "Paid", "Editing", "Selesai", "Dibatalkan").
- Untuk Client: hanya tampilkan pesanan miliknya (userId === currentUser.id). Untuk Admin: tampilkan seluruh pesanan.
- Urutkan terbaru di atas. Tampilkan empty state ramah + tombol "Buat Booking Pertama" jika kosong.
- Setiap Kartu Pesanan menampilkan:
  - Header kartu: ID Invoice (font mono), nama paket, status badge, total harga.
  - Visual Progress Tracker 4 langkah: Pending → Paid → Editing → Selesai (lingkaran/garis aktif warna bronze/ink). Jika status "Dibatalkan", tampilkan banner tipis abu-abu bertuliskan "Pesanan dibatalkan — slot jadwal telah dibuka kembali."
  - Info ringkas: nama klien, ruang studio, tanggal Indonesia + jam WITA, metode bayar, add-on terpilih, catatan sesi.
  - Tombol Aksi sesuai status:
    - Jika "Pending": tombol "Bayar Sekarang" (accent bronze) dan tombol "Batalkan" (outline merah lembut).
    - Jika "Selesai": tombol "Lihat Galeri" (primary charcoal).
    - Semua status: tombol "Invoice" (outline).
- 3 Modal Interaktif di halaman ini:
  1. Modal Simulasi Pembayaran: tampilkan ID Invoice, metode bayar, nominal total. Jika QRIS: tampilkan ilustrasi QR SVG tajam. Jika Transfer Bank VA: tampilkan kartu nomor VA simulasi "8801 2292 0014 8821" a.n. "LensaStudio Creative ID" dengan tombol salin. Tombol utama "Konfirmasi Pembayaran Berhasil" langsung mengubah status ke "Paid", simpan ke localStorage, dan munculkan toast sukses.
  2. Modal Invoice Resmi (Print-Ready): header LensaStudio + alamat Makassar, status badge, kolom Ditagihkan Kepada & Detail Sesi (ruang, tanggal, jam WITA), tabel rincian Paket + masing-masing Add-On + Strategi Weekday/Weekend, kotak Total Pembayaran berlatar Sand, footer ucapan terima kasih & credit "EGI ADRIAN • NIM: 10584112292". Sediakan tombol "Cetak / Simpan PDF" yang memanggil window.print(). WAJIB tambahkan CSS @media print agar hanya area invoice saja yang tercetak rapi tanpa header/nav/overlay modal.
  3. Modal Galeri Digital: jika admin sudah memasukkan galleryUrls, tampilkan grid foto tersebut dengan link "Buka Link →" (dan fallback artwork jika gambar gagal load). Jika galleryUrls kosong, tampilkan 6 artwork hasil edit editorial HD (tema warm, noir, daylight, rose, sage, cobalt) berlabel "IMG_XXXX_01.JPG" lengkap dengan tombol "Unduh".

--- HALAMAN 5: DASHBOARD ADMIN (/admin) ---
- Header dashboard dengan 2 tombol utilitas kanan: "Export JSON" (unduh file "LensaStudio_Backup_YYYY-MM-DD.json") dan "Reset Data Demo" (konfirmasi lalu pulihkan seed data awal).
- 4 Kartu KPI Utama (update otomatis setiap status/booking/paket berubah):
  1. Total Pendapatan (sum totalPrice dari pesanan berstatus "Paid", "Editing", atau "Selesai").
  2. Total Booking (jumlah seluruh booking + rincian aktif vs dibatalkan).
  3. Perlu Diproses (jumlah pesanan "Pending" + "Paid" + "Editing").
  4. Klien Terdaftar (jumlah user role "client" + info jumlah paket aktif di katalog).
- 2 Grafik Interaktif Recharts berdampingan:
  1. Bar Chart "Pendapatan per Kategori" (kategori: Portrait, Pre-Wedding, Produk, Grup & Wisuda; hitung pesanan status Paid, Editing, Selesai; warna batang: #1C1917, #B45309, #57534E, #D97706; tooltip format Rupiah; sumbu Y format "Rp 500k").
  2. Donut Chart "Distribusi Status Pesanan" (Pending #F59E0B, Paid #3B82F6, Editing #8B5CF6, Selesai #10B981, Dibatalkan #D6D3D1; legend di bawah; tooltip jumlah sesi).
- 3 Tab Manajemen Data:
  - Tab "Pesanan": kotak pencarian (ID, nama klien, paket, ruangan) + filter status. Tabel responsif (bisa scroll horizontal di mobile) berisi kolom Invoice, Klien, Paket & Ruang, Jadwal WITA, Total, Dropdown Ubah Status langsung (Pending, Paid, Editing, Selesai, Dibatalkan — langsung refresh KPI & grafik), serta tombol aksi "Galeri" & "Invoice".
    - Modal "Kirim Link Galeri": tampilkan info booking dan textarea multi-baris (satu URL foto per baris). Saat disimpan, simpan galleryUrls, otomatis ubah status menjadi "Selesai", dan munculkan toast sukses.
  - Tab "Kelola Paket (CRUD)": tombol "Tambah Paket Baru" dan grid kartu seluruh paket berisi tombol "Edit" & "Hapus" (dengan konfirmasi). Modal Form Paket memiliki input: Nama Paket, Kategori (Portrait / Pre-Wedding / Produk / Grup & Wisuda), Harga (number), Durasi (mis. "60 menit"), Jumlah Foto Edit (mis. "15 foto HD"), Tema Artwork (warm / noir / daylight / sage / rose / cobalt), URL Gambar Opsional (kosongkan untuk memakai SVG artwork), dan Deskripsi. Semua perubahan langsung tampil di halaman /katalog & /booking.
  - Tab "Direktori Klien": tabel semua user ber-role "client" menampilkan Nama, Email, No. WhatsApp, Jumlah Sesi (booking selain "Dibatalkan"), dan Total Belanja (booking status Paid, Editing, Selesai).

================================================================
4. DATA MOCKUP AWAL (SEED OTOMATIS SAAT PERTAMA BUKA)
================================================================

A. Akun Pengguna (6 User):
1. id: "u-admin" | Admin Studio | admin@lensastudio.id | pass: admin123 | 0811-4400-2200 | role: "admin"
2. id: "u-egi" | Egi Adrian | egi@client.id | pass: client123 | 0812-5599-1058 | role: "client"
3. id: "u-nadia" | Nadia Putri | nadia@client.id | pass: client123 | 0852-3311-8890 | role: "client"
4. id: "u-rizky" | Rizky Pratama | rizky@client.id | pass: client123 | 0813-7744-2100 | role: "client"
5. id: "u-clara" | Clara Wijaya | clara@client.id | pass: client123 | 0878-9021-3344 | role: "client"
6. id: "u-farhan" | Farhan Hakim | farhan@client.id | pass: client123 | 0821-6004-7712 | role: "client"

B. Ruang Studio (3 Ruang):
1. id: "room-a" | Studio A — Cyclorama | 8 × 6 meter | Profoto Softbox + RGB | theme: "daylight" | "Sweep putih tanpa sudut untuk lookbook, produk, dan portrait bersih."
2. id: "room-b" | Studio B — Daylight Loft | 7 × 5 meter | Jendela Utara + Sheer Curtain | theme: "warm" | "Cahaya natural lembut dengan interior arch krem untuk pre-wedding & lifestyle."
3. id: "room-c" | Studio C — Noir Chiaroscuro | 6 × 5 meter | Fresnel + Snoot Dramatis | theme: "noir" | "Latar gelap tekstur arang untuk portrait editorial, musik, dan branding premium."

C. Paket Pemotretan (6 Paket):
1. id: "pkg-1" | Editorial Portrait Solo | Portrait | 380000 | 60 menit | 15 foto HD | theme: "noir" | "Sesi personal branding, profil LinkedIn, atau potret artistik dengan pencahayaan studio dramatis."
2. id: "pkg-2" | Intimate Pre-Wedding Loft | Pre-Wedding | 1250000 | 150 menit | 35 foto HD | theme: "rose" | "Nuansa romantis hangat di ruang Daylight Loft, bebas ganti 3 kostum + cetak 2 bingkai."
3. id: "pkg-3" | Catalog Product Lookbook | Produk | 650000 | 120 menit | 25 foto katalog | theme: "cobalt" | "Pemotretan flatlay dan hero shot untuk UMKM, skincare, kuliner, atau busana e-commerce."
4. id: "pkg-4" | Graduation & Bestie Set | Grup & Wisuda | 550000 | 90 menit | 20 foto HD | theme: "warm" | "Maksimal 6 orang lengkap dengan properti toga, buket editorial, dan backdrop krem elegan."
5. id: "pkg-5" | Botanical Couple Session | Pre-Wedding | 890000 | 120 menit | 25 foto HD | theme: "sage" | "Sesi pasangan estetik bertema dedaunan hijau minimalis dengan tone film hangat."
6. id: "pkg-6" | Clean Headshot Executive | Portrait | 320000 | 45 menit | 10 foto retouch | theme: "daylight" | "Potret bersih latar putih Cyclorama untuk keperluan korporat, CV, dan media publikasi."

D. Add-On Opsional (4 Item):
1. id: "mua" | Makeup & Hairdo Artist | "Touch-up editorial selama sesi" | 250000
2. id: "print" | Cetak Kanvas 40×60 cm | "Kualitas museum + bingkai kayu" | 185000
3. id: "express" | Express Editing 24 Jam | "Prioritas pengiriman hasil galeri" | 150000
4. id: "raw" | Semua File RAW Unedited | "Via cloud link resolusi penuh" | 120000

E. Slot Jam (8 Slot):
["09:00", "10:30", "12:00", "13:30", "15:00", "16:30", "18:00", "19:30"]

F. Transaksi Mockup (8 Booking dengan tanggal relatif terhadap hari ini):
Hitung otomatis strategyLabel, strategyAmount, dan totalPrice setiap booking berdasarkan hari (Weekday -10% / Weekend +15%) dari tanggal relatifnya agar matematika selalu 100% konsisten:
1. LS-2026-1001 | u-egi (Egi Adrian) | pkg-1 | room-c | hari ini - 5 hari | 15:00 | add-on: ["express"] | QRIS Instant | status: "Selesai" | catatan: "Tone warm noir, untuk portofolio tugas akhir."
2. LS-2026-1002 | u-egi (Egi Adrian) | pkg-4 | room-b | hari ini + 1 hari | 10:30 | add-on: ["print"] | QRIS Instant | status: "Editing" | catatan: "Bersama 4 teman sekelas, bawa selempang kampus."
3. LS-2026-1003 | u-nadia (Nadia Putri) | pkg-2 | room-b | hari ini - 2 hari | 13:30 | add-on: ["mua", "raw"] | Transfer Bank VA | status: "Selesai" | catatan: "Konsep minimalis putih & krem."
4. LS-2026-1004 | u-rizky (Rizky Pratama) | pkg-3 | room-a | hari ini + 1 hari | 13:30 | add-on: ["raw"] | QRIS Instant | status: "Paid" | catatan: "12 SKU parfum lokal + flatlay bahan botanical."
5. LS-2026-1005 | u-clara (Clara Wijaya) | pkg-5 | room-b | hari ini + 2 hari | 16:30 | add-on: ["mua"] | Transfer Bank VA | status: "Paid" | catatan: "Tambahkan properti bunga segar putih."
6. LS-2026-1006 | u-farhan (Farhan Hakim) | pkg-6 | room-a | hari ini + 3 hari | 09:00 | add-on: [] | QRIS Instant | status: "Pending" | catatan: "Set jas navy & kemeja putih."
7. LS-2026-1007 | u-nadia (Nadia Putri) | pkg-3 | room-a | hari ini | 15:00 | add-on: ["express"] | QRIS Instant | status: "Editing" | catatan: "Sesi ulang untuk koleksi pashmina terbaru."
8. LS-2026-1008 | u-egi (Egi Adrian) | pkg-6 | room-a | hari ini + 2 hari | 10:30 | add-on: [] | Transfer Bank VA | status: "Pending" | catatan: "Foto formal magang."

================================================================
5. HASIL AKHIR YANG DIHARAPKAN
================================================================
Pastikan seluruh halaman rapi di desktop (1280px–1440px), tablet, dan mobile (390px), struktur kode modular (komponen, types, data mockup, helper formatting & pricing, dan halaman terpisah rapi agar mudah dibuka di VS Code/GitHub), tidak ada error TypeScript maupun console warning penting, dan seluruh alur Admin & Client bisa langsung didemokan dari awal hingga akhir dalam satu kali klik.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://lensa-studio-booking.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/06ca9152-00d0-4404-ab11-58b8a1192600).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

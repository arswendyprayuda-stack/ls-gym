# FitCore Gym — Sistem Membership & Check-in

Aplikasi manajemen membership gym berbasis web (HTML, CSS, JavaScript murni) yang ringan, responsif, dan langsung berjalan di browser dengan penyimpanan otomatis `localStorage`.

## Fitur Utama
- **Ringkasan Operasional** — KPI member aktif, pendapatan bulan ini, member segera habis, check-in harian, grafik tren 6 bulan, dan distribusi paket.
- **Data Member** — Pencarian, filter status/paket, tambah/edit/hapus member, Freeze/Unfreeze, dan perpanjangan membership.
- **Kartu Member Digital (QR Code)** — Tampil otomatis pada detail member dan siap cetak.
- **Check-in Harian** — Validasi masuk instan (Diizinkan / Peringatan / Ditolak) berdasarkan ID atau nama member.
- **Paket Membership** — Kelola paket, harga, durasi hari, benefit, dan status aktif/nonaktif.
- **Pembayaran & Invoice** — Riwayat transaksi, filter metode pembayaran, dan struk invoice siap cetak.
- **Pengaturan & Backup** — Profil gym, prefix ID member, ekspor CSV, backup/restore JSON, dan reset data demo.

## Cara Menjalankan Secara Lokal
Buka `index.html` langsung di browser, atau jalankan server lokal:
```bash
python3 -m http.server 8090
```
Lalu buka `http://localhost:8090`.

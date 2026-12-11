# DCA Planner — Dashboard trading

Dashboard satu halaman (HTML statis, tanpa build) untuk:

- **Rencana semi-DCA BTCUSDT futures** — harga rata-rata, likuidasi (tier Binance), funding fee, TP/SL, skor keamanan rencana.
- **Kalkulator ukuran posisi** — rugi dulu, baru ukuran; leverage maksimal agar SL kena sebelum likuidasi.
- **Jurnal trading** — crypto, forex, indeks (NAS100, SP500, JP225), emas (XAUUSD); slider SL/TP, statistik per pair & setup, salin CSV.

Di Vercel, jurnal tersimpan di `localStorage` browser yang dipakai.

Alat hitung, bukan saran investasi.

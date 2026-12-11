# DCA Planner — Dashboard trading

Dashboard satu halaman (HTML statis, tanpa build) untuk:

- **Rencana semi-DCA BTCUSDT futures** — harga rata-rata, likuidasi (tier Binance), funding fee, TP/SL, skor keamanan rencana.
- **Kalkulator ukuran posisi** — rugi dulu, baru ukuran; leverage maksimal agar SL kena sebelum likuidasi.
- **Jurnal trading** — crypto, forex, indeks (NAS100, SP500, JP225), emas (XAUUSD); slider SL/TP, statistik per pair & setup, salin CSV.

Di Vercel, jurnal tersimpan di `localStorage` browser yang dipakai.

Alat hitung, bukan saran investasi.

## Database jurnal (MongoDB Atlas)

Jurnal disimpan lewat fungsi Vercel `api/journal.js` ke MongoDB. Atur dua environment variable di Vercel (Settings → Environment Variables), lalu redeploy:

| Nama | Isi |
|---|---|
| `MONGODB_URI` | Connection string Atlas, mis. `mongodb+srv://USER:PASSWORD@clusterhoppimpa.xb39btr.mongodb.net/?retryWrites=true&w=majority` |
| `JOURNAL_KEY` | Kunci jurnal buatan sendiri (min. 8 karakter). Masukkan kunci yang sama di halaman Jurnal. |
| `MONGODB_DB` | Opsional, nama database (bawaan `dca_panel`). |

Tanpa variabel itu, jurnal otomatis tersimpan di browser saja.

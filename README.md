# Log Horizon — Health Check & Supabase Keep-Alive

Repository GitHub Actions ringan untuk memantau ketersediaan **Supabase** dan website **Log Horizon**, sekaligus menjaga proyek Supabase Free Tier tetap aktif secara wajar (1× request baca per hari).

## Cara Pemasangan

1. **Buat repository baru di GitHub** (disarankan **Private** atau **Public** kosong tanpa README).
2. **Upload seluruh file** dari folder ini ke repository tersebut (pastikan folder `.github/workflows/health-check.yml` ikut terunggah).
3. **Tambahkan GitHub Secrets** di menu **Settings → Secrets and variables → Actions → New repository secret**:
   - `SUPABASE_URL`: URL proyek Supabase kamu (contoh: `https://npszcosctvbgkcclxxac.supabase.co`)
   - `SUPABASE_PUBLISHABLE_KEY`: *Publishable / anon key* Supabase (JANGAN gunakan `service_role` key!)
   - `SITE_URL` *(opsional)*: URL game kamu (contoh: `https://loghorizon.gt.tc/`)
   - `TELEGRAM_BOT_TOKEN` *(opsional)*: Token bot Telegram untuk alert jika server down
   - `TELEGRAM_ADMIN_CHAT_ID` *(opsional)*: Chat ID Telegram kamu
4. **Uji coba manual**: Buka tab **Actions → Log Horizon Health Check & Keep-Alive → Run workflow**. Jika hijau, berarti monitoring & keep-alive sudah berjalan.

## Catatan Keamanan & Kebijakan (Supabase & GitHub)

- **Frekuensi wajar**: Workflow hanya berjalan **1× sehari** (sekitar 30 detik/bulan dari kuota gratis GitHub Actions) dan hanya melakukan **1× `SELECT` ringan** ke tabel publik `lh_live_config` (batas pause Supabase Free Tier adalah 7 hari tanpa aktivitas).
- **Tanpa secret di kode**: Semua URL/key disimpan di GitHub Secrets, tidak pernah di-hardcode di repository.
- **Tanpa spam alert**: Notifikasi Telegram hanya dikirim **jika terjadi error/down**.
- **Aturan 60 hari GitHub**: Untuk repository yang tidak memiliki commit selama 60 hari berturut-turut, GitHub otomatis menonaktifkan jadwal `cron` (kamu akan mendapat email pengingat dan cukup klik **Enable workflow** lagi di tab Actions).

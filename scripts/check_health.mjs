// Zero-dependency Node 20 health check & gentle Supabase keep-alive.
// Membaca kredensial hanya dari environment / GitHub Secrets.

const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const SUPABASE_KEY = process.env.SUPABASE_KEY || '';
const SITE_URL = (process.env.SITE_URL || '').trim();
const TG_TOKEN = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
const TG_CHAT = (process.env.TELEGRAM_ADMIN_CHAT_ID || '').trim();

const UA = 'LogHorizon-HealthCheck/1.0 (+github-actions)';

async function fetchWithTimeout(url, options = {}, ms = 15000) {
  return fetch(url, {
    ...options,
    headers: { 'User-Agent': UA, ...(options.headers || {}) },
    signal: AbortSignal.timeout(ms),
  });
}

async function notifyTelegram(text) {
  if (!TG_TOKEN || !TG_CHAT) return;
  try {
    await fetchWithTimeout(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: TG_CHAT, text }),
    });
  } catch (err) {
    console.warn('Gagal mengirim notifikasi Telegram:', err.message);
  }
}

async function checkSupabase() {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new Error('Secret SUPABASE_URL atau SUPABASE_PUBLISHABLE_KEY belum diisi.');
  }
  const url = `${SUPABASE_URL}/rest/v1/lh_live_config?select=key&limit=1`;
  const res = await fetchWithTimeout(url, {
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      Accept: 'application/json',
    },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Supabase HTTP ${res.status}: ${body.slice(0, 120)}`);
  }
  const rows = await res.json();
  console.log(`OK Supabase: HTTP ${res.status} (${Array.isArray(rows) ? rows.length : 0} baris dibaca)`);
}

async function checkSite() {
  if (!SITE_URL) return;
  const res = await fetchWithTimeout(SITE_URL, { method: 'HEAD' }).catch(() =>
    fetchWithTimeout(SITE_URL, { method: 'GET' })
  );
  if (!res.ok) {
    throw new Error(`Website ${SITE_URL} mengembalikan HTTP ${res.status}`);
  }
  console.log(`OK Website: ${SITE_URL} (HTTP ${res.status})`);
}

async function main() {
  const errors = [];
  try {
    await checkSupabase();
  } catch (err) {
    errors.push(`Supabase error: ${err.message}`);
  }

  try {
    await checkSite();
  } catch (err) {
    errors.push(`Site error: ${err.message}`);
  }

  if (errors.length) {
    const msg = `[Log Horizon Health Check GAGAL]\n- ${errors.join('\n- ')}`;
    console.error(msg);
    await notifyTelegram(msg);
    process.exitCode = 1;
  } else {
    console.log('Semua layanan normal.');
  }
}

main();

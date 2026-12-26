// Cloudflare Worker that keeps the Telegram bot token off your website.
// In the Worker's settings add: TELEGRAM_TOKEN (as a secret), TELEGRAM_CHAT_ID,
// and ALLOWED_ORIGIN (for example https://yourname.github.io, with no path).
export default {
  async fetch(request, env) {
    const cors = { 'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN };
    if (request.method !== 'POST' || request.headers.get('Origin') !== env.ALLOWED_ORIGIN) {
      return new Response('Forbidden', { status: 403, headers: cors });
    }
    const text = (await request.formData().catch(() => new FormData())).get('text');
    if (!text) return new Response('Bad request', { status: 400, headers: cors });
    const res = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_TOKEN}/sendMessage`, {
      method: 'POST',
      body: new URLSearchParams({ chat_id: env.TELEGRAM_CHAT_ID, text: String(text).slice(0, 4096) })
    });
    return new Response(res.body, { status: res.status, headers: { ...cors, 'Content-Type': 'application/json' } });
  }
};

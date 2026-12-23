/**
 * Persistent D1 rate limit. Key is a hash of prefix + salt + client IP.
 * A hash of an address can be guessed back when the salt is known, so rows are
 * also deleted once they are an hour old: nothing needs them after two seconds.
 */
const KEEP_MS = 60 * 60 * 1000;

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
}

/** One home connection owns a whole IPv6 /64, so count the /64, not the address. */
export function rateKey(ip) {
  if (!ip.includes(':') || ip.includes('.')) return ip;
  const [head, tail] = ip.toLowerCase().split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const full = tail === undefined ? left : [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right];
  return full.slice(0, 4).map(part => part.replace(/^0+(?=.)/, '')).join(':');
}

function clientIp(request) {
  return rateKey(
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'
  );
}

/**
 * @returns {{ ok: true } | { ok: false, retryAfterMs?: number, unavailable?: boolean }}
 */
export async function rateLimit(env, request, { prefix, windowMs }) {
  const now = Date.now();
  const keyHash = await sha256(`${prefix}:${env.RATE_LIMIT_SALT || 'ngs-score-v1'}:${clientIp(request)}`);
  try {
    const limit = await env.DB.prepare(
      `INSERT INTO api_rate_limits (key_hash, last_seen_at) VALUES (?1, ?2)
       ON CONFLICT(key_hash) DO UPDATE SET last_seen_at = excluded.last_seen_at
       WHERE api_rate_limits.last_seen_at <= ?3`
    ).bind(keyHash, now, now - windowMs).run();
    if (!limit.meta?.changes) return { ok: false, retryAfterMs: windowMs };
    try {
      await env.DB.prepare('DELETE FROM api_rate_limits WHERE last_seen_at < ?1').bind(now - KEEP_MS).run();
    } catch { /* housekeeping must not refuse a player; the next call retries */ }
    return { ok: true };
  } catch {
    return { ok: false, unavailable: true };
  }
}

// Edge shield for Kuas-Meda. Sits in front of the static origin (GitHub Pages or Cloudflare Pages).
// Adds security headers, blocks scrapers and abusive clients, and only allows safe methods.
const HEADERS = {
  "Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'; frame-ancestors 'none'; upgrade-insecure-requests",
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-origin",
};
// Declared scrapers and AI crawlers. User-Agents can be faked, so Bot Fight Mode and rate-limit rules still matter.
const BLOCKED_UA = /(gptbot|chatgpt-user|oai-searchbot|ccbot|claudebot|anthropic-ai|bytespider|perplexitybot|amazonbot|semrushbot|ahrefsbot|mj12bot|dotbot|petalbot|scrapy|python-requests|aiohttp|httpx|go-http-client|libwww|okhttp|headlesschrome|phantomjs|curl\/|wget\/)/i;
const LIMIT = 120, WINDOW_MS = 60_000;     // requests per IP per minute, per edge instance
const DATA_LIMIT = 20;                      // the /data/ files are the valuable part: stricter
const hits = new Map();

function over(key, limit) {
  const now = Date.now(), r = hits.get(key) || { n: 0, t: now };
  if (now - r.t > WINDOW_MS) { r.n = 0; r.t = now; }
  r.n++; hits.set(key, r);
  if (hits.size > 10_000) for (const [k, v] of hits) if (now - v.t > WINDOW_MS) hits.delete(k);
  return r.n > limit;
}
function deny(status, msg, extra = {}) {
  return new Response(msg, { status, headers: { ...HEADERS, "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", ...extra } });
}

export default {
  async fetch(request, env) {
    if (!["GET", "HEAD"].includes(request.method)) return deny(405, "Method not allowed", { Allow: "GET, HEAD" });
    const url = new URL(request.url);
    const ua = request.headers.get("User-Agent") || "";
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const isData = url.pathname.startsWith("/data/");
    // robots.txt and security.txt must stay reachable for everyone.
    if (url.pathname !== "/robots.txt" && !url.pathname.startsWith("/.well-known/")) {
      if (!ua || BLOCKED_UA.test(ua)) return deny(403, "Forbidden");
      // Data files are only fetched by the site's own pages, never directly from another site.
      if (isData) {
        const site = request.headers.get("Sec-Fetch-Site");
        const ref = request.headers.get("Referer") || "";
        if ((site && !["same-origin", "same-site"].includes(site)) || (ref && new URL(ref).origin !== url.origin)) return deny(403, "Forbidden");
      }
      if (over(`${ip}|${isData ? "d" : "p"}`, isData ? DATA_LIMIT : LIMIT)) return deny(429, "Too many requests", { "Retry-After": "60" });
    }
    const originUrl = new URL(url.pathname + url.search, env.ORIGIN); // e.g. https://YOUR-ORG.github.io/kuas-meda
    const res = await fetch(originUrl.toString(), { method: request.method, headers: { "User-Agent": "kuas-meda-edge" }, redirect: "manual" });
    const out = new Response(res.body, res);
    for (const [k, v] of Object.entries(HEADERS)) out.headers.set(k, v);
    out.headers.delete("X-Powered-By"); out.headers.delete("Server");
    if (isData) out.headers.set("X-Robots-Tag", "noindex, noai");
    return out;
  },
};

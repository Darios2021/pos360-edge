/**
 * src/og/branding.js
 * Branding público de la tienda (nombre, favicon_url) leído de la API, con
 * caché de 5 minutos. Lo usan /favicon.ico y el HTML para bots (2026-12-08):
 * antes el favicon salía de FAVICON_STORAGE_URL (archivo inexistente) y de
 * FAVICON_DEFAULT (no definido), y no llegaba a ningún lado.
 */

const { API_ORIGIN, API_BASE } = require("../config");

const TTL_MS = 5 * 60 * 1000;
let cache = { at: 0, data: null };

async function getBranding() {
  if (cache.data && Date.now() - cache.at < TTL_MS) return cache.data;
  const url = `${String(API_ORIGIN).replace(/\/+$/, "")}${API_BASE}/public/shop/branding`;
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 3000);
  try {
    const r = await fetch(url, { headers: { Accept: "application/json" }, signal: ctl.signal });
    if (!r.ok) return cache.data;
    const j = await r.json();
    const it = j?.item || {};
    cache = {
      at: Date.now(),
      data: { name: String(it.name || ""), favicon_url: String(it.favicon_url || "").trim() },
    };
    return cache.data;
  } catch {
    return cache.data;
  } finally {
    clearTimeout(t);
  }
}

module.exports = { getBranding };

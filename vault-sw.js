/* vault-sw.js
 * 为 <站点>/book/ 下的加密文件提供「解密后」的响应。
 * 磁盘上只有 *.enc 密文；口令正确时密钥写入 IndexedDB，本 SW 取回后逐请求解密。
 */
const TTL = 12 * 60 * 60 * 1000;   // 密钥在设备上保留 12 小时，避免会话中途失效

const MIME = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  mjs: 'text/javascript; charset=utf-8',
  json: 'application/json; charset=utf-8',
  css: 'text/css; charset=utf-8',
  md: 'text/markdown; charset=utf-8',
  txt: 'text/plain; charset=utf-8',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  svg: 'image/svg+xml',
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  mp4: 'video/mp4',
  webm: 'video/webm',
  woff2: 'font/woff2'
};

let cachedKey = null;
const plainCache = new Map();      // relPath -> Uint8Array（已解密，内存缓存）

/* ---------- IndexedDB ---------- */
function openDB() {
  return new Promise((res, rej) => {
    const r = indexedDB.open('book-vault', 1);
    r.onupgradeneeded = () => { try { r.result.createObjectStore('k'); } catch (_) {} };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

async function idbGet(id) {
  const db = await openDB();
  return new Promise((res, rej) => {
    const tx = db.transaction('k', 'readonly');
    const q = tx.objectStore('k').get(id);
    q.onsuccess = () => res(q.result);
    q.onerror = () => rej(q.error);
  });
}

/* ---------- 密钥 ---------- */
async function getKey() {
  if (cachedKey) return cachedKey;
  try {
    const rec = await idbGet('key');
    if (!rec || !rec.raw) return null;
    if (!rec.ts || Date.now() - rec.ts > TTL) return null;
    cachedKey = await crypto.subtle.importKey('raw', rec.raw, 'AES-GCM', false, ['decrypt']);
    return cachedKey;
  } catch (_) { return null; }
}

/* ---------- 解密单个文件 ---------- */
async function plain(rel, key) {
  if (plainCache.has(rel)) return plainCache.get(rel);
  const url = new URL(rel + '.enc', self.registration.scope).href;
  const r = await fetch(url, { cache: 'no-store' });
  if (!r.ok) return null;
  const ab = await r.arrayBuffer();
  if (ab.byteLength < 29) return null;
  const iv = new Uint8Array(ab, 0, 12);
  const data = new Uint8Array(ab, 12);
  let out;
  try {
    out = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data);
  } catch (_) {
    cachedKey = null;               // 密钥不对（口令换过），下次重新取
    return null;
  }
  const buf = new Uint8Array(out);
  plainCache.set(rel, buf);
  return buf;
}

function ext(p) {
  const m = /\.([a-z0-9]+)$/i.exec(p);
  return m ? m[1].toLowerCase() : '';
}

function gatePage() {
  const body = `<!doctype html><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>需要口令</title>
<style>html,body{height:100%}body{display:flex;align-items:center;justify-content:center;
margin:0;background:radial-gradient(circle at 50% 12%,#f1e5c9,#e0d0b0 70%);font-family:Georgia,serif;color:#6b4a2a}
div{text-align:center;line-height:2}a{color:#8a5f34}</style>
<div>这本书要一句口令才翻得开。<br><a href="./real.html">回到口令页</a></div>`;
  return new Response(body, { status: 401, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

/* ---------- 构造响应 ---------- */
async function respond(rel, request) {
  const key = await getKey();
  if (!key) return gatePage();

  const buf = await plain(rel, key);
  if (!buf) {
    if (rel.endsWith('index.html')) return gatePage();
    return new Response('not found', { status: 404, headers: { 'Content-Type': 'text/plain' } });
  }

  const headers = {
    'Content-Type': MIME[ext(rel)] || 'application/octet-stream',
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'no-store'
  };

  const range = request.headers.get('range');
  if (range) {
    const m = /bytes=(\d*)-(\d*)/.exec(range);
    let start = m && m[1] ? parseInt(m[1], 10) : 0;
    let end = m && m[2] ? parseInt(m[2], 10) : buf.byteLength - 1;
    if (!isFinite(start) || start < 0) start = 0;
    if (!isFinite(end) || end >= buf.byteLength) end = buf.byteLength - 1;
    if (start > end || start >= buf.byteLength) {
      return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${buf.byteLength}` } });
    }
    const slice = buf.subarray(start, end + 1);
    headers['Content-Range'] = `bytes ${start}-${end}/${buf.byteLength}`;
    headers['Content-Length'] = String(slice.byteLength);
    return new Response(slice, { status: 206, headers });
  }

  headers['Content-Length'] = String(buf.byteLength);
  return new Response(buf, { status: 200, headers });
}

/* ---------- 生命周期 ---------- */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('message', (e) => {
  const d = e.data || {};
  const port = e.ports && e.ports[0];
  if (d.type === 'key' && d.raw) {
    crypto.subtle.importKey('raw', d.raw, 'AES-GCM', false, ['decrypt'])
      .then((k) => { cachedKey = k; plainCache.clear(); if (port) port.postMessage({ ok: true }); });
  }
  if (d.type === 'ping' && port) port.postMessage({ ok: true, hasKey: !!cachedKey });
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;             // CDN 等外链放行
  const base = new URL(self.registration.scope).pathname;      // 例如 /birthday-popup-book/
  const prefix = base + 'book/';
  if (!url.pathname.startsWith(prefix)) return;                // 站内其它页面放行
  if (url.pathname.endsWith('.enc')) return;                   // 密文本身直通

  let rel = decodeURIComponent(url.pathname.slice(base.length));
  if (rel.endsWith('/')) rel += 'index.html';
  e.respondWith(respond(rel, req));
});

// The trial runs without a server: this file answers in its place, and keeps what you do until you close the page.
(() => {
  const up = (() => { try { return window.parent !== window && window.parent.__trial ? window.parent : null; } catch { return null; } })();
  const T = up ? up.__trial : window.__bootTrial();
  // nothing stays in this browser: what the app remembers lives in the page, for all its parts, and goes with it
  for (const k of ['localStorage', 'sessionStorage']) { const m = T.stores[k]; Object.defineProperty(window, k, { configurable: true, value: { getItem: (a) => m.get(String(a)) ?? null, setItem: (a, b) => void m.set(String(a), String(b)), removeItem: (a) => void m.delete(String(a)), clear: () => m.clear(), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } } }); }
  if (!up) { // opened without the frame around it: the choice of who you are stands in the page itself
    const q = new URLSearchParams(location.search).get('who'); if (T.people.roles.some((r) => r.id === q)) T.who = q;
    addEventListener('DOMContentLoaded', () => { const d = document.createElement('nav'); d.setAttribute('aria-label', 'See it as'); d.dataset.trial = '1'; d.style.cssText = `position:fixed;left:50%;bottom:${innerWidth < 761 ? 84 : 10}px;transform:translateX(-50%);z-index:9998;display:flex;gap:3px;padding:4px;border-radius:14px;background:#2E1410;color:#FFF7EE;font:600 13.5px/1 "Readex Pro",sans-serif`; d.title = 'This is a trial. The people are samples, and nothing is kept after you close it.'; for (const r of T.people.roles) { const b = document.createElement('a'); b.textContent = r.name; b.href = './' + r.to.replace(/(\.html)(#|$)/, `$1?who=${r.id}$2`); b.style.cssText = `padding:10px 11px;border-radius:10px;text-decoration:none;color:${r.id === T.who ? '#2E1410' : '#FFF7EE'};background:${r.id === T.who ? '#FFF7EE' : 'none'}`; d.append(b); } document.body.append(d); });
  }
  window.__base = '.'; try { localStorage.setItem('myspace.account', T.who); } catch { /* fine without */ }
  const say = (t) => { document.querySelector('.trial-say')?.remove(); const d = document.createElement('div'); d.className = 'trial-say'; d.textContent = t; d.style.cssText = 'position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:9999;max-width:88vw;padding:13px 20px;border-radius:18px;background:#2E1A14;color:#FFF7EE;font:500 16px/1.4 "Readex Pro",sans-serif'; document.body.append(d); setTimeout(() => d.remove(), 2800); };
  try { Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: { register: () => Promise.resolve({ addEventListener() {}, update() {} }), getRegistrations: () => Promise.resolve([]), addEventListener() {}, controller: null, ready: new Promise(() => {}) } }); } catch { /* none here */ }
  // ── going from page to page ──
  const go = (href) => {
    const u = new URL(href, 'https://trial.local/'); if (u.origin !== 'https://trial.local') { window.open(href, '_blank', 'noopener'); return; } const p = u.pathname; let to = null;
    if (p === '/' || p === '/home' || p === '/index.html') to = 'home.html' + (u.hash || '#/'); else if (p.startsWith('/g/')) to = 'group.html' + (u.hash || '#/'); else if (p === '/owner' || p === '/platform') to = 'owner.html' + u.hash; else if (p === '/world' || p === '/walk' || p === '/walk.html') to = 'walk.html' + (/(^|[?&])(go|room|design|back)=/.test(u.search) ? u.search : '');
    if (!to) { say('This part is not in the trial.'); return; }
    if (up) up.__trial.show(to); else location.assign('./' + to.replace(/\?|(?=#)|$/, (x) => `?who=${T.who}${x === '?' ? '&' : ''}`));
  };
  const here = () => (/group\.html/.test(location.pathname) ? '/g/hoz-mentorship' : /walk\.html/.test(location.pathname) ? '/world' : /owner\.html/.test(location.pathname) ? '/platform' : '/');
  window.__loc = { get pathname() { return here(); }, get search() { return location.search; }, get hash() { return location.hash; }, set hash(v) { location.hash = v; }, get origin() { return location.origin; }, get host() { return location.host; }, get href() { return location.href; }, set href(v) { go(v); }, assign: go, replace: go, reload: () => location.reload(), toString: () => location.href };
  addEventListener('click', (e) => { const a = e.target.closest?.('a[href]'); if (!a || e.defaultPrevented || a.closest('[data-trial]')) return; const h = a.getAttribute('href'); if (!h || h.startsWith('#') || /^(https?|mailto|blob|data):/.test(h) || a.hasAttribute('download')) return; if (/^\/api\//.test(h)) { e.preventDefault(); say('Downloads are not in the trial.'); return; } e.preventDefault(); if (h.startsWith('/#') && here() === '/') location.hash = h.slice(1); else go(h); });
  // the first picture of the site is there: the words of waiting go
  addEventListener('DOMContentLoaded', () => { const look = setInterval(() => { if (document.querySelector('main *, #app *, #world canvas, .l-page, h1')) { clearInterval(look); up?.__trial.up?.(); } }, 120); });
  if (up) addEventListener('hashchange', () => up.__trial.at(location.pathname.split('/').pop() + location.search + location.hash));
  // ── answering ──
  const real = window.fetch.bind(window);
  window.fetch = async (a, o = {}) => {
    const given = typeof a === 'string' ? a : a.url ?? String(a), url = new URL(given, location.href), i = url.pathname.indexOf('/api/');
    if (/\/walk\/.*\.glb$/.test(url.pathname)) return T.model('./walk/' + url.pathname.split('/walk/').pop().replace(/\.glb$/, '.gltf.json'), real);
    if (/\/walk\/.*\.bin$/.test(url.pathname)) return T.shape('./walk/' + url.pathname.split('/walk/').pop().replace(/(place_(?:garden|timber|white))_\w+(\.T\.bin)$/, '$1_study$2') + '.json', real); // these five are the same file
    if (i < 0 || url.origin !== location.origin && !given.startsWith('/')) return real(typeof a === 'string' ? (a.startsWith('/') ? '.' + a : a) : a, o);
    const m = (o.method ?? 'GET').toUpperCase(), h = Object.fromEntries(new Headers(o.headers ?? {})); let bytes = null;
    if (o.body != null) bytes = typeof o.body === 'string' ? new TextEncoder().encode(o.body) : new Uint8Array(await new Response(o.body).arrayBuffer());
    try { const r = await T.ask(m, url.pathname.slice(i) + url.search, h, bytes); return new Response([204, 304].includes(r.status) ? null : r.body, { status: r.status, headers: r.headers }); }
    catch (e) { console.warn('trial', m, url.pathname, e); return new Response(JSON.stringify({ error: 'This part is not in the trial.' }), { status: 400, headers: { 'content-type': 'application/json' } }); }
  };
  // pictures and recordings that the server would send
  const media = (v) => { const x = String(v).match(/\/api\/.*\/([^/?]+\.(?:webp|jpe?g|png|webm|m4a|mp4|ogg))(?:\?|$)/); return x ? T.media(decodeURIComponent(x[1])) : /^\/(pictures|walk|assets|icons|fonts)\//.test(String(v)) ? '.' + v : v; };
  for (const [C, k] of [[HTMLImageElement, 'src'], [HTMLMediaElement, 'src'], [HTMLSourceElement, 'src']]) { const d = Object.getOwnPropertyDescriptor(C.prototype, k); Object.defineProperty(C.prototype, k, { ...d, set(v) { d.set.call(this, media(v)); } }); }
  const set = Element.prototype.setAttribute; Element.prototype.setAttribute = function (n, v) { return set.call(this, n, n === 'src' ? media(v) : n === 'style' && /url\(["']?\//.test(v) ? String(v).replace(/url\((["']?)(\/[^)"']+)/g, (_, c, u) => `url(${c}${media(u)}`) : v); };
})();

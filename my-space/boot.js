// Starts the app's own server inside this page, once, and answers every page of the trial from it. Nothing leaves the page, and nothing is kept.
window.__bootTrial = () => {
  const load = (s) => new Promise((ok, no) => { const e = document.createElement('script'); e.src = s; e.onload = ok; e.onerror = () => no(new Error(s)); document.head.append(e); });
  const bytes = (t) => { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(t); const b = atob(t), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  const T = { who: 'acc_n0wahoon', stores: { localStorage: new Map(), sessionStorage: new Map() }, ready: null, blobs: new Map(), people: window.__trialPeople };
  T.ready = (async () => {
    await Promise.all([load('./server.js'), load('./sql.js'), load('./trial-db.js')]);
    const files = await (await fetch('./files.json')).json(), db = bytes(window.__trialDb);
    TrialServer.start(db, files, await initSqlJs(), T.people.madeOn);
  })();
  /** A shape of the world, kept as JSON beside the page. */
  T.shape = async (url, get) => { const r = await get(url); if (!r.ok) return r; const u = bytes((await r.json()).base64); return new Response(u, { status: 200, headers: { 'content-type': 'application/octet-stream', 'content-length': String(u.length) } }); };
  /** A person or an animal of the 3D world: kept beside the page as glTF in words, and given to the app in the form it asks for. */
  T.model = async (url, get) => {
    const g = await (await get(url)).json(), bin = bytes(g.buffers[0].uri.split(',')[1]); delete g.buffers[0].uri;
    let words = new TextEncoder().encode(JSON.stringify(g)); const pad = (4 - words.length % 4) % 4, n = words.length + pad, more = (4 - bin.length % 4) % 4, all = new Uint8Array(12 + 8 + n + 8 + bin.length + more), v = new DataView(all.buffer);
    v.setUint32(0, 0x46546C67, true); v.setUint32(4, 2, true); v.setUint32(8, all.length, true); v.setUint32(12, n, true); v.setUint32(16, 0x4E4F534A, true); all.fill(32, 20 + words.length, 20 + n); all.set(words, 20); v.setUint32(20 + n, bin.length + more, true); v.setUint32(24 + n, 0x004E4942, true); all.set(bin, 28 + n);
    return new Response(all, { status: 200, headers: { 'content-type': 'model/gltf-binary', 'content-length': String(all.length) } });
  };
  const film = new URL('./walk/lesson.mp4', location.href).href;
  T.ask = async (method, path, headers, bytes) => {
    await T.ready; const h = { ...headers }; h['x-account'] ??= T.who;
    if (/\/here$/.test(path) && method === 'POST') for (const p of T.people.here) if (p.id !== h['x-account']) await TrialServer.ask('POST', path, { 'x-account': p.id, 'content-type': 'application/json' }, new TextEncoder().encode(JSON.stringify({ on: true, ...p.at })));
    const r = await TrialServer.ask(method, path, h, bytes), type = String(r.headers['content-type'] ?? '');
    if (typeof r.body === 'string' && /json/.test(type)) r.body = r.body.replace(/"\/(pictures|assets|walk|icons)\//g, '"./$1/').replaceAll('https://trial.local/lesson.mp4', film);
    return r;
  };
  /** A picture or a recording: one that was added here, or one of the made-up ones beside the page. */
  T.media = (name) => { const b = window.TrialServer?.fileNamed(name); if (!b) return `./media/${name}`; if (!T.blobs.has(name)) T.blobs.set(name, URL.createObjectURL(new Blob([b]))); return T.blobs.get(name); };
  return T;
};

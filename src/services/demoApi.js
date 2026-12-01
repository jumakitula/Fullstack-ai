// Demo mode: simulates the Flask API inside the browser so the app runs on a
// static host such as Vercel. Same routes and JSON shapes as backend/app.py.
const KEY = 'iwd-demo-predictions';
const POS = new Set(['good','great','excellent','love','easy','amazing','happy','fast','helpful','nice','awesome','wonderful','perfect','best']);
const NEG = new Set(['bad','poor','terrible','hate','slow','difficult','awful','sad','buggy','worst','broken','horrible','annoying']);

const ago = (m) => new Date(Date.now() - m * 60000).toISOString();
const SEED = [
  ['sentiment', 'The application is easy to use and very helpful', 'positive', 0.9, 55],
  ['sentiment', 'The dashboard is slow and buggy', 'negative', 0.9, 48],
  ['image', 'uploaded image', 'bluish', 0.88, 40],
  ['sentiment', 'The report was submitted yesterday', 'neutral', 0.5, 33],
  ['sentiment', 'I love the new design, it looks amazing', 'positive', 0.75, 25],
  ['image', 'uploaded image', 'dark image', 0.83, 18],
  ['sentiment', 'Terrible experience, the upload is difficult', 'negative', 0.9, 9],
  ['sentiment', 'Great performance and fast results', 'positive', 0.9, 4],
].map(([type, input, label, score, m]) => ({ type, input, label, score, created_at: ago(m) }));

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* storage unavailable */ }
  return SEED.slice();
}
let items = load();
function save(it) {
  items = [...items, { ...it, created_at: new Date().toISOString() }];
  try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* ignore */ }
}
const fail = (error) => Promise.reject({ response: { data: { error } } });
const ok = (data) => new Promise((r) => setTimeout(() => r({ data }), 350));
const newest = () => items.slice().reverse();

function analyze(text) {
  const words = text.toLowerCase().replace(/[^a-z\s']/g, ' ').split(/\s+/);
  const p = words.filter((w) => POS.has(w)).length;
  const n = words.filter((w) => NEG.has(w)).length;
  if (p > n) return ['positive', Math.min(0.99, 0.6 + 0.15 * (p - n))];
  if (n > p) return ['negative', Math.min(0.99, 0.6 + 0.15 * (n - p))];
  return ['neutral', 0.5];
}

function classifyFile(file) {
  return new Promise((resolve, reject) => {
    if (!file || !['image/png', 'image/jpeg'].includes(file.type)) return reject('Only JPEG and PNG images are allowed');
    if (file.size > 5 * 1024 * 1024) return reject('File too large (max 5 MB)');
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onerror = () => { URL.revokeObjectURL(url); reject('File is not a valid image'); };
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, 64, 64);
      URL.revokeObjectURL(url);
      const d = ctx.getImageData(0, 0, 64, 64).data;
      let r = 0, g = 0, b = 0;
      for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
      const px = d.length / 4; r /= px; g /= px; b /= px;
      const br = (r + g + b) / 3;
      let label, conf;
      if (br < 60) { label = 'dark image'; conf = 1 - br / 120; }
      else if (br > 200) { label = 'bright image'; conf = br / 255; }
      else {
        const ch = { reddish: r, greenish: g, bluish: b };
        label = Object.keys(ch).reduce((a, k) => (ch[k] > ch[a] ? k : a), 'reddish');
        conf = Math.min(0.5 + (Math.max(r, g, b) - Math.min(r, g, b)) / 100, 0.99);
      }
      resolve([label, Math.round(Math.min(Math.max(conf, 0.5), 0.99) * 100) / 100]);
    };
    img.src = url;
  });
}

const demo = {
  get(path) {
    if (path === '/health') return ok({ status: 'ok', message: 'Demo API is running in your browser', database: 'browser-storage' });
    if (path === '/predictions') return ok(newest().slice(0, 50));
    if (path === '/stats') {
      const counts = {};
      items.forEach((i) => { counts[i.label] = (counts[i.label] || 0) + 1; });
      const avg = items.length ? Math.round((items.reduce((s, i) => s + i.score, 0) / items.length) * 100) / 100 : 0;
      return ok({ total: items.length, average_confidence: avg, labels: Object.keys(counts), counts: Object.values(counts), runs: items.slice(-10).map((i) => i.score) });
    }
    return fail('Not found');
  },
  async post(path, body) {
    if (path === '/sentiment') {
      const text = (body?.text || '').trim();
      if (!text) return fail('text is required');
      if (text.length > 2000) return fail('text must be 2000 characters or fewer');
      const [label, s] = analyze(text);
      const score = Math.round(s * 100) / 100;
      save({ type: 'sentiment', input: text.slice(0, 200), label, score });
      return ok({ label, score, text });
    }
    if (path === '/classify') {
      const file = body instanceof FormData ? body.get('image') : null;
      if (!file) return fail('image is required');
      try {
        const [label, confidence] = await classifyFile(file);
        save({ type: 'image', input: file.name || 'uploaded image', label, score: confidence });
        return ok({ label, confidence });
      } catch (e) { return fail(String(e)); }
    }
    return fail('Not found');
  },
};
export default demo;

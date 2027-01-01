import QR from 'qrcode';
import type { G } from './gfx.ts';
const cache = new Map<string, { n: number; d: Uint8Array }>();
export function qr(g: G, texte: string, x: number, y: number, t: number) {
  let q = cache.get(texte); if (!q) { const m = QR.create(texte, { errorCorrectionLevel: 'M' }).modules; q = { n: m.size, d: m.data as any }; cache.set(texte, q); }
  const s = t / (q.n + 4); g.boite(x, y, t, t, '#ffffff', { n: 4 }); for (let j = 0; j < q.n; j++) { let d = -1; for (let i = 0; i <= q.n; i++) { const on = i < q.n && q.d[j * q.n + i]; if (on && d < 0) d = i; if (!on && d >= 0) { g.rect(x + (d + 2) * s, y + (j + 2) * s, (i - d) * s + 0.25, s + 0.25, '#1b1030'); d = -1; } } }
}
export const adresse = (url: string, code: string) => `${url.replace(/\/$/, '')}/${code}`;

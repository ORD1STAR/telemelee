// Les six manettes, pas une de plus : Boutons, Manche, Incliner, Dessiner, Choisir, Secret.
import type { Bloc, Opt, Pad } from '../shared/types.ts';
import { COULEURS, PAL } from '../shared/colors.ts';
import type { App } from './app.ts';
import { dessineur, ENCRES } from './dessin.ts';
import { ecranCarambole } from '../games/carambole/arene.ts';

const HT: Record<string, number> = { boutons: 190, manche: 200, fronde: 300, incliner: 200, dessiner: 384, secret: 130, ecrire: 110, murs: 260 };
const hauteur = (b: Bloc, n: number) => (b.k === 'choisir' ? Math.ceil(b.opts.length / (b.cols ?? (b.opts.length > 4 ? 2 : 1))) * (b.opts.length > 4 ? 52 : 62) + 4 : b.k === 'texte' ? (b.gros ? 64 : 40) : n === 1 && b.k === 'boutons' ? 300 : HT[b.k]);
export function dessinePad(a: App, pad: Pad | null, y0: number, y1: number) {
  const g = a.g, j = a.joueur(a.S.sgc ?? a.S.moi) ?? a.moi; if (!pad || !j) { g.txt(['Regarde l’écran', 'Watch the screen', 'انظر إلى الشاشة'], 180, (y0 + y1) / 2, { f: 'titre', s: 26, c: PAL.creme, o: PAL.encre }); return; }
  let y = y0; if (pad.titre) { const h = g.titre(pad.titre, 180, y + 20, 26, { m: 330, l: 2 }); y += Math.max(38, h + 12); } if (pad.sous) { const h = g.txt(pad.sous, 180, y + 8, { s: 14, c: PAL.creme, m: 320, l: 3, lh: 1.15 }); y += h + 8; }
  if (pad.fin) { const r = Math.max(0, pad.fin - a.net.gt), m = a.memo; if (m.pf !== pad.fin) { m.pf = pad.fin; m.pd = Math.max(1, r); } g.barre(40, y, 280, 10, r / m.pd, r < 3000 ? PAL.rideau : PAL.gazon); y += 18; }
  if (!pad.blocs.length) { const s = Math.min(3.4, (y1 - y - 40) / 56); if (s > 0.8) g.perso(j.c, 180, y + (y1 - y) * 0.5 + s * 26, { s, ch: j.ch, cq: j.cq, da: j.da, danse: true }); return; }
  const tot = pad.blocs.reduce((s, b) => s + hauteur(b, pad.blocs.length), 0), esp = Math.max(0, Math.min(24, (y1 - y - tot) / (pad.blocs.length + 1))), ec = Math.min(1, (y1 - y) / Math.max(1, tot)); y += esp; const libre = y1 - y - tot - esp * pad.blocs.length; if (libre > 60) y += libre * 0.4;
  pad.blocs.forEach((b, i) => { const h = hauteur(b, pad.blocs.length) * ec; BLOC[b.k](a, b as any, y, h, i); y += h + esp; });
}
const BLOC: Record<Bloc['k'], (a: App, b: any, y: number, h: number, i: number) => void> = {
  boutons(a, b, y, h) {
    const g = a.g, bt = (q: any, id: string, x: number, w: number) => { const c = q.c !== undefined ? COULEURS[q.c].mid : id === 'a' ? PAL.rideau : PAL.moutarde, on = g.zone('pad-' + id, x, y, w, h, undefined, q.off ? {} : { glisse: () => { if (!a.memo['b' + id]) { a.memo['b' + id] = 1; a.pad({ b: id, e: 'd' }); } }, fin: () => { a.memo['b' + id] = 0; a.pad({ b: id, e: 'u' }); } }) && !q.off; const r = Math.min(w, h) / 2 - 8, cx = x + w / 2, cy = y + h / 2; if (w > h * 1.4) { g.boite(x + 6, y + 10, w - 12, h - 16, PAL.encre, { n: 12 }); g.boite(x + 6, y + (on ? 8 : 0), w - 12, h - 20, q.off ? '#6a6688' : c, { n: 12, clair: '#ffffff', trait: null }); } else { g.rond(cx, cy + 8, r, PAL.encre); g.rond(cx, cy + (on ? 6 : 0), r, q.off ? '#6a6688' : c, PAL.encre, 3); g.anneau(cx, cy + (on ? 6 : 0), r - 6, '#ffffff', 3, Math.PI * 1.05, Math.PI * 1.5); } const dy = on ? 6 : 0; if (q.ic) g.sp(q.ic, cx, cy + dy - 12, { s: 2 }); g.txt(q.t, cx, cy + dy + (q.ic ? 36 : 0), { f: 'titre', s: 30, c: '#ffffff', o: PAL.encre, m: w - 24, l: 2 }); };
    if (b.b) { bt(b.a, 'a', 10, 168); bt(b.b, 'b', 182, 168); } else bt(b.a, 'a', 14, 332);
  },
  manche(a, b, y, h) {
    const g = a.g, r = h / 2 - 6, cx = b.action ? 110 : 180, cy = y + h / 2, m = a.memo; m.mx ??= 0; m.my ??= 0; const env = (x: number, y2: number, f = false) => { m.mx = x; m.my = y2; if (f || !m.mt || g.t - m.mt > 50) { m.mt = g.t; a.pad({ x: +x.toFixed(2), y: +y2.toFixed(2) }); } };
    g.zone('pad-m', cx - r - 20, y - 10, r * 2 + 40, h + 20, undefined, { glisse: e => { let dx = (e.x - cx) / r, dy = (e.y - cy) / r; const d = Math.hypot(dx, dy); if (d > 1) { dx /= d; dy /= d; } if (b.croix) { if (d < 0.25) { dx = dy = 0; } else if (Math.abs(dx) > Math.abs(dy)) { dx = Math.sign(dx); dy = 0; } else { dy = Math.sign(dy); dx = 0; } if (dx !== m.mx || dy !== m.my) env(dx, dy, true); } else env(dx, dy); }, fin: () => env(0, 0, true) });
    g.rond(cx, cy, r, PAL.ecran, PAL.encre, 3); if (b.croix) for (const [x, q, t] of [[0, -1, -Math.PI / 2], [0, 1, Math.PI / 2], [-1, 0, Math.PI], [1, 0, 0]]) g.fleche(cx + x * r * 0.68, cy + q * r * 0.68, t, 16, m.mx === x && m.my === q ? PAL.or : '#6a86e0'); else for (const t of [0, 1, 2, 3]) g.rond(cx + Math.cos(t * Math.PI / 2) * r * 0.82, cy + Math.sin(t * Math.PI / 2) * r * 0.82, 4, '#6a86e0'); g.rond(cx + m.mx * r * 0.5, cy + m.my * r * 0.5, r * 0.36, PAL.rideau, PAL.encre, 3); g.anneau(cx + m.mx * r * 0.5, cy + m.my * r * 0.5, r * 0.26, '#ff9a8a', 3, Math.PI, Math.PI * 1.5);
    if (b.action) g.bouton('pad-act', 228, cy - 44, 118, 88, b.action, { c: PAL.moutarde, s: 26 }, () => a.pad({ b: 'a', e: 'd' }));
  },
  fronde(a, b, y, h) {
    const g = a.g, m = a.memo, R = Math.min(168, h / 2), cx = 180, cy = y + h / 2, v = b.vue ?? {}; if (!m.fv || m.tour !== v.tour) { m.fv = { x: 0, y: 0 }; m.tour = v.tour; }
    g.zone('pad-f', g.X0, y - 20, g.XW, h + 40, undefined, { glisse: e => { const dx = (e.x - e.x0) / 110, dy = (e.y - e.y0) / 110, d = Math.hypot(dx, dy), k = d > 1 ? 1 / d : 1; m.fv = d < 0.12 ? { x: 0, y: 0 } : { x: -dx * k, y: -dy * k }; if (!m.ft || g.t - m.ft > 80) { m.ft = g.t; a.pad({ x: +m.fv.x.toFixed(3), y: +m.fv.y.toFixed(3) }); } }, fin: () => a.pad({ x: +m.fv.x.toFixed(3), y: +m.fv.y.toFixed(3) }) });
    ecranCarambole(g, v, cx, cy, R / 108, { moi: v.moi, vise: m.fv, app: a });
  },
  incliner(a, b, y, h) {
    const g = a.g, m = a.memo, capt = a.cap.dispo; m.ix ??= 0; m.iy ??= 0; if (capt) { const i = a.cap.incl(); m.ix = i.x; m.iy = i.y; } const z = b.b ? 84 : b.a ? 96 : 0, hh = h - z - (z ? 10 : 0), cx = 180, cy = y + hh / 2, r = hh / 2 - 4;
    if (!capt) g.zone('pad-i', 20, y - 6, 320, hh + 12, undefined, { glisse: e => { m.ix = Math.max(-1, Math.min(1, (e.x - cx) / 120)); m.iy = b.axe === 'xy' ? Math.max(-1, Math.min(1, (e.y - cy) / (hh / 2))) : 0; }, fin: () => { if (b.axe !== 'xy') { m.ix = 0; m.iy = 0; } } }); if (!m.it || g.t - m.it > 50) { m.it = g.t; const k = `${m.ix.toFixed(2)},${m.iy.toFixed(2)}`; if (k !== m.ik) { m.ik = k; a.pad({ x: +m.ix.toFixed(2), y: +m.iy.toFixed(2) }); } }
    if (b.axe === 'xy') { g.boite(20, y, 320, hh, PAL.ecran, { n: 8 }); g.ligne(cx, y + 8, cx, y + hh - 8, '#4a4a80', 2); g.ligne(28, cy, 332, cy, '#4a4a80', 2); const X = cx + m.ix * 140, Y = cy + m.iy * (hh / 2 - 20); g.anneau(X, Y, 16, PAL.rideau, 4); g.ligne(X - 24, Y, X + 24, Y, PAL.creme, 2); g.ligne(X, Y - 24, X, Y + 24, PAL.creme, 2); } else { g.boite(20, cy - 30, 320, 60, PAL.ecran, { n: 8 }); g.fleche(44, cy, Math.PI, 12, '#6a86e0'); g.fleche(316, cy, 0, 12, '#6a86e0'); g.rot(cx + m.ix * 110, cy, m.ix * 0.9, () => { const X = cx + m.ix * 110; g.anneau(X, cy, 24, PAL.moutarde, 8); g.rect(X - 24, cy - 3, 48, 6, PAL.moutarde); g.rond(X, cy, 7, PAL.encre); }); } void r;
    if (!capt && !m.iu) g.txt(['Glisse le doigt ici', 'Slide your finger here', 'مرر إصبعك هنا'], cx, y + 14, { s: 11, c: '#a8a4c8' });
    if (z) { const yy = y + hh + 10, B = (t: any, id: string, x: number, w: number, c: string) => { const on = g.zone('pad-' + id, x, yy, w, z, undefined, { glisse: () => { if (!m['b' + id]) { m['b' + id] = 1; m.iu = 1; a.pad({ b: id, e: 'd' }); } }, fin: () => { m['b' + id] = 0; a.pad({ b: id, e: 'u' }); } }); g.boite(x, yy + 6, w, z - 6, PAL.encre, { n: 8 }); g.boite(x, yy + (on ? 5 : 0), w, z - 8, c, { n: 8, clair: '#ffffff', trait: null }); g.txt(t, x + w / 2, yy + z / 2 + (on ? 2 : -3), { f: 'titre', s: 28, c: '#ffffff', o: PAL.encre, m: w - 12, l: 1 }); }; if (b.b) { B(b.b, 'b', 14, 110, PAL.moutarde); B(b.a, 'a', 134, 212, PAL.rideau); } else B(b.a, 'a', 14, 332, PAL.rideau); }
  },
  dessiner(a, b, y, h) {
    const g = a.g, m = a.memo; m.tr ??= []; m.co ??= 0; const t = Math.min(h - 50, 332), x = 180 - t / 2; g.boite(x, y, t, t, '#fffaf0', { n: 4 }); const maj = () => { a.pad({ tr: m.tr.map((q: any) => ({ c: q.c, p: q.p })) }); };
    g.zone('pad-d', x - 6, y - 6, t + 12, t + 12, undefined, { glisse: e => { const X = Math.round(Math.max(0, Math.min(1000, (e.x - x) / t * 1000))), Y = Math.round(Math.max(0, Math.min(1000, (e.y - y) / t * 1000))); if (m.pid !== e.p + ':' + e.t0) { m.pid = e.p + ':' + e.t0; if (m.tr.length < 60) m.tr.push({ c: m.co, p: [X, Y] }); return; } const q = m.tr.at(-1); if (!q) return; const n = q.p.length; if (n < 600 && Math.hypot(q.p[n - 2] - X, q.p[n - 1] - Y) > 9) q.p.push(X, Y); }, fin: maj }); dessineur(g, m.tr, x, y, t, t, 5); if (!m.tr.length) g.txt(['Dessine ici', 'Draw here', 'ارسم هنا'], 180, y + t / 2, { f: 'titre', s: 26, c: '#d8ccb8' });
    const yy = y + t + 10; ENCRES.forEach((c, i) => { const X = 46 + i * 50; g.zone('enc' + i, X - 24, yy - 4, 48, 46, () => { m.co = i; }); g.rond(X, yy + 18, m.co === i ? 19 : 14, c, m.co === i ? '#ffffff' : PAL.encre, 3); }); g.bouton('annule', 236, yy, 52, 36, '', { c: PAL.encre, ic: 'te_echanger', is: 1 }, () => { m.tr.pop(); maj(); }); g.bouton('efface', 294, yy, 52, 36, '✕', { c: PAL.rideau, s: 20 }, () => { m.tr = []; maj(); });
  },
  choisir(a, b, y, h, i) {
    const g = a.g, O = b.opts as Opt[], co = b.cols ?? (O.length > 4 ? 2 : 1), li = Math.ceil(O.length / co), w = (332 - (co - 1) * 8) / co, hh = Math.min(74, h / li - 8); const CC = [PAL.rideau, PAL.plateauC, PAL.moutarde, PAL.bonbon]; const S = b.multi ? (b.sel ?? '').split(',') : [b.sel];
    O.forEach((o, k) => { const c = k % co, x = 14 + (g.rtl ? co - 1 - c : c) * (w + 8), yy = y + Math.floor(k / co) * (hh + 8); g.bouton(`pad-c${i}-${o.id}`, x, yy, w, hh, o.t ?? '', { c: o.c !== undefined ? COULEURS[o.c].mid : CC[k % 4], ic: o.ic, motif: o.c, off: o.off, sel: S.includes(o.id), s: Math.min(26, hh * 0.48), sub: o.sub, is: 1.2 }, () => a.pad({ c: b.id, v: o.id })); });
  },
  secret(a, b, y, h) {
    const g = a.g, on = g.zone('pad-s', 14, y, 332, h, undefined, { glisse: () => { if (!a.memo.lu) { a.memo.lu = 1; a.pad({ lu: 1 }); } } }); g.boite(14, y, 332, h, on ? '#fff1d6' : PAL.ecran, { n: 8, clair: on ? '#ffffff' : '#4a4a80' });
    if (on) { const l = b.gros ? 1 : 0; if (b.ic) g.sp(b.ic, g.rtl ? 296 : 64, y + h / 2, { s: Math.min(2.4, (h - 20) / g.taille(b.ic).h) }); const cx = b.ic ? (g.rtl ? 130 : 226) : 180, m = b.ic ? 210 : 310; if (l) g.txt(b.gros, cx, y + h * 0.34, { f: 'titre', s: 36, c: b.c ?? PAL.rideau, m, l: 1 }); g.txt(b.t, cx, y + h * (l ? 0.72 : 0.5), { s: 15, m, l: 3, lh: 1.15 }); } else { g.sp('ic_pickpocket', 180, y + h / 2 - 16, { s: 1.5, a: 0.8 }); g.txt(['Garde le doigt dessus pour lire', 'Hold your finger here to read', 'أبقِ إصبعك هنا لتقرأ'], 180, y + h - 22, { f: 'titre', s: 19, c: PAL.creme, m: 300, l: 1 }); }
  },
  ecrire(a, b, y) {
    const g = a.g, m = a.memo; if (m.eid !== b.id) { m.eid = b.id; m.ev = ''; } if (b.envoye) { g.boite(24, y, 312, 50, '#ffffff', { ombre: '#d8ccb8' }); g.txt(String(b.envoye), 180, y + 25, { s: 18, m: 290, l: 2, lh: 1.1 }); g.txt(['Envoyé. Les autres réfléchissent encore.', 'Sent. The others are still thinking.', 'أُرسل. الآخرون ما زالوا يفكرون.'], 180, y + 74, { s: 13, c: PAL.creme, m: 320 }); return; }
    const ok = () => { if (m.ev.trim()) a.pad({ c: b.id, v: m.ev.trim() }); }; a.champ('pad-' + b.id, 24, y, 312, 50, m.ev, { max: b.max, num: b.num, s: b.num ? 28 : 17, ph: b.ph ?? ['Écris ici', 'Type here', 'اكتب هنا'], cb: v => { m.ev = v; }, ok }); g.bouton('pad-env', 80, y + 60, 200, 46, ['Envoyer', 'Send', 'إرسال'], { c: PAL.sarcelle, off: !m.ev.trim() }, ok);
  },
  texte(a, b, y, h) { const g = a.g; if (b.ic) { g.sp(b.ic, 180, y + h / 2 - 14, { s: 1.6 }); g.txt(b.t, 180, y + h - 8, { s: 15, c: b.c ?? PAL.creme, m: 320, l: 2 }); return; } g.txt(b.t, 180, y + h / 2, b.gros ? { f: 'titre', s: 32, c: b.c ?? PAL.creme, o: PAL.encre, m: 330, l: 2 } : { s: 15, c: b.c ?? PAL.creme, m: 320, l: 3, lh: 1.15 }); },
  murs(a, b, y, h) {
    const g = a.g, c = Math.min(320 / b.w, h / b.h), x0 = 180 - c * b.w / 2; g.boite(x0 - 4, y - 4, c * b.w + 8, c * b.h + 8, PAL.ecran); for (let i = 0; i < b.w; i++) for (let j = 0; j < b.h; j++) { const vu = i >= b.x0 && i < b.x1; if (!vu) g.rect(x0 + i * c, y + j * c, c, c, '#3a3658'); else g.rond(x0 + (i + 0.5) * c, y + (j + 0.5) * c, 1.5, '#4a4a80'); }
    for (let i = 0; i < b.segs.length; i += 3) { const [q, X, Y] = [b.segs[i], b.segs[i + 1], b.segs[i + 2]]; if (q === 0) g.rect(x0 + X * c - 2, y + Y * c - 2, c + 4, 5, '#8ff0d4'); else g.rect(x0 + X * c - 2, y + Y * c - 2, 5, c + 4, '#8ff0d4'); }
  },
};

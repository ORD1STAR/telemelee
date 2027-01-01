// Morceaux d'écran partagés par le téléphone et le grand écran.
import type { Geste, T3 } from '../shared/types.ts';
import { META } from '../shared/catalog.ts';
import { PAL } from '../shared/colors.ts';
import type { G } from './gfx.ts';
import type { App, Js } from './app.ts';
import { A_DECOR, decor } from './decors.ts';
export const MODE_C = { table: PAL.sarcelle, ecran: PAL.plateauC, main: PAL.rideau } as const;
export const MODE_T: Record<string, T3> = { table: ['Table', 'Table', 'الطاولة'], ecran: ['Écran', 'Screen', 'الشاشة'], main: ['De main en main', 'Hand to hand', 'من يد إلى يد'] };
export const GENRE_T: Record<string, T3> = { rapidite: ['Rapidité', 'Speed', 'سرعة'], cooperation: ['Coopération', 'Teamwork', 'تعاون'], adresse: ['Adresse', 'Skill', 'مهارة'], intelligence: ['Intelligence', 'Brains', 'ذكاء'], trahison: ['Trahison', 'Betrayal', 'خيانة'], memoire: ['Mémoire', 'Memory', 'ذاكرة'], attention: ['Attention', 'Focus', 'انتباه'], rythme: ['Rythme', 'Rhythm', 'إيقاع'], revanche: ['Revanche', 'Rematch', 'ثأر'] };
/** L'animation de cinq secondes : l'icône du jeu et le geste à faire. */
export function demo(g: G, id: string, x: number, y: number, w: number, h: number) {
  const m = META[id], t = g.t / 1000, c = MODE_C[m.mode]; g.boite(x, y, w, h, c, { n: 8 }); g.clip(x, y, w, h, () => {
    const cx = x + w / 2, cy = y + h / 2, lieu = [id, 'e_' + id, 'm_' + id].find(A_DECOR);
    if (lieu) { const q = g.ctx, k = Math.max(w / g.XW, h / g.YH); q.save(); q.translate(cx - g.XW * k / 2, cy - g.YH * k / 2); q.scale(k, k); q.translate(-g.X0, -g.Y0); decor(g, lieu); q.restore(); g.rect(x, y, w, h, '#150c2a', 0.42); }
    else for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + t * 0.15; g.poly([cx, cy, cx + Math.cos(a) * w, cy + Math.sin(a) * w, cx + Math.cos(a + 0.22) * w, cy + Math.sin(a + 0.22) * w], 'rgba(255,255,255,0.10)'); }
    const S = Math.min(w, h) / 56, u = (t % 1.6) / 1.6, main = (dx: number, dy: number, on: boolean) => { if (on) { g.anneau(cx + dx, cy + dy, 14 + u * 16, '#ffffff', 3); } g.sp('hand', cx + dx + 8 * 1.6, cy + dy + 18 * 2.2 + (on ? 0 : 10), { s: 2.2 }); };
    const B: Partial<Record<Geste, () => void>> = {
      toucher: () => { const on = u > 0.4 && u < 0.7; g.sp('ic_' + id, cx, cy - 6, { s: S * (on ? 0.9 : 1) }); main(w * 0.12, h * 0.08, on); },
      maintenir: () => { g.sp('ic_' + id, cx, cy - 6, { s: S }); g.anneau(cx + w * 0.12, cy + h * 0.08, 22, '#ffffff', 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * u); main(w * 0.12, h * 0.08, true); },
      lancer: () => { const k = Math.min(1, Math.max(0, (u - 0.25) / 0.5)), X = cx - w * 0.28 + k * w * 0.56, Y = cy + h * 0.1 - Math.sin(k * Math.PI) * h * 0.3; for (let i = 1; i < 8; i++) g.rect(cx - w * 0.28 + i / 8 * w * 0.56, cy + h * 0.1 - Math.sin(i / 8 * Math.PI) * h * 0.3, 6, 3, '#ffffff', 0.7); g.sp('ic_' + id, X, Y, { s: S * 0.75, r: k * 4 }); if (u < 0.4) main(-w * 0.28 + u * 30, h * 0.1, u > 0.1); },
      deplacer: () => { const k = (Math.sin(t * 2.4) + 1) / 2; for (const [i, X] of [[0, -0.28 + k * 0.3], [1, 0.02 - k * 0.3 + 0.28 * k * 0], [2, 0.3]] as const) { g.boite(cx + X * w - 26, cy - 44 + i * 2, 52, 88, PAL.encre, { n: 6 }); g.rect(cx + X * w - 20, cy - 36 + i * 2, 40, 72, [PAL.moutarde, PAL.bonbon, PAL.gazon][i]); } g.sp('ic_' + id, cx, y + h - 26, { s: S * 0.45 }); main((-0.28 + k * 0.3) * w, 10, true); },
      tourner: () => { const r = Math.floor(t * 0.9) * Math.PI / 2 + Math.min(1, (t * 0.9 % 1) * 3) * Math.PI / 2; g.rot(cx, cy, r, () => { g.boite(cx - 32, cy - 52, 64, 104, PAL.encre, { n: 6 }); g.rect(cx - 26, cy - 44, 52, 88, PAL.plateau); g.sp('ic_' + id, cx, cy, { s: 1.5 }); }); },
      retourner: () => { const k = Math.cos(t * 2.4); g.ctx.save(); g.ctx.translate(cx, cy); g.ctx.scale(Math.max(0.05, Math.abs(k)), 1); g.boite(-34, -54, 68, 108, k > 0 ? PAL.encre : PAL.moutarde, { n: 6 }); if (k > 0) g.sp('ic_' + id, 0, 0, { s: 1.6 }); else g.rond(0, -34, 6, PAL.encre); g.ctx.restore(); },
      taper: () => { const k = u < 0.5 ? u * 2 : 0, b = u > 0.5 && u < 0.62; g.rect(x, y + h - 34, w, 34, '#8a5230'); g.rect(x, y + h - 34, w, 4, '#6a3820'); g.sp('ic_' + id, cx - w * 0.18, cy - (b ? 24 : u > 0.5 ? Math.sin((u - 0.5) * 2 * Math.PI) * 40 : 0), { s: S * 0.9 }); g.boite(cx + w * 0.2 - 20, y + h - 74 - (1 - k) * 30 * (u < 0.5 ? 1 : 0), 42, 36, '#f4b48a', { n: 6 }); if (b) for (const d of [-1, 1]) g.ligne(cx + w * 0.2 + d * 30, y + h - 46, cx + w * 0.2 + d * 46, y + h - 60, PAL.or, 4); },
      incliner: () => g.rot(cx, cy, Math.sin(t * 2.2) * 0.45, () => { g.boite(cx - 58, cy - 34, 116, 68, PAL.encre, { n: 6 }); g.rect(cx - 50, cy - 28, 100, 56, PAL.moutarde); g.sp('ic_' + id, cx, cy, { s: 1.6 }); }),
      boutons: () => { g.sp('ic_' + id, cx, cy - h * 0.14, { s: S * 0.85 }); const on = Math.floor(t * 3) % 2; for (const i of [0, 1]) { const X = cx + (i ? 44 : -44), d = on === i ? 4 : 0; g.rond(X, y + h - 30 + 4, 20, PAL.encre); g.rond(X, y + h - 34 + d, 20, i ? PAL.moutarde : PAL.rideau, PAL.encre); } },
      dessiner: () => { g.boite(cx - 54, cy - 50, 108, 100, '#fff1d6', { n: 2 }); const n = Math.floor(u * 30); for (let i = 0; i < n; i++) g.rect(cx - 40 + i * 2.7, cy + Math.sin(i / 3) * 22 - 3, 5, 5, PAL.rideau); g.sp('hand', cx - 36 + n * 2.7, cy + Math.sin(n / 3) * 22 + 42, { s: 2.2 }); },
      choisir: () => { g.sp('ic_' + id, cx, cy - h * 0.18, { s: S * 0.75 }); for (let i = 0; i < 4; i++) g.boite(cx - 92 + (i % 2) * 96, y + h - 60 + Math.floor(i / 2) * 28, 88, 22, Math.floor(t * 1.5) % 4 === i ? '#ffffff' : [PAL.rideau, PAL.moutarde, PAL.gazon, PAL.bonbon][i], { n: 3 }); },
      secret: () => { const on = u > 0.35; g.boite(cx - 40, cy - 60, 80, 120, on ? '#fff1d6' : PAL.encre, { n: 6 }); if (on) g.sp('ic_' + id, cx, cy - 16, { s: 1.8 }); else g.sp('ic_pickpocket', cx, cy - 16, { s: 1.5, a: 0.6 }); main(10, 30, on); },
      passer: () => { const k = (Math.sin(t * 2) + 1) / 2; g.perso(1, x + 46, y + h - 8, { s: 1.8 }); g.perso(0, x + w - 46, y + h - 8, { s: 1.8, flip: true }); g.sp('ic_' + id, x + 70 + k * (w - 140), cy - 10 - Math.sin(k * Math.PI) * 30, { s: 2 }); },
      front: () => { g.sp('ic_' + id, cx, cy + Math.sin(t * 3) * 6, { s: S * 1.05 }); }, immobile: () => { const q = Math.floor(t / 2) % 2; g.rot(cx, cy, q ? 0 : Math.sin(t * 9) * 0.25, () => g.sp('ic_' + id, cx, cy, { s: S })); if (q) g.cadreR(x + 10, y + 10, w - 20, h - 20, '#ffffff', 4); },
      cacher: () => { g.sp('ic_' + id, cx + Math.sin(t * 1.5) * w * 0.22, cy, { s: S }); }, viser: () => { g.sp('ic_' + id, cx - w * 0.16 + (u > 0.6 ? (u - 0.6) * w : 0), cy, { s: S * 0.9 }); if (u < 0.6) { g.ligne(cx - w * 0.16, cy + 8, cx - w * 0.16 - u * 50, cy + 8 + u * 40, PAL.or, 5); g.sp('hand', cx - w * 0.16 - u * 50 + 8, cy + 46 + u * 40, { s: 2 }); } },
      ecrire: () => { g.sp('ic_' + id, cx, cy - h * 0.12, { s: S * 0.85 }); g.boite(cx - 74, y + h - 46, 148, 30, '#ffffff', { n: 3 }); g.txt('• • • •'.slice(0, Math.floor(u * 9)), cx, y + h - 31, { s: 20 }); },
    }; (B[m.geste] ?? B.toucher)!();
  });
}
/** Mode, genre, et si l'on joue assis ou debout. */
export function etiquettes(g: G, id: string, x: number, y: number) {
  const m = META[id], T: [string, string][] = [[g.L(MODE_T[m.mode]), MODE_C[m.mode]], [g.L(GENRE_T[m.genre]), PAL.encre], [g.L(m.debout ? ['Debout', 'Standing', 'وقوفا'] : ['Assis', 'Sitting', 'جلوسا']), '#4a3a68']];
  const l = T.map(([t]) => g.mesure(t, { f: 'titre', s: 16 }) + 14), tot = l.reduce((a, b) => a + b, 0) + 6 * (T.length - 1); let u = x - tot / 2;
  (g.rtl ? T.slice().reverse() : T).forEach(([t, c]) => { const w = g.mesure(t, { f: 'titre', s: 16 }) + 14; g.boite(u, y - 10, w, 20, c, { n: 2, trait: c === PAL.encre ? null : undefined }); g.txt(t, u + w / 2, y, { f: 'titre', s: 16, c: '#ffffff' }); u += w + 6; });
}
/** Symboles de la pose : étoile contre étoile, cœur contre cœur. */
export function symbole(g: G, s: number, x: number, y: number, r: number) {
  const c = [PAL.or, '#ff7aa8', PAL.creme, '#8ff0d4', '#c4f58a', '#ffc890', '#a6ecff', '#c49cf0', '#ffffff', '#ffb8dc'][s % 10]; switch (s % 10) { case 0: g.etoile(x, y, r, c); break; case 1: g.coeur(x, y, r / 3.2, c); break; case 2: g.rond(x, y, r * 0.85, c, PAL.encre); g.rond(x + r * 0.4, y - r * 0.2, r * 0.65, PAL.encre); break; case 3: g.poly([x, y - r, x + r, y + r * 0.75, x - r, y + r * 0.75], c, PAL.encre); break; case 4: g.rect(x - r * 0.8 - 2, y - r * 0.8 - 2, r * 1.6 + 4, r * 1.6 + 4, PAL.encre); g.rect(x - r * 0.8, y - r * 0.8, r * 1.6, r * 1.6, c); break; case 5: g.poly([x, y - r, x + r, y, x, y + r, x - r, y], c, PAL.encre); break; case 6: g.rond(x, y, r * 0.85, c, PAL.encre); break; case 7: g.rect(x - r * 0.3 - 2, y - r - 2, r * 0.6 + 4, r * 2 + 4, PAL.encre); g.rect(x - r - 2, y - r * 0.3 - 2, r * 2 + 4, r * 0.6 + 4, PAL.encre); g.rect(x - r * 0.3, y - r, r * 0.6, r * 2, c); g.rect(x - r, y - r * 0.3, r * 2, r * 0.6, c); break; case 8: g.etoile(x, y, r, c, PAL.encre, 4); break; default: g.etoile(x, y, r, c, PAL.encre, 8); }
}

/** Les vainqueurs de la soirée, côte à côte quand ils sont à égalité. */
export function podiumFin(a: App, x: number, y: number, s: number, yNom: number, sNom: number, m: number) {
  const g = a.g, J = a.S.js as Js[], mx = Math.max(...J.map(j => j.pts)), V = J.filter(j => j.pts === mx), n = Math.min(4, V.length), k = s * [1, 1, 0.72, 0.55, 0.42][n], w = 74 * k;
  for (let i = 0; i < n; i++) { const v = V[i]; g.perso(v.c, x + (i - (n - 1) / 2) * w, y, { s: k, face: 'joie', danse: true, da: v.da, ch: v.ch || 3, cq: v.cq }); }
  g.logo(V.map(v => v.nom).join(' & '), x, yNom, sNom, { m }); return V.length;
}
export const titreFin = (n: number): [string, string, string] => (n > 1 ? ['Vainqueurs à égalité', 'It’s a tie at the top', 'تعادل في الصدارة'] : ['Vainqueur de la soirée', 'Winner of the evening', 'الفائز بالسهرة']);
/** Partage du téléphone, sinon copie. Sans HTTPS, le navigateur n'a ni l'un ni l'autre : on passe par l'ancienne méthode. */
export function partage(a: App, d: { url?: string; text?: string }, copie: string, ok: T3) {
  const n: any = navigator, dit = () => a.dis(ok, PAL.sarcelle);
  const vieux = () => { const t = document.createElement('textarea'); t.value = copie; t.style.cssText = 'position:fixed;left:0;top:0;opacity:0;font-size:16px'; document.body.appendChild(t); t.focus(); t.select(); let fait = false; try { fait = !!document.execCommand?.('copy'); } catch { /* refusé */ } t.remove(); if (fait) dit(); else a.dis([copie, copie, copie], PAL.encre); };
  if (n.share) n.share({ title: 'Télémêlée', ...d }).catch((e: any) => { if (e?.name !== 'AbortError') vieux(); }); else if (n.clipboard?.writeText) n.clipboard.writeText(copie).then(dit).catch(vieux); else vieux();
}

// Dessin immédiat sur le canvas de Phaser. Tout l'affichage passe par ici : jeux, écrans et manettes.
import type { Fx, Lang, T3 } from '../shared/types.ts';
import { COULEURS, PAL } from '../shared/colors.ts';
import { CHAPEAUX, PALETTE } from './pixels.ts';

type Ctx = CanvasRenderingContext2D;
export interface TxtO { /** Taille déjà calculée : ne plus y toucher. */ fixe?: boolean; f?: 'logo' | 'titre' | 'corps'; s?: number; c?: string; o?: string | null; al?: 'l' | 'c' | 'r'; m?: number; l?: number; a?: number; lh?: number; ow?: number; v?: 'h' | 'm'; gras?: boolean }
export interface Zone { id: string; x: number; y: number; w: number; h: number; cb?: (e: PtrE) => void; jeu?: boolean; gl?: boolean; glisse?: (e: PtrE) => void; fin?: (e: PtrE) => void; m?: { a: number; b: number; c: number; d: number; e: number; f: number } }
export interface PtrE { p: number; x: number; y: number; x0: number; y0: number; t0: number; t: number; vx: number; vy: number }
const POLICE = { logo: "'Press Start 2P','Handjet','Rubik',sans-serif", titre: "'Jersey 15','Handjet','Rubik',sans-serif", corps: "'Rubik',sans-serif" };
const AR = /[\u0600-\u06ff]/;
export const toile = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

const V3 = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), TONS = new Map<string, string>();
/** Une couleur ramenée dans les tons d'un joueur, à clarté proche. */
function ton(c: string, j: number) { if (c[0] !== '#' || c.length !== 7) return c; const k = c + j; let r = TONS.get(k); if (!r) { const [a, b, d] = V3(c), C = COULEURS[j], u = Math.max(-1, Math.min(1, (a * 0.3 + b * 0.59 + d * 0.11 - 140) / 110)), M = V3(C.mid), T = V3(u < 0 ? C.dark : C.light), f = Math.round(Math.abs(u) * 4) / 4 * (u < 0 ? 0.8 : 0.6); r = '#' + M.map((x, i) => Math.round(x + (T[i] - x) * f).toString(16).padStart(2, '0')).join(''); TONS.set(k, r); } return r; }
/** Repeint une image dans les tons d'un joueur : les clairs et les sombres restent, la couleur devient la sienne. */
function teint(q: Ctx, W: number, H: number, c: number) {
  const C = COULEURS[c], v = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), [D, M, L] = [v(C.dark), v(C.mid), v(C.light)], im = q.getImageData(0, 0, W, H), d = im.data, n = W * H; let s = 0, s2 = 0; const lum = (i: number) => d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
  for (let i = 0; i < n * 4; i += 4) { const l = lum(i); s += l; s2 += l * l; } const m = s / n, e = Math.max(14, Math.sqrt(Math.max(0, s2 / n - m * m)) * 2.4), P: number[][] = []; for (let k = -4; k <= 4; k++) { const u = k / 4, T = u < 0 ? D : L, a = Math.abs(u) * (u < 0 ? 0.8 : 0.6); P.push(M.map((x, j) => Math.round(x + (T[j] - x) * a))); }
  for (let i = 0; i < n * 4; i += 4) { const p = P[Math.round(Math.max(-1, Math.min(1, (lum(i) - m) / e)) * 4) + 4]; d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; } q.putImageData(im, 0, 0);
}
export class G {
  ctx!: Ctx; k = 1; t = 0; dt = 16; lang: Lang = 'fr';
  X0 = 0; Y0 = 0; XW = 360; YH = 640;      // tout ce qui est visible, marges comprises
  W = 360; H = 640;
  zones: Zone[] = []; enfonce = new Set<string>(); base = { a: 1, d: 1, e: 0, f: 0 }; private pile: any[] = [];
  atlas!: CanvasImageSource & { width: number }; pos: Record<string, [number, number, number, number]> = {};
  private textes = new Map<string, HTMLCanvasElement>(); private fonds = new Map<string, HTMLCanvasElement>(); private persos = new Map<string, HTMLCanvasElement>(); private boites = new Map<string, DOMRect>();
  calme = false;     // « moins d'animations » demandé par l'appareil
  prefixe = '';
  get rtl() { return this.lang === 'ar'; }
  L(t: T3 | string | undefined | null): string { if (!t) return ''; return typeof t === 'string' ? t : t[this.lang === 'fr' ? 0 : this.lang === 'en' ? 1 : 2]; }
  T(fr: string, en: string, ar: string) { return this.lang === 'fr' ? fr : this.lang === 'en' ? en : ar; }

  /** Cadre la vue : w×h unités logiques centrées dans le rectangle donné (en pixels). */
  cadre(ctx: Ctx, px: number, py: number, pw: number, ph: number, w: number, h: number, libreH = false) {
    this.ctx = ctx; const k = Math.min(pw / w, ph / h); this.k = k; this.W = w; this.H = libreH ? ph / k : h;
    const ox = px + (pw - w * k) / 2, oy = py + (ph - this.H * k) / 2;
    this.X0 = -(pw - w * k) / 2 / k; this.XW = pw / k; this.Y0 = -(ph - this.H * k) / 2 / k; this.YH = ph / k;
    ctx.setTransform(k, 0, 0, k, ox, oy); this.base = { a: k, d: k, e: ox, f: oy }; ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1;
  }
  push() { this.ctx.save(); this.pile.push(0); }
  pop() { if (this.pile.length) { this.pile.pop(); this.ctx.restore(); } }
  rot(cx: number, cy: number, a: number, f: () => void) { const c = this.ctx; c.save(); c.translate(cx, cy); c.rotate(a); c.translate(-cx, -cy); f(); c.restore(); }
  alpha(a: number, f: () => void) { const c = this.ctx, v = c.globalAlpha; c.globalAlpha = v * a; f(); c.globalAlpha = v; }
  clip(x: number, y: number, w: number, h: number, f: () => void) { const c = this.ctx; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); f(); c.restore(); }

  // ───────── formes ─────────
  rect(x: number, y: number, w: number, h: number, c: string, a = 1) { const q = this.ctx; if (this.teinte >= 0) c = ton(c, this.teinte); if (a !== 1) { const v = q.globalAlpha; q.globalAlpha = v * a; q.fillStyle = c; q.fillRect(x, y, w, h); q.globalAlpha = v; } else { q.fillStyle = c; q.fillRect(x, y, w, h); } }
  plein(c: string, a = 1) { this.rect(this.X0 - 1, this.Y0 - 1, this.XW + 2, this.YH + 2, c, a); }
  cadreR(x: number, y: number, w: number, h: number, c: string, e = 2) { this.rect(x, y, w, e, c); this.rect(x, y + h - e, w, e, c); this.rect(x, y + e, e, h - 2 * e, c); this.rect(x + w - e, y + e, e, h - 2 * e, c); }
  /** Panneau aux coins coupés, façon pixel art. */
  boite(x: number, y: number, w: number, h: number, c: string, o: { ombre?: string; clair?: string; trait?: string | null; n?: number } = {}) {
    const n = o.n ?? 4, t = o.trait === undefined ? PAL.encre : o.trait, q = this.ctx;
    const forme = (X: number, Y: number, W: number, H: number, col: string) => { q.fillStyle = col; q.fillRect(X + n, Y, W - 2 * n, H); q.fillRect(X + n / 2, Y + n / 2, W - n, H - n); q.fillRect(X, Y + n, W, H - 2 * n); };
    if (t) forme(x - 2, y - 2, w + 4, h + 4, t); forme(x, y, w, h, c);
    if (o.clair) { q.fillStyle = o.clair; q.fillRect(x + n, y, w - 2 * n, 2); }
    if (o.ombre) { q.fillStyle = o.ombre; q.fillRect(x + n / 2, y + h - n - 2, w - n, 2 + n / 2); q.fillRect(x + n, y + h - n / 2 - 2, w - 2 * n, n / 2 + 2); }
  }
  /** Contour en escalier d'une ellipse : tout ce qui est rond se dessine en pixels de deux unités. */
  private marches(x: number, y: number, rx: number, ry: number) { const q = this.ctx, p = Math.max(rx, ry) < 9 ? 1 : 2, n = Math.max(1, Math.round(ry / p)), D: number[] = []; for (let i = 0; i < n; i++) { const v = (i + 0.5) / n; D.push(Math.max(p, Math.round(rx * Math.sqrt(1 - v * v) / p) * p)); } q.moveTo(x + D[0], y); for (let i = 0; i < n; i++) { q.lineTo(x + D[i], y + i * p); q.lineTo(x + D[i], y + (i + 1) * p); } for (let i = n - 1; i >= 0; i--) { q.lineTo(x - D[i], y + (i + 1) * p); q.lineTo(x - D[i], y + i * p); } for (let i = 0; i < n; i++) { q.lineTo(x - D[i], y - i * p); q.lineTo(x - D[i], y - (i + 1) * p); } for (let i = n - 1; i >= 0; i--) { q.lineTo(x + D[i], y - (i + 1) * p); q.lineTo(x + D[i], y - i * p); } q.closePath(); }
  /** Ellipse pleine, avec la couleur déjà choisie ou donnée. */
  ovale(x: number, y: number, rx: number, ry: number, c?: string) { if (rx <= 0 || ry <= 0) return; const q = this.ctx; if (c) q.fillStyle = this.teinte >= 0 ? ton(c, this.teinte) : c; q.beginPath(); this.marches(x, y, rx, ry); q.fill(); }
  rond(x: number, y: number, r: number, c: string, trait?: string | null, e = 2) { if (r <= 0) return; if (trait) this.ovale(x, y, r + e, r + e, trait); this.ovale(x, y, r, r, c); }
  anneau(x: number, y: number, r: number, c: string, e = 3, a0 = 0, a1 = Math.PI * 2) {
    const q = this.ctx; if (r <= 0) return; if (this.teinte >= 0) c = ton(c, this.teinte); q.fillStyle = c; if (a1 - a0 >= Math.PI * 2 - 0.01) { q.beginPath(); this.marches(x, y, r + e / 2, r + e / 2); if (r > e / 2) this.marches(x, y, r - e / 2, r - e / 2); q.fill('evenodd'); return; }
    if (a1 <= a0) return; const k = Math.max(2, Math.round(e)), n = Math.ceil((a1 - a0) * r / 2); q.beginPath(); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; q.rect(x + Math.round((Math.cos(a) * r - k / 2) / 2) * 2, y + Math.round((Math.sin(a) * r - k / 2) / 2) * 2, k, k); } q.fill();
  }
  ligne(x0: number, y0: number, x1: number, y1: number, c: string, e = 3, tirets?: number[]) {
    const q = this.ctx; q.fillStyle = this.teinte >= 0 ? ton(c, this.teinte) : c; const L = Math.hypot(x1 - x0, y1 - y0), m = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)), n = Math.max(1, Math.round(m / 2)), dx = (x1 - x0) / n, dy = (y1 - y0) / n, T = tirets ? tirets[0] + (tirets[1] ?? tirets[0]) : 0, h = Math.abs(dx) >= Math.abs(dy); q.beginPath();
    for (let i = 0; i < n; i++) { if (T && (i / n * L) % T >= tirets![0]) continue; if (h) q.rect(dx > 0 ? x0 + i * dx : x0 + (i + 1) * dx, Math.round((y0 + (i + 0.5) * dy - e / 2) / 2) * 2, Math.abs(dx) + 0.05, e); else q.rect(Math.round((x0 + (i + 0.5) * dx - e / 2) / 2) * 2, dy > 0 ? y0 + i * dy : y0 + (i + 1) * dy, e, Math.abs(dy) + 0.05); } q.fill();
  }
  poly(p: number[], c: string, trait?: string, e = 2) {
    const q = this.ctx, n = p.length, R: number[][] = []; let a = 1e9, b = -1e9; for (let i = 1; i < n; i += 2) { a = Math.min(a, p[i]); b = Math.max(b, p[i]); } a = Math.max(a, this.Y0 - 400); b = Math.min(b, this.Y0 + this.YH + 400);
    const X: number[] = []; for (let y = a; y < b; y += 2) { const v = y + 1; X.length = 0; for (let i = 0; i < n; i += 2) { const j = (i + 2) % n, y0 = p[i + 1], y1 = p[j + 1]; if ((y0 <= v) !== (y1 <= v)) X.push(p[i] + (v - y0) / (y1 - y0) * (p[j] - p[i])); } X.sort((u, w) => u - w); for (let i = 0; i + 1 < X.length; i += 2) { const l = Math.round(X[i] / 2) * 2, w = Math.round(X[i + 1] / 2) * 2 - l; if (w > 0) R.push([l, y, w]); } }
    if (trait) { q.fillStyle = trait; q.beginPath(); for (const [x, y, w] of R) q.rect(x - e, y - e, w + 2 * e, 2 + 2 * e); q.fill(); } q.fillStyle = this.teinte >= 0 ? ton(c, this.teinte) : c; q.beginPath(); for (const [x, y, w] of R) q.rect(x, y, w, 2); q.fill();
  }
  fleche(x: number, y: number, a: number, r: number, c: string, trait: string = PAL.encre) { const C = Math.cos(a), S = Math.sin(a), P = [1, 0, -0.2, -0.85, -0.2, -0.35, -1, -0.35, -1, 0.35, -0.2, 0.35, -0.2, 0.85], o: number[] = []; for (let i = 0; i < 14; i += 2) o.push(x + (P[i] * C - P[i + 1] * S) * r, y + (P[i] * S + P[i + 1] * C) * r); this.poly(o, c, trait, 2); }
  etoile(x: number, y: number, r: number, c: string, trait: string | undefined = PAL.encre, n = 5, a0 = -Math.PI / 2) { const p: number[] = []; for (let i = 0; i < n * 2; i++) { const a = a0 + i * Math.PI / n, q = i % 2 ? r * 0.45 : r; p.push(x + Math.cos(a) * q, y + Math.sin(a) * q); } this.poly(p, c, trait); }
  coeur(x: number, y: number, s: number, c: string, trait: string | null = PAL.encre) { const m = ['.00.00.', '0110110', '0111110', '0111110', '.01110.', '..010..', '...0...']; m.forEach((l, j) => [...l].forEach((q, i) => { if (q === '.' || (q === '0' && !trait)) return; this.rect(x + (i - 3.5) * s, y + (j - 3.5) * s, s + 0.3, s + 0.3, q === '0' ? trait! : c); })); }
  barre(x: number, y: number, w: number, h: number, p: number, c: string, fond = '#2a2347') { this.boite(x, y, w, h, fond, { n: 2 }); const q = Math.max(0, Math.min(1, p)) * (w - 4); if (q > 0) { this.rect(x + 2, y + 2, q, h - 4, c); this.rect(x + 2, y + 2, q, 2, '#ffffff', 0.35); } }
  /** Motif d'un joueur : la couleur n'est jamais seule. */
  motif(x: number, y: number, r: number, c: number, col = '#ffffff') {
    const m = COULEURS[c].motif, q = (a: number, b: number, w: number, h: number) => this.rect(x + a * r, y + b * r, w * r, h * r, col);
    if (m === 'rayures') { q(-0.8, -0.7, 1.6, 0.3); q(-0.8, -0.15, 1.6, 0.3); q(-0.8, 0.4, 1.6, 0.3); } else if (m === 'points') for (const [a, b] of [[-0.45, -0.45], [0.45, -0.45], [0, 0], [-0.45, 0.45], [0.45, 0.45]]) this.rond(x + a * r, y + b * r, r * 0.2, col);
    else if (m === 'carreaux') { q(-0.7, -0.7, 0.7, 0.7); q(0, 0, 0.7, 0.7); } else if (m === 'vagues') for (let j = -1; j <= 1; j++) for (let i = -2; i < 2; i++) q(i * 0.4, j * 0.5 + (i % 2 ? 0.1 : -0.1) - 0.1, 0.4, 0.22);
    else if (m === 'coeurs') this.coeur(x, y, r / 4.2, col, null); else if (m === 'etoiles') this.etoile(x, y, r * 0.85, col, ''); else if (m === 'triangles') this.poly([x, y - r * 0.75, x + r * 0.8, y + r * 0.6, x - r * 0.8, y + r * 0.6], col); else { q(-0.2, -0.75, 0.4, 1.5); q(-0.75, -0.2, 1.5, 0.4); }
  }
  pastille(x: number, y: number, r: number, c: number, o: { a?: number; motif?: boolean } = {}) { const C = COULEURS[c]; this.rond(x, y, r, C.mid, PAL.encre); this.anneau(x, y, r - 2, C.light, 2, Math.PI, Math.PI * 1.6); if (o.motif !== false) this.alpha(0.9, () => this.motif(x, y, r * 0.55, c)); }

  // ───────── textes ─────────
  private police(o: TxtO, s: string) { const f = o.f ?? 'corps', sz = o.fixe ? o.s! : this.lisible(o); const ar = AR.test(s); const taille = ar && f === 'logo' ? sz * 1.35 : ar && f === 'titre' ? sz * 1.02 : sz; return { css: `${f === 'corps' ? (o.gras === false ? '500' : '600') : ar ? '700' : '400'} ${taille.toFixed(2)}px ${POLICE[f]}`, t: taille, ar }; }
  /** Taille demandée, jamais sous ce qui se lit : à bout de bras sur un téléphone, à trois mètres sur le grand écran. */
  lisible(o: TxtO) { const s = o.s ?? 16, t = o.f === 'titre'; if (o.f === 'logo') return s; return Math.max(s, this.W === 960 ? (t ? 22 : 18) : t ? 17 : 14); }
  mesure(s: string, o: TxtO) { const c = this.ctx; c.save(); c.font = this.police(o, s).css; const w = c.measureText(s).width; c.restore(); return w; }
  coupe(s: string, o: TxtO, m: number): string[] {
    const out: string[] = []; for (const par of s.split('\n')) { let l = ''; for (const mot of par.replace(/ (?=[?!:;»])/g, '\u00a0').replace(/« /g, '«\u00a0').split(' ')) { const e = l ? l + ' ' + mot : mot; if (l && this.mesure(e, o) > m) { out.push(l); l = mot; } else l = e; } out.push(l); } return out;
  }
  /** Écrit un texte. Renvoie la hauteur occupée. `m` : largeur maxi, `l` : lignes maxi (le texte rétrécit s'il le faut). */
  txt(t: T3 | string, x: number, y: number, o: TxtO = {}): number {
    const s = this.L(t); if (!s) return 0; const s0 = this.lisible(o); let q: TxtO = { ...o, s: s0, fixe: true }, ls = [s];
    if (o.m) { for (let i = 0; i < 7; i++) { ls = this.coupe(s, q, o.m); const large = Math.max(...ls.map(v => this.mesure(v, q))); if (ls.length <= (o.l ?? 99) && large <= o.m * 1.01) break; if (i === 6) break; q = { ...q, s: (q.s ?? 16) * 0.89 }; } if (o.l && ls.length > o.l) ls = ls.slice(0, o.l); }
    const sz = q.s ?? 16, lh = (o.lh ?? (o.f === 'logo' ? 1.5 : o.f === 'titre' ? 0.95 : 1.25)) * sz; const h = ls.length * lh; let yy = o.v === 'h' ? y : y - h / 2; void s0;
    for (const v of ls) { this.ligneTxt(v, x, yy + lh / 2, q); yy += lh; } return h;
  }
  private ligneTxt(s: string, x: number, y: number, o: TxtO) {
    if (!s) return; const k = this.k * (this.ech || 1), f = this.police(o, s), c = o.c ?? PAL.encre, ow = o.o ? (o.ow ?? Math.max(1.5, (o.s ?? 16) / 9)) * (f.ar ? 0.7 : 1) : 0;
    const cle = `${s}|${f.css}|${c}|${o.o ?? ''}|${ow}|${k.toFixed(3)}`; let cv = this.textes.get(cle);
    if (!cv) {
      const w = this.mesure(s, o), p = ow + 3, H = f.t * 1.7; cv = toile((w + p * 2) * k, H * k); const q = cv.getContext('2d')!; q.scale(k, k); q.font = f.css; q.textBaseline = 'middle'; q.textAlign = 'left'; (q as any).direction = f.ar ? 'rtl' : 'ltr'; if (f.ar) q.textAlign = 'right';
      const X = f.ar ? p + w : p, Y = H / 2 + (f.ar ? 0 : o.f === 'logo' ? f.t * 0.06 : 0);
      if (o.o) { q.fillStyle = o.o; if ((o.f ?? 'corps') === 'corps') { q.strokeStyle = o.o; q.lineWidth = ow * 2; q.lineJoin = 'round'; q.strokeText(s, X, Y); } else { for (const [a, b] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1], ...(o.f === 'logo' ? [] : [[0, 1.9], [1, 1.9], [-1, 1.9]])]) q.fillText(s, X + a * ow, Y + b * ow); } }
      q.fillStyle = c; q.fillText(s, X, Y); (cv as any).lw = w; (cv as any).p = p; (cv as any).H = H; this.textes.set(cle, cv); if (this.textes.size > 500) { const it = this.textes.keys(); for (let i = 0; i < 120; i++) this.textes.delete(it.next().value!); }
    } else { this.textes.delete(cle); this.textes.set(cle, cv); }
    const w = (cv as any).lw, p = (cv as any).p, al = o.al ?? 'c', X = al === 'c' ? x - w / 2 : al === 'r' ? x - w : x; const a = this.ctx.globalAlpha; if (o.a !== undefined) this.ctx.globalAlpha = a * o.a;
    this.ctx.drawImage(cv, X - p, y - (cv as any).H / 2, cv.width / k, cv.height / k); this.ctx.globalAlpha = a;
  }
  ech = 1;
  logo(t: T3 | string, x: number, y: number, s: number, o: { c?: string; om?: string; m?: number; l?: number } = {}) { const e = Math.max(1.5, s / 13); this.txt(t, x, y + s * 0.24, { f: 'logo', s, c: o.om ?? PAL.sarcelle, o: PAL.encre, m: o.m, l: o.l ?? 1, ow: e }); return this.txt(t, x, y, { f: 'logo', s, c: o.c ?? PAL.creme, o: PAL.encre, m: o.m, l: o.l ?? 1, ow: e }); }
  titre(t: T3 | string, x: number, y: number, s = 30, o: TxtO = {}) { return this.txt(t, x, y, { f: 'titre', s, c: PAL.creme, o: PAL.encre, ...o }); }

  // ───────── images ─────────
  taille(n: string) { const p = this.pos[n]; return p ? { w: p[2], h: p[3] } : { w: 16, h: 16 }; }
  /** Sprite, ancré au centre. s : unités par pixel d'origine. */
  sp(n: string, x: number, y: number, o: { s?: number; r?: number; flip?: boolean; flipY?: boolean; a?: number; bas?: boolean; sx?: number; sy?: number } = {}) {
    const p = this.pos[n]; if (!p) return; const s = o.s ?? 2, w = p[2] * s, h = p[3] * s, c = this.ctx; c.save(); if (o.a !== undefined) c.globalAlpha *= o.a; c.translate(x, o.bas ? y - h / 2 : y); if (o.r) c.rotate(o.r); if (o.flip || o.flipY || o.sx || o.sy) c.scale((o.flip ? -1 : 1) * (o.sx ?? 1), (o.flipY ? -1 : 1) * (o.sy ?? 1));
    c.drawImage(this.atlas, p[0], p[1], p[2], p[3], -w / 2, -h / 2, w, h); c.restore();
  }
  img(cv: CanvasImageSource, x: number, y: number, w: number, h: number) { this.ctx.imageSmoothingEnabled = false; this.ctx.drawImage(cv, x, y, w, h); }
  pixels(l: string[], x: number, y: number, s: number, pal = PALETTE) { l.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = pal[r[i]]; if (c) this.rect(x + i * s, y + j * s, s + 0.2, s + 0.2, c); } }); }
  /** Image d'un dessin de l'atelier (24×24). */
  atelier(px: string, c?: number): HTMLCanvasElement {
    const k = 'at' + c + px; let cv = this.fonds.get(k); if (cv) return cv; cv = toile(24, 24); const q = cv.getContext('2d')!; for (let i = 0; i < 576; i++) { const col = PALETTE[px[i]]; if (col) { q.fillStyle = col; q.fillRect(i % 24, Math.floor(i / 24), 1, 1); } } this.fonds.set(k, cv); return cv;
  }
  private pixelsDe(n: string) { const p = this.pos[n], cv = toile(p[2], p[3]), q = cv.getContext('2d')!; q.imageSmoothingEnabled = false; q.drawImage(this.atlas, p[0], p[1], p[2], p[3], 0, 0, p[2], p[3]); return { cv, q, d: q.getImageData(0, 0, p[2], p[3]) }; }
  /** Un sprite recoloré : remplace des couleurs exactes par d'autres. */
  recolore(n: string, cle: string, map: Record<string, string>): HTMLCanvasElement {
    const k = 're' + n + cle; let cv = this.persos.get(k); if (cv) return cv; const a = this.pixelsDe(n), d = a.d.data, M: Record<number, number[]> = {}; for (const [f, t] of Object.entries(map)) M[parseInt(f.slice(1), 16)] = [1, 3, 5].map(i => parseInt(t.slice(i, i + 2), 16));
    for (let i = 0; i < d.length; i += 4) { const r = M[(d[i] << 16) | (d[i + 1] << 8) | d[i + 2]]; if (r && d[i + 3]) { d[i] = r[0]; d[i + 1] = r[1]; d[i + 2] = r[2]; } } a.q.putImageData(a.d, 0, 0); this.persos.set(k, a.cv); return a.cv;
  }
  /** Le personnage-téléphone d'un joueur. */
  perso(c: number, x: number, y: number, o: { s?: number; face?: string; pose?: number; ch?: number; cq?: number; da?: number; t?: number; danse?: boolean; flip?: boolean; a?: number } = {}) {
    const s = o.s ?? 2, t = (o.t ?? this.t) / 1000, face = o.face ?? 'content'; let pose = o.pose ?? c % 8, dy = 0, r = 0, flip = !!o.flip, dx = 0;
    if (o.danse && !this.calme) { const b = t * 2.07 * 2, d = o.da ?? 0; if (d === 0) { r = Math.sin(b * Math.PI) * 0.12; dy = -Math.abs(Math.sin(b * Math.PI)) * 4; } else if (d === 1) dy = -Math.abs(Math.sin(b * Math.PI)) * 16; else if (d === 2) { flip = Math.floor(b) % 2 === 0; dy = -Math.abs(Math.sin(b * Math.PI)) * 5; } else if (d === 3) pose = [0, 3, 1, 5][Math.floor(b * 2) % 4]; else { dx = Math.sin(b) * 12; r = Math.cos(b) * 0.1; } } else if (!this.calme) dy = Math.sin(t * 3 + c) * 1.2;
    const cv = this.corps(c, pose, face, o.cq ?? 0), q = this.ctx; q.save(); if (o.a !== undefined) q.globalAlpha *= o.a; q.translate(x + dx * s / 2, y + dy * s / 2); q.rotate(r); if (flip) q.scale(-1, 1); q.drawImage(cv, -cv.width * s / 2, -cv.height * s, cv.width * s, cv.height * s);
    const ch = CHAPEAUX[o.ch ?? 0]; if (ch?.length) { const top = (cv as any).top, mx = (cv as any).mx; this.pixels(ch, (mx - cv.width / 2 - 6.5) * s, -cv.height * s + (top - ch.length + 2) * s, s); } q.restore();
  }
  private corps(c: number, pose: number, face: string, cq: number) {
    const k = `${c}|${pose}|${face}|${cq}`; let cv = this.persos.get(k); if (cv) return cv; const src = pose % 8, a = this.pixelsDe('pl_' + src), d = a.d.data, w = a.cv.width, S = COULEURS[src], C = COULEURS[c];
    // teintes d'origine du sprite (le bleu du GDD a été éclairci pour les joueurs)
    const S3 = src === 5 ? ['6a86e0', '2b3a8c', '141a4a'] : src === 7 ? ['c49cf0', '8a4ad0', '5a2a8a'] : [S.light, S.mid, S.dark].map(z => z.slice(1)); const hx = (z: string) => [0, 2, 4].map(i => parseInt(z.slice(i, i + 2), 16)); const from = S3.map(z => parseInt(z, 16)), to = [C.light, C.mid, C.dark].map(z => hx(z.slice(1)));
    let x0 = 99, x1 = 0, y0 = 99, y1 = 0; const EC = 0x1b1a3a;
    const pieds = a.cv.height - 9;
    for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const v = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2], X = (i / 4) % w, Y = Math.floor(i / 4 / w); if (v === EC) { x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); } let z = from.indexOf(v); if (Y >= pieds && src === 1) z = -1; if (Y >= pieds && src !== 1) z = -1; if (z >= 0) { let p = to[z]; if (z === 1 && cq) { const m = [0, (X + Y) % 4 < 2, X % 3 === 0 && Y % 3 === 0, (X * 7 + Y * 5) % 11 < 2, true, true][cq]; if (m) p = cq === 4 ? hx('ffd24a') : cq === 5 ? hx(['e5484d', 'f5843d', 'f5b83d', '5fbf45', '1fa59a', '3f55c0', '8a4ad0'][Math.floor(Y / 4) % 7]) : hx('fff1d6'); } d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; } }
    a.q.putImageData(a.d, 0, 0); const q = a.q, R = (X: number, Y: number, W: number, H: number, col: string) => { q.fillStyle = col; q.fillRect(X, Y, W, H); };
    R(x0, y0, x1 - x0 + 1, y1 - y0 + 1, '#1b1a3a'); R(x0, y0, 7, 3, '#4a4a80'); R(x0, y0 + 3, 5, 2, '#4a4a80'); R(x0, y0 + 5, 2, 2, '#4a4a80');
    const m = Math.floor((x0 + x1 + 1) / 2), e = y0 + 7, B = '#ffffff', N = '#1b1a3a', O = (X: number, col = B) => R(X, e, 5, 6, col);
    if (face === 'ko') { for (const X of [m - 7, m + 2]) { R(X, e, 2, 2, B); R(X + 3, e, 2, 2, B); R(X + 1, e + 2, 3, 2, B); R(X, e + 4, 2, 2, B); R(X + 3, e + 4, 2, 2, B); } R(m - 3, e + 10, 6, 1, B); R(m - 4, e + 11, 2, 1, B); R(m + 2, e + 11, 2, 1, B); }
    else if (face === 'fache') { O(m - 6); O(m + 2); R(m - 4, e + 2, 2, 3, N); R(m + 3, e + 2, 2, 3, N); R(m - 7, e - 2, 3, 2, '#e5484d'); R(m - 5, e - 1, 3, 2, '#e5484d'); R(m + 4, e - 2, 3, 2, '#e5484d'); R(m + 2, e - 1, 3, 2, '#e5484d'); R(m - 4, e + 10, 8, 3, B); }
    else if (face === 'surpris') { O(m - 6); O(m + 2); R(m - 4, e + 2, 2, 2, N); R(m + 4, e + 2, 2, 2, N); R(m - 2, e + 9, 4, 5, '#ff7a8a'); }
    else if (face === 'dort') { R(m - 6, e + 3, 5, 1, B); R(m + 2, e + 3, 5, 1, B); R(m - 1, e + 9, 3, 2, '#ff7a8a'); R(m + 4, e - 2, 3, 1, '#8ff0d4'); R(m + 5, e - 1, 1, 1, '#8ff0d4'); R(m + 4, e, 3, 1, '#8ff0d4'); }
    else if (face === 'malin') { R(m - 6, e + 2, 5, 3, B); R(m + 2, e + 2, 5, 3, B); R(m - 3, e + 2, 2, 3, N); R(m + 5, e + 2, 2, 3, N); R(m - 2, e + 9, 6, 1, B); R(m + 3, e + 8, 2, 1, B); }
    else if (face === 'triste') { O(m - 6); O(m + 2); R(m - 4, e + 3, 2, 3, N); R(m + 3, e + 3, 2, 3, N); R(m - 3, e + 10, 6, 1, B); R(m - 4, e + 11, 1, 1, B); R(m + 3, e + 11, 1, 1, B); R(m + 7, e + 6, 2, 3, '#6ad0f4'); }
    else if (face === 'joie') { for (const X of [m - 7, m + 2]) { R(X, e + 3, 1, 2, B); R(X + 1, e + 1, 1, 2, B); R(X + 2, e, 2, 1, B); R(X + 4, e + 1, 1, 2, B); R(X + 5, e + 3, 1, 2, B); } R(m - 4, e + 8, 8, 2, '#ff7a8a'); R(m - 3, e + 10, 6, 2, '#ff7a8a'); R(m - 4, e + 8, 8, 1, B); }
    else { O(m - 6); O(m + 2); R(m - 4, e + 1, 2, 4, N); R(m + 4, e + 1, 2, 4, N); R(m - 4, e + 9, 8, 2, '#ff7a8a'); R(m - 2, e + 11, 4, 1, '#ff7a8a'); }
    (a.cv as any).top = Math.max(0, y0 - 5); (a.cv as any).mx = (x0 + x1 + 1) / 2; this.persos.set(k, a.cv); return a.cv;
  }
  /** Les animateurs. Ils respirent, et leur bouche bouge quand ils parlent. */
  hote(n: 'tonton' | 'mamie' | 'fax' | 'bip', x: number, y: number, o: { s?: number; parle?: boolean; antenne?: number; moustache?: number; hum?: string } = {}) {
    const s = o.s ?? 2, t = this.t / 1000, b = this.calme ? 0 : Math.sin(t * 2.6) * 0.012, dy = o.parle && !this.calme ? -Math.abs(Math.sin(t * 9)) * 2 * s : 0, r = n === 'bip' && o.parle && !this.calme ? Math.sin(t * 40) * 0.05 : 0, q = this.ctx, z = this.taille('h_' + n);
    q.save(); q.translate(x, y); q.scale(1 - b, 1 + b); q.rotate(r); this.sp('h_' + n, 0, dy, { s, bas: true });
    if (n === 'tonton') {
      const X = (a: number) => (a - z.w / 2) * s, Y = (a: number) => (a - z.h) * s + dy, R = (a: number, c: number, w: number, h: number, col: string) => this.rect(X(a), Y(c), w * s, h * s, col); const ou = o.parle && Math.floor(t * 9) % 2 === 0;
      if (Math.floor(t * 10) % 37 === 0 && !this.calme) { R(15, 36, 12, 13, '#163a5a'); R(32, 36, 12, 13, '#163a5a'); R(15, 42, 12, 2, '#ffffff'); R(32, 42, 12, 2, '#ffffff'); }
      if (ou) { R(25, 56, 8, 4, '#8e1f2c'); R(25, 56, 8, 1, '#ffffff'); }
      const mo = o.moustache ?? 0; if (mo === 1) { R(17, 48, 23, 7, '#163a5a'); R(20, 52, 18, 1, '#3a2450'); R(19, 51, 2, 1, '#3a2450'); R(37, 51, 2, 1, '#3a2450'); } else if (mo === 2) { R(14, 47, 3, 3, '#3a2450'); R(13, 45, 2, 3, '#3a2450'); R(40, 47, 3, 3, '#3a2450'); R(42, 45, 2, 3, '#3a2450'); } else if (mo === 3) { R(18, 52, 22, 3, '#3a2450'); R(20, 60, 18, 3, '#3a2450'); R(24, 63, 10, 2, '#3a2450'); R(18, 55, 4, 6, '#3a2450'); R(36, 55, 4, 6, '#3a2450'); }
      const an = o.antenne ?? 0; if (an === 1) { this.anneau(X(21.5), Y(4), 5 * s, '#ffd24a', 1.5 * s); this.anneau(X(52), Y(4), 5 * s, '#ffd24a', 1.5 * s); } else if (an === 2) { this.etoile(X(21.5), Y(4), 7 * s, '#ffd24a'); this.etoile(X(52), Y(4), 7 * s, '#ffd24a'); } else if (an === 3) { this.sp('tr_parabole', X(21), Y(2), { s: s * 0.6 }); this.sp('tr_parabole', X(52), Y(2), { s: s * 0.6, flip: true }); }
    }
    q.restore();
  }

  // ───────── décors ─────────
  /** Décor fixe : dessiné une fois en petit, puis agrandi sans lissage. */
  fond(cle: string, w: number, h: number, px: number, f: (q: Ctx, w: number, h: number) => void, x = this.X0, y = this.Y0) {
    const W = Math.ceil(w / px), H = Math.ceil(h / px), k = `${cle}|${W}|${H}${this.teinte >= 0 ? '|t' + this.teinte : ''}`; let cv = this.fonds.get(k); if (!cv) { cv = toile(W, H); f(cv.getContext('2d')!, W, H); if (this.teinte >= 0) teint(cv.getContext('2d')!, W, H, this.teinte); this.fonds.set(k, cv); if (this.fonds.size > 60) this.fonds.delete(this.fonds.keys().next().value!); } this.ctx.imageSmoothingEnabled = false; this.ctx.drawImage(cv, x, y, W * px, H * px);
  }
  /** Couleur du joueur dans laquelle les décors sont repeints, ou -1. */
  teinte = -1;
  /** Rayons du plateau télé. */
  rayons(c1: string, c2: string, cx = 0.5, cy = 0.55, sol?: string) {
    this.fond(`ray${c1}${c2}${cx}${cy}${sol}`, this.XW, this.YH, 2, (q, W, H) => {
      const X = W * cx, Y = H * cy, n = 24; q.fillStyle = c1; q.fillRect(0, 0, W, H); q.fillStyle = c2;
      for (let y = 0; y < H; y++) { let d = -1; for (let x = 0; x <= W; x++) { const s = x < W && Math.floor((Math.atan2(y - Y, x - X) / Math.PI + 1) * n / 2) % 2 === 0; if (s && d < 0) d = x; if (!s && d >= 0) { q.fillRect(d, y, x - d, 1); d = -1; } } }
      if (sol) { const R = W * 1.1, yc = H * 0.8 + R; const [a, b] = sol.split(','); q.fillStyle = PAL.encre; for (let x = 0; x < W; x++) { const yy = Math.round(yc - Math.sqrt(Math.max(0, R * R - (x - W / 2) ** 2))); q.fillStyle = PAL.encre; q.fillRect(x, yy, 1, 1); q.fillStyle = b; q.fillRect(x, yy + 1, 1, 5); q.fillStyle = a; q.fillRect(x, yy + 6, 1, H); } }
    });
  }
  /** Fond d'un téléphone en mode Table : la couleur du propriétaire et son motif. */
  fondJoueur(c: number, sombre = 0) {
    const C = COULEURS[c]; this.fond('j' + c, this.XW, this.YH, 2, (q, W, H) => {
      q.fillStyle = C.mid; q.fillRect(0, 0, W, H); const [r, g, b] = [1, 3, 5].map(i => parseInt(C.mid.slice(i, i + 2), 16)); q.fillStyle = `rgb(${r * 0.87 | 0},${g * 0.87 | 0},${b * 0.87 | 0})`; const p = 22;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x % p - p / 2, v = y % p - p / 2, a = Math.abs(u), e = Math.abs(v), w = Math.floor(x / p) + Math.floor(y / p); let on = false; switch (C.motif) { case 'rayures': on = (x + y) % 24 < 11; break; case 'points': on = (w % 2 === 0) && u * u + v * v < 42; break; case 'carreaux': on = w % 2 === 0; break; case 'vagues': on = (y + Math.round(Math.sin(x / 7) * 4) + 400) % 18 < 8; break; case 'coeurs': on = w % 2 === 0 && ((a - 3) ** 2 + (v + 2) ** 2 < 14 || (v >= -2 && v < 7 && a < 7 - (v + 2) * 0.85)); break; case 'etoiles': on = w % 2 === 0 && ((a < 1.6 && e < 8) || (e < 1.6 && a < 8) || a + e < 5); break; case 'triangles': on = w % 2 === 0 && v > -7 && v < 7 && a < (v + 7) * 0.6; break; case 'croix': on = w % 2 === 0 && ((a < 2.5 && e < 8) || (e < 2.5 && a < 8)); break; } if (on) q.fillRect(x, y, 1, 1); }
    }); if (sombre) this.plein(PAL.encre, sombre);
  }
  /** Bord à la couleur et au motif du propriétaire : on reconnaît son téléphone de loin et à l'envers. */
  bordJoueur(c: number, e = 12) { const t = this.teinte; this.teinte = -1; const q = this.ctx; q.save(); q.beginPath(); q.rect(this.X0, this.Y0, this.XW, this.YH); q.rect(this.X0 + e, this.Y0 + e, this.XW - 2 * e, this.YH - 2 * e); q.clip('evenodd'); this.fondJoueur(c); q.restore(); this.cadreR(this.X0 + e, this.Y0 + e, this.XW - 2 * e, this.YH - 2 * e, PAL.encre, 2); this.teinte = t; }
  bois() { this.fond('bois', this.XW, this.YH, 2, (q, W, H) => { q.fillStyle = '#8a5230'; q.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 30) { q.fillStyle = '#6a3820'; q.fillRect(0, y, W, 2); q.fillStyle = '#9c6238'; for (let i = 0; i < W / 60; i++) q.fillRect((i * 97 + y * 53) % W, y + 8 + (i * 7 + y) % 16, 9 + (i * 5) % 9, 1); } }); }
  nuitEtoilee(c1 = '#17103a', c2 = '#2a1a5a') { this.fond('nuit' + c1 + c2, this.XW, this.YH, 2, (q, W, H) => { q.fillStyle = c1; q.fillRect(0, 0, W, H); q.fillStyle = c2; for (let y = 0; y < H; y++) for (let x = (y % 2); x < W; x += 2) if (Math.sin(x / 37) + Math.cos(y / 29 + x / 60) > 0.75) q.fillRect(x, y, 1, 1); for (let i = 0; i < W * H / 900; i++) { q.fillStyle = ['#ffffff', '#a6ecff', '#ffb8dc'][i % 3]; q.fillRect(hz(i) % W, (i * 104729 + 31) % H, 1, 1); } }); }
  rideau(y = this.Y0) { const w = this.taille('curtain').w * 2; for (let x = this.X0; x < this.X0 + this.XW; x += w) this.sp('curtain', x + w / 2, y + 10, { s: 2 }); }

  // ───────── touches ─────────
  /** Déclare une zone tactile. Redéclarée à chaque image. */
  zone(id: string, x: number, y: number, w: number, h: number, cb?: (e: PtrE) => void, plus: Partial<Zone> = {}) { const m = this.ctx.getTransform ? this.ctx.getTransform() : ({ a: this.k, d: this.k, e: 0, f: 0 } as any); const p = (X: number, Y: number) => [m.a * X + (m.c || 0) * Y + m.e, (m.b || 0) * X + m.d * Y + m.f]; const [x0, y0] = p(x, y), [x1, y1] = p(x + w, y + h); this.zones.push({ id, x: Math.min(x0, x1), y: Math.min(y0, y1), w: Math.abs(x1 - x0), h: Math.abs(y1 - y0), cb, m: { a: m.a, b: m.b || 0, c: m.c || 0, d: m.d, e: m.e, f: m.f }, ...plus }); return this.enfonce.has(id); }
  /** Cible de jeu : le contact part aussitôt au serveur, avec son heure. */
  cible(id: string, x: number, y: number, w: number, h: number, gl = false) { return this.zone(id, x, y, w, h, undefined, { jeu: true, gl }); }
  /** Un vrai gros bouton, qui s'enfonce. */
  bouton(id: string, x: number, y: number, w: number, h: number, t: T3 | string, o: { c?: string; f?: string; cl?: string; s?: number; ic?: string; off?: boolean; sel?: boolean; tc?: string; sub?: T3 | string; is?: number; motif?: number } = {}, cb?: (e: PtrE) => void) {
    const on = !o.off && (this.zone(id, x, y, w, h, o.off ? undefined : cb)), dy = on || o.sel ? 3 : 0, c = o.off ? '#8a86a8' : o.c ?? PAL.rideau, f = o.off ? '#5a5678' : o.f ?? fonce(c);
    this.boite(x, y + 4, w, h, f, { n: 6 }); this.boite(x, y + dy, w, h, c, { n: 6, clair: o.cl ?? eclaire(c), trait: null }); if (o.sel) this.cadreSel(x, y + dy, w, h);
    const s0 = o.s ?? Math.min(26, h * 0.5), txt = this.L(t), iw = o.ic ? Math.min(h * 0.8, w * 0.24, this.taille(o.ic).w * (o.is ?? 1.5)) : o.motif !== undefined ? h * 0.5 : 0, cx = x + w / 2, cy = y + dy + h / 2;
    const m = w - 16 - iw - (iw ? 6 : 0), long = !!txt && !o.sub && h > 32 && h <= 50 && txt.includes(' ') && this.mesure(txt, { f: 'titre', s: s0 }) > m * 1.2, s = long ? Math.min(s0, h * 0.42) : s0;   // deux petites lignes se lisent mieux qu'une minuscule
    if (txt) { const tw = Math.min(m, this.mesure(txt, { f: 'titre', s })), tx = cx + (iw ? (iw + 6) / 2 * (this.rtl ? -1 : 1) : 0); this.txt(txt, tx, cy - (o.sub ? h * 0.13 : 0), { f: 'titre', s, c: o.tc ?? '#ffffff', o: PAL.encre, m, l: h > 50 || long ? 2 : 1, ...(long ? { lh: 0.9 } : {}) }); if (o.sub) this.txt(o.sub, tx, cy + h * 0.26, { s: 15, c: '#ffffff', m: m + 4, l: 1 }); if (iw) { const ix = tx - (tw / 2 + 6 + iw / 2) * (this.rtl ? -1 : 1); if (o.ic) this.sp(o.ic, ix, cy, { s: iw / this.taille(o.ic).w }); else this.motif(ix, cy, iw / 2.2, o.motif!); } } else if (o.ic) this.sp(o.ic, cx, cy, { s: Math.min((h - 10) / this.taille(o.ic).h, (w - 10) / this.taille(o.ic).w, o.is ?? 9) });
    return on;
  }
  cadreSel(x: number, y: number, w: number, h: number) { const e = 3; this.rect(x + 4, y - e, w - 8, e, '#ffffff'); this.rect(x + 4, y + h, w - 8, e, '#ffffff'); this.rect(x - e, y + 4, e, h - 8, '#ffffff'); this.rect(x + w, y + 4, e, h - 8, '#ffffff'); }
}
const mel = (c: string, t: number, k: number) => { const p = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return '#' + p.map(v => Math.round(v + (t - v) * k).toString(16).padStart(2, '0')).join(''); };
export const fonce = (c: string, k = 0.42) => mel(c, 16, k), eclaire = (c: string, k = 0.4) => mel(c, 255, k);

/** Éclats, textes qui s'envolent, flashs. Chaque téléphone a les siens. */
export class Effets {
  p: { x: number; y: number; vx: number; vy: number; t: number; d: number; c: string; s: number }[] = []; m: { x: number; y: number; t: number; s: T3 | string; c: string }[] = []; fl: { c: string; t: number } | null = null; sec = 0; secT = 0;
  ajoute(f: Fx, t: number) {
    if (f.eclat) { const n = f.eclat.n ?? 14; for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = 60 + Math.random() * 220; this.p.push({ x: f.eclat.x, y: f.eclat.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, t, d: 400 + Math.random() * 350, c: Math.random() < 0.3 ? '#ffffff' : f.eclat.c ?? '#ffd24a', s: 4 + Math.floor(Math.random() * 2) * 2 }); } if (this.p.length > 300) this.p.splice(0, this.p.length - 300); }
    if (f.pop) { let y = f.pop.y; while (this.m.some(q => t < q.t + 700 && Math.abs(q.x - f.pop.x) < 90 && Math.abs(q.y - y) < 24)) y -= 26; f.pop = { ...f.pop, y }; } if (f.pop) this.m.push({ x: f.pop.x, y: Math.max(40, f.pop.y), t, s: f.pop.t, c: f.pop.c ?? '#ffffff' }); if (f.flash) this.fl = { c: f.flash, t }; if (f.secousse) { this.sec = f.secousse; this.secT = t; }
  }
  confettis(g: G, n = 60) { for (let i = 0; i < n; i++) this.p.push({ x: g.X0 + Math.random() * g.XW, y: g.Y0 - 20 - Math.random() * 200, vx: (Math.random() - 0.5) * 60, vy: 60 + Math.random() * 120, t: g.t, d: 2600 + Math.random() * 1500, c: ['#e5484d', '#f5b83d', '#1fa59a', '#ef5fa7', '#5fbf45', '#3f55c0', '#ffffff'][i % 7], s: 6 }); }
  secousse(g: G) { const q = Math.max(0, Math.min(1, 1 - (g.t - this.secT) / 300)) * this.sec; if (q > 0 && !g.calme) g.ctx.translate((Math.random() - 0.5) * q, (Math.random() - 0.5) * q); }
  dessine(g: G) {
    const dt = Math.min(50, g.dt) / 1000; this.p = this.p.filter(q => g.t < q.t + q.d); for (const q of this.p) { q.x += q.vx * dt; q.y += q.vy * dt; if (q.d < 1000) q.vy += 520 * dt; const a = Math.min(1, (q.t + q.d - g.t) / 200); g.rect(Math.round(q.x / 2) * 2 - q.s / 2, Math.round(q.y / 2) * 2 - q.s / 2, q.s, q.s, q.c, a); }
    this.m = this.m.filter(q => g.t < q.t + 950); for (const q of this.m) { const u = (g.t - q.t) / 950, e = 1 - (1 - u) ** 3; g.txt(q.s, Math.max(50, Math.min(g.W - 50, q.x)), q.y - e * 46, { f: 'titre', s: 34, c: q.c, o: PAL.encre, a: u > 0.7 ? (1 - u) / 0.3 : 1 }); }
    if (this.fl) { const u = (g.t - this.fl.t) / 260; if (u >= 1) this.fl = null; else g.plein(this.fl.c, (1 - u) * 0.55); }
  }
}

/** Hasard fixe : des détails semés sans rayures. */
export const hz = (i: number) => { let h = Math.imul(i + 1, 2654435761); h = Math.imul(h ^ (h >>> 15), 2246822519); return (h ^ (h >>> 13)) >>> 0; };

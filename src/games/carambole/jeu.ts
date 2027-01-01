import { Jeu, type Env } from '../../server/jeu.ts';
import type { Pad, T3 } from '../../shared/types.ts';
export const POUVOIRS: Record<string, { nom: T3; txt: T3; ic: string }> = {
  lourd: { nom: ['Lourd', 'Heavy', 'ثقيل'], txt: ['Trois fois plus lourd ce tour', 'Three times heavier this turn', 'أثقل ثلاث مرات هذا الدور'], ic: 'pw_lourd' }, bouclier: { nom: ['Bouclier', 'Shield', 'درع'], txt: ['Le bord et le trou te renvoient', 'The edge and the hole bounce you back', 'الحافة والثقب يردانك'], ic: 'pw_bouclier' }, fantome: { nom: ['Fantôme', 'Ghost', 'شبح'], txt: ['Tu traverses les autres', 'You pass through others', 'تعبر من خلال الآخرين'], ic: 'pw_fantome' }, comete: { nom: ['Comète', 'Comet', 'مذنب'], txt: ['Un tir bien plus rapide', 'A much faster shot', 'رمية أسرع بكثير'], ic: 'pw_comete' },
  ancre: { nom: ['Ancre', 'Anchor', 'مرساة'], txt: ['Personne ne te pousse', 'Nobody can push you', 'لا أحد يستطيع دفعك'], ic: 'pw_ancre' }, bombe: { nom: ['Bombe', 'Bomb', 'قنبلة'], txt: ['Le premier choc explose', 'Your first hit explodes', 'أول اصطدام ينفجر'], ic: 'pw_bombe' }, inversion: { nom: ['Inversion', 'Reversal', 'عكس'], txt: ['Le trou repousse tout le monde', 'The hole pushes everyone away', 'الثقب يدفع الجميع بعيدا'], ic: 'pw_inversion' }, leurre: { nom: ['Leurre', 'Decoy', 'خدعة'], txt: ['Laisse un caillou sur ta place', 'Leaves a rock in your spot', 'اترك صخرة مكانك'], ic: 'pw_leurre' },
};
interface Pl { i: number; x: number; y: number; vx: number; vy: number; vise: { x: number; y: number }; mort: number; pv: string; on: boolean; cible: number; choix: string[]; par: number; boum: boolean; leurreX?: number; leurreY?: number }
const R = 100, r0 = 8, VMAX = 150, T = { choix: 9000, vise: 7000, bilan: 1700, manche: 3200 };
/** Carambole : viser en secret, tirer tous ensemble, rester en orbite. Règles du GDD 2. */
export class CaramboleJeu extends Jeu {
  p: Pl[] = []; ph: 'choix' | 'vise' | 'roule' | 'bilan' | 'manche' = 'choix'; t0 = 0; tour = 0; manche = 0; et: number[]; trou = 12; trous: [number, number, number][] = []; obst: [number, number, number, number][] = []; arene = 0; ordre: number[] = []; arenes: number[]; leurres: { x: number; y: number }[] = []; gagnant = -1; /** Arrêt sur image au gros choc. */ gel = 0; prets = new Set<number>();
  constructor(e: Env) { super('carambole', e); this.et = Array(this.n).fill(0); this.arenes = [0, ...this.rng.shuffle([1, 2, 3, 4, 5])]; this.secs = 180; }
  debut() { this.nouvelle(); }
  nouvelle() {
    this.arene = this.arenes[this.manche % 6]; this.tour = 0; this.ordre = []; this.leurres = []; const a0 = this.rng.r(0, 6.28); this.p = [...Array(this.n).keys()].map(i => { const a = a0 + i / this.n * Math.PI * 2; return { i, x: Math.cos(a) * 66, y: Math.sin(a) * 66, vx: 0, vy: 0, vise: { x: 0, y: 0 }, mort: this.hors[i] ? 1 : 0, pv: '', on: false, cible: -1, choix: this.rng.sample(Object.keys(POUVOIRS), 3), par: -1, boum: false }; });
    this.obst = this.arene === 2 ? [...Array(5).keys()].map(k => { const a = k / 5 * 6.283 + 0.3; return [Math.cos(a) * 42, Math.sin(a) * 42, 6, 1]; }) : this.arene === 3 ? [[-50, 0, 10, 2], [50, 0, 10, 2]] : this.arene === 4 ? [[-38, -30, 22, 3], [36, 34, 24, 3]] : []; this.maj(); this.va('choix');
  }
  maj() { const r = 12 + this.tour * 6; this.trou = r; this.trous = this.arene === 1 ? [[-36, 0, r * 0.72], [36, 0, r * 0.72]] : [[0, 0, r]]; if (this.arene === 2) this.obst = this.obst.filter(o => Math.hypot(o[0], o[1]) > r + 8); }
  va(p: typeof this.ph) { this.ph = p; this.t0 = this.gt; this.prets.clear(); }
  get viv() { return this.p.filter(p => !p.mort); }
  parti(i: number) { super.parti(i); if (this.p[i] && !this.p[i].mort) this.meurt(this.p[i]); }
  tick(dt: number) {
    const e = this.gt - this.t0, tous = this.actifs().every(i => this.prets.has(i)); if (this.ph === 'choix') { if (e > T.choix || this.p.every(p => p.mort || p.pv)) { this.p.forEach(p => { if (!p.pv) p.pv = p.choix[0]; }); this.va('vise'); } }
    else if (this.ph === 'vise') { if (e > T.vise || (tous && e > 1500)) this.tire(); }
    else if (this.ph === 'roule') { if (this.gt < this.gel) return; const k = 6; for (let i = 0; i < k; i++) this.pas(dt / 1000 / k, e); if (e > 700 && this.viv.every(p => Math.hypot(p.vx, p.vy) < 2.5) || e > 6000) this.finTour(); }
    else if (this.ph === 'bilan') { if (e > T.bilan) { if (this.viv.length <= 1) return this.finManche(); this.tour++; this.maj(); for (const p of this.viv) if (this.dansTrou(p)) this.meurt(p); if (this.viv.length <= 1) return this.finManche(); this.va('vise'); } }
    else if (e > T.manche) { this.manche++; if (Math.max(...this.et) >= 2 || this.gt > 125000 || this.manche >= 5) { this.et.forEach((x, i) => { this.score[i] += x * 20; }); return this.fin(); } this.nouvelle(); }
  }
  tire() {
    this.leurres = []; for (const p of this.p) { const k = VMAX * (p.on && p.pv === 'comete' ? 1.6 : 1); if (p.mort) { const a = this.ang(p.i); p.x = Math.cos(a) * 112; p.y = Math.sin(a) * 112; const l = Math.hypot(p.vise.x, p.vise.y); if (l > 0.1) { p.vx = p.vise.x * 110; p.vy = p.vise.y * 110; } else { p.vx = p.vy = 0; } } else { if (p.on && p.pv === 'leurre') this.leurres.push({ x: p.x, y: p.y }); p.vx = p.vise.x * k; p.vy = p.vise.y * k; } p.par = -1; p.boum = p.on && p.pv === 'bombe'; }
    this.fx('tous', { s: 'lance' }); this.va('roule');
  }
  ang(i: number) { return i / this.n * 6.283 + this.tour * 0.4; }
  actif(p: Pl, k: string) { return p.on && p.pv === k && !p.mort; }
  dansTrou(p: Pl) { return this.trous.some(([x, y, r]) => Math.hypot(p.x - x, p.y - y) < r); }
  meurt(p: Pl) { p.mort = this.gt || 1; p.vise = { x: 0, y: 0 }; this.ordre.push(p.i); this.score[p.i] += this.ordre.length - 1; if (p.par >= 0 && p.par !== p.i) this.score[p.par] += 1; this.fx('tous', { s: 'avale' }); this.fx('ecran', { secousse: 9, eclat: { x: 480 + p.x * 2.25, y: 290 + p.y * 2.25, c: this.coul(p.i).mid, n: 26 } }); this.fx(p.i, { flash: '#e5484d', vib: 250 }); }
  pas(dt: number, e: number) {
    const inv = this.p.some(p => this.actif(p, 'inversion')); const A = this.p.filter(p => !p.mort || Math.hypot(p.vx, p.vy) > 1);
    for (const p of A) {
      if (!p.mort) for (const [x, y, r] of this.trous) { const dx = x - p.x, dy = y - p.y, d = Math.max(8, Math.hypot(dx, dy)), f = (inv ? -1 : 1) * 260 * r / d / d * (this.arene === 5 ? 1 + Math.sin(e / 160) * 1.4 : 1); if (!this.actif(p, 'ancre')) { p.vx += dx / d * f * dt * 6; p.vy += dy / d * f * dt * 6; } }
      const gr = this.obst.some(o => o[3] === 3 && Math.hypot(p.x - o[0], p.y - o[1]) < o[2]) ? 3.4 : 1.15; const k = Math.exp(-gr * dt); p.vx *= k; p.vy *= k; p.x += p.vx * dt; p.y += p.vy * dt;
      for (const o of this.obst) { const dx = p.x - o[0], dy = p.y - o[1], d = Math.hypot(dx, dy); if (o[3] === 1 && d < o[2] + r0 && d > 0) { const nx = dx / d, ny = dy / d, v = p.vx * nx + p.vy * ny; if (v < 0) { p.vx -= 1.9 * v * nx; p.vy -= 1.9 * v * ny; this.choc(p, 0.5); } p.x = o[0] + nx * (o[2] + r0); p.y = o[1] + ny * (o[2] + r0); } else if (o[3] === 2 && d < o[2] && !(p as any).tp) { const q = this.obst.find(z => z !== o && z[3] === 2)!; p.x = q[0]; p.y = q[1]; (p as any).tp = this.gt; this.fx('ecran', { s: 'bulle' }); } }
      if ((p as any).tp && this.gt - (p as any).tp > 500) (p as any).tp = 0;
      if (p.mort) { if (Math.hypot(p.x, p.y) > 125) { p.vx = p.vy = 0; } continue; }
      if (this.actif(p, 'bouclier')) { const d = Math.hypot(p.x, p.y); if (d > R - r0 * 0.5) { const nx = p.x / d, ny = p.y / d, v = p.vx * nx + p.vy * ny; if (v > 0) { p.vx -= 2 * v * nx; p.vy -= 2 * v * ny; this.choc(p, 0.6); } } for (const [x, y, r] of this.trous) { const dx = p.x - x, dy = p.y - y, q = Math.hypot(dx, dy); if (q < r + 4) { const nx = dx / (q || 1), ny = dy / (q || 1), v = p.vx * nx + p.vy * ny; if (v < 0) { p.vx -= 2 * v * nx; p.vy -= 2 * v * ny; } p.x = x + nx * (r + 4); p.y = y + ny * (r + 4); } } }
      if (Math.hypot(p.x, p.y) > R || this.dansTrou(p)) this.meurt(p);
    }
    for (let a = 0; a < A.length; a++) for (let b = a + 1; b < A.length; b++) this.heurte(A[a], A[b]);
    for (const l of this.leurres) for (const p of A) { const dx = p.x - l.x, dy = p.y - l.y, d = Math.hypot(dx, dy); if (d < 14 && d > 0 && this.gt - this.t0 > 350) { const nx = dx / d, ny = dy / d, v = p.vx * nx + p.vy * ny; if (v < 0) { p.vx -= 1.9 * v * nx; p.vy -= 1.9 * v * ny; this.choc(p, 0.4); } } }
  }
  choc(p: Pl, f: number) { if (f > 0.25) this.fx('ecran', { s: 'choc', eclat: { x: 480 + p.x * 2.25, y: 290 + p.y * 2.25, c: '#ffffff', n: 6 } }); }
  heurte(a: Pl, b: Pl) {
    if (a.mort && b.mort || this.actif(a, 'fantome') || this.actif(b, 'fantome')) return; const ra = a.mort ? 3.4 : r0, rb = b.mort ? 3.4 : r0, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= ra + rb || d === 0) return;
    const nx = dx / d, ny = dy / d, M = (p: Pl) => (p.mort ? 0.25 : this.actif(p, 'ancre') ? 60 : this.actif(p, 'lourd') ? 3 : 1), ma = M(a), mb = M(b), v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; const over = ra + rb - d; a.x -= nx * over * mb / (ma + mb); a.y -= ny * over * mb / (ma + mb); b.x += nx * over * ma / (ma + mb); b.y += ny * over * ma / (ma + mb); if (v >= 0) return;
    const j = -1.95 * v / (1 / ma + 1 / mb); a.vx -= j * nx / ma; a.vy -= j * ny / ma; b.vx += j * nx / mb; b.vy += j * ny / mb; a.par = b.i; b.par = a.i; if (v < -95 && !a.mort && !b.mort && this.gt > this.gel + 400) { this.gel = this.gt + 85; this.fx('ecran', { secousse: 7 }); } this.choc({ ...a, x: a.x + nx * ra, y: a.y + ny * ra }, Math.abs(v) / 60);
    for (const [p, q] of [[a, b], [b, a]]) if (p.boum) { p.boum = false; for (const z of this.p) if (z !== p && !z.mort) { const X = z.x - p.x, Y = z.y - p.y, D = Math.hypot(X, Y) || 1; if (D < 46) { const f = (1 - D / 46) * 150 + 40; z.vx += X / D * f; z.vy += Y / D * f; z.par = p.i; } } void q; this.fx('ecran', { s: 'boum', secousse: 12, eclat: { x: 480 + p.x * 2.25, y: 290 + p.y * 2.25, c: '#ffa23c', n: 34 } }); }
  }
  finTour() { for (const p of this.p) { p.vx = p.vy = 0; if (p.on) { p.pv = ''; p.on = false; } } for (const p of this.p) if (!p.mort && p.cible >= 0) { const c = this.p[p.cible]; if (c.mort && c.mort >= this.t0) { p.pv = this.rng.pick(Object.keys(POUVOIRS)); this.fx(p.i, { s: 'or', vib: 60 }); this.score[p.i] += 1; } } this.p.forEach(p => { p.cible = -1; p.vise = { x: 0, y: 0 }; }); this.va('bilan'); }
  finManche() { const v = this.viv[0]; this.gagnant = v ? v.i : this.ordre.at(-1) ?? 0; this.et[this.gagnant]++; if (v) this.score[v.i] += this.n; this.fx('tous', { s: 'bravo' }); this.fx(this.gagnant, { s: 'victoire' }); this.va('manche'); }
  manette(i: number, m: any) {
    const p = this.p[i]; if (!p) return; if (m.c === 'pv' && this.ph === 'choix' && p.choix.includes(m.v)) { p.pv = m.v; return; } if (this.ph !== 'vise') return;
    if (typeof m.x === 'number' && typeof m.y === 'number') { const d = Math.hypot(m.x, m.y), k = d > 1 ? 1 / d : 1; if (isFinite(d)) p.vise = { x: m.x * k, y: m.y * k }; this.prets.delete(i); } else if (m.c === 'cible' && !p.mort) { const c = +m.v; if (this.p[c] && !this.p[c].mort && c !== i) p.cible = p.cible === c ? -1 : c; } else if (m.c === 'act') { if (m.v === 'pv' && p.pv && !p.mort) p.on = !p.on; if (m.v === 'ok') this.prets.add(i); }
  }
  private carte() { const a = this.ph === 'roule'; return { trous: this.trous, obst: this.obst, tour: this.tour + this.manche * 20, inv: a && this.p.some(p => this.actif(p, 'inversion')), pl: this.p.filter(p => !p.mort || this.ph === 'vise' || Math.hypot(p.vx, p.vy) > 1).map(p => { const g = p.mort && this.ph === 'vise' ? { x: Math.cos(this.ang(p.i)) * 106, y: Math.sin(this.ang(p.i)) * 106 } : p; return { i: p.i, c: this.j[p.i].c, x: Math.round(g.x * 10) / 10, y: Math.round(g.y * 10) / 10, nom: this.j[p.i].nom, m: p.mort ? 1 : 0, caillou: p.mort ? 1 : 0, v: a && Math.hypot(p.vx, p.vy) > 60 ? 1 : 0, ...(a && p.on ? { lourd: p.pv === 'lourd', ancre: p.pv === 'ancre', bouclier: p.pv === 'bouclier', fantome: p.pv === 'fantome' } : {}) }; }).concat(a ? this.leurres.map((l, k) => ({ i: 90 + k, c: 0, x: l.x, y: l.y, nom: '', m: 1, caillou: 1, v: 0 })) as any : []) }; }
  ecran() { return { ...this.carte(), ph: this.ph, t: this.t0, et: this.et, manche: this.manche, arene: this.arene, viv: this.p.map(p => (p.mort ? 0 : 1)), g: this.ph === 'manche' ? this.gagnant : -1, pr: this.prets.size, js: this.j.map(j => j.id) }; }
  pad(i: number): Pad {
    const p = this.p[i]; if (!p) return { blocs: [] }; if (this.ph === 'choix') return { titre: ['Choisis un pouvoir', 'Pick a power', 'اختر قدرة'], sous: ['Il sert une fois, quand tu veux.', 'Use it once, whenever you want.', 'تستعملها مرة واحدة متى شئت.'], fin: this.t0 + T.choix, blocs: [{ k: 'choisir', id: 'pv', sel: p.pv || null, cols: 1, opts: p.choix.map(k => ({ id: k, t: POUVOIRS[k].nom, sub: POUVOIRS[k].txt, ic: POUVOIRS[k].ic })) }] };
    if (this.ph !== 'vise') return { titre: this.ph === 'roule' ? ['Ça part !', 'Here we go!', 'انطلقنا!'] : p.mort ? ['Tu es un caillou. Gêne-les.', 'You’re a pebble. Annoy them.', 'أنت حصاة. أزعجهم.'] : ['Toujours en orbite', 'Still in orbit', 'ما زلت في المدار'], blocs: [] };
    const o = this.p.filter(q => !q.mort && q.i !== i), B: any[] = [{ k: 'fronde', vue: { ...this.carte(), moi: i } }], act: any[] = []; if (p.pv && !p.mort) act.push({ id: 'pv', t: POUVOIRS[p.pv].nom, ic: POUVOIRS[p.pv].ic }); act.push({ id: 'ok', t: ['Prêt', 'Ready', 'جاهز'] }); B.push({ k: 'choisir', id: 'act', cols: act.length, sel: [p.on ? 'pv' : '', this.prets.has(i) ? 'ok' : ''].filter(Boolean).join(), multi: true, opts: act }); if (!p.mort && o.length > 1) B.push({ k: 'choisir', id: 'cible', cols: o.length, sel: p.cible >= 0 ? String(p.cible) : null, opts: o.map(q => ({ id: String(q.i), t: o.length > 3 ? '' : this.j[q.i].nom, c: this.j[q.i].c })) });
    return { titre: p.mort ? ['Lance ton caillou', 'Throw your pebble', 'ارمِ حصاتك'] : ['Tire en arrière et vise', 'Pull back and aim', 'اسحب إلى الخلف وصوّب'], sous: !p.mort && o.length > 1 ? ['En bas, ta cible secrète : si elle tombe, tu gagnes un pouvoir.', 'Below, your secret target: if it falls, you win a power.', 'في الأسفل هدفك السري: إن سقط تربح قدرة.'] : undefined, fin: this.t0 + T.vise, blocs: B };
  }
  robot(i: number) {
    const p = this.p[i]; if (this.ph === 'choix') { if (!p.pv && this.rng.b(0.3)) p.pv = this.rng.pick(p.choix); return; } if (this.ph !== 'vise' || this.prets.has(i) || this.gt - this.t0 < 1500 || !this.rng.b(0.35)) return; const niv = (this.env as any).niveau ?? 1, bruit = [0.5, 0.25, 0.1][niv] ?? 0.25, c = this.rng.pick(this.p.filter(q => !q.mort && q.i !== i)); const me = p.mort ? { x: Math.cos(this.ang(i)) * 112, y: Math.sin(this.ang(i)) * 112 } : p;
    if (c) { let dx = c.x - me.x, dy = c.y - me.y; const rc = Math.hypot(c.x, c.y), d = Math.hypot(dx, dy) || 1; void rc; const a = Math.atan2(dy, dx) + this.rng.r(-bruit, bruit); let f = Math.min(1, 0.35 + d / 130) * this.rng.r(0.7, 1); if (!p.mort && niv > 0 && this.trous.some(([x, y, r]) => { const t = ((x - me.x) * dx + (y - me.y) * dy) / d / d; return t > 0 && t < 1 && Math.hypot(me.x + dx * t - x, me.y + dy * t - y) < r + 4; })) { f = 0.25; dx = -me.y; dy = me.x; p.vise = { x: dx / 66 * f, y: dy / 66 * f }; } else p.vise = { x: Math.cos(a) * f, y: Math.sin(a) * f }; }
    if (p.pv && !p.mort && this.rng.b(0.35)) p.on = true; if (c && !p.mort) p.cible = c.i; this.prets.add(i);
  }
}

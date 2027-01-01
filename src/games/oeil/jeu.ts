import { Jeu, type Env } from '../../server/jeu.ts';
import type { Evt } from '../../shared/types.ts';
interface Pc { id: number; d: number; c: number; x: number; y: number }
/** L'œil : on prend quand il est fermé, on lâche avant qu'il s'ouvre. */
export class OeilJeu extends Jeu {
  P: Pc[] = []; nid = 1; et: 'ferme' | 'mi' | 'ouvert' = 'ferme'; t0 = 0; du = 3200; feinte = false; h: { p: Pc; d: number; doigt: number; t: number }[] = []; vus: { c: number; t: number; d: number }[] = [];
  constructor(e: Env) { super('oeil', e); }
  debut() { for (let d = 0; d < this.n; d++) for (let k = 0; k < 4; k++) this.pose(d); }
  pose(d: number) { const V = this.actifs(); if (!V.length) return; const nb = (c: number) => this.P.filter(p => p.c === c).length, c = this.rng.shuffle(V).sort((a, b) => nb(a) - nb(b))[0]; for (let k = 0; k < 40; k++) { const a = this.rng.r(0, 6.28), r = this.rng.r(150, 250), x = 180 + Math.cos(a) * Math.min(r, 130), y = 340 + Math.sin(a) * r; if (x > 44 && x < 316 && y > 120 && y < 596 && Math.hypot((x - 180) / 1.2, y - 340) > 100 && this.P.every(p => p.d !== d || Math.hypot(p.x - x, p.y - y) > 72)) { this.P.push({ id: this.nid++, d, c, x: Math.round(x), y: Math.round(y) }); return; } } }
  tick() {
    if (this.gt >= this.secs * 1000) return this.fin(); const e = this.gt - this.t0;
    if (this.et === 'ferme' && e > this.du) { this.et = 'mi'; this.t0 = this.gt; this.du = this.rng.r(420, 800); this.feinte = this.rng.b(0.3); this.fx('tous', { s: 'tic' }); }
    else if (this.et === 'mi' && e > this.du) { this.t0 = this.gt; if (this.feinte) { this.et = 'ferme'; this.du = this.rng.r(700, 2200); } else { this.et = 'ouvert'; this.du = this.rng.r(1100, 2300); this.fx('tous', { s: 'sifflet' }); } }
    else if (this.et === 'ouvert') { if (e > 90) for (const m of this.h.splice(0)) this.attrape(m.p.c, m.d); if (e > this.du) { this.et = 'ferme'; this.t0 = this.gt; this.du = this.rng.r(1700, 4600) * (this.reste < 18000 ? 0.65 : 1); } }
    for (const m of this.h.slice()) if (this.et !== 'ouvert' && this.gt - m.t > 420) { this.h = this.h.filter(x => x !== m); this.P = this.P.filter(p => p !== m.p); this.score[m.p.c]++; this.fx(m.d, { s: 'piece', eclat: { x: m.p.x, y: m.p.y, c: this.coul(m.p.c).mid, n: 8 }, pop: { x: m.p.x, y: m.p.y - 24, t: '+1', c: this.coul(m.p.c).light } }); this.dans(900, () => this.pose(m.d)); } this.vus = this.vus.filter(v => this.gt - v.t < 1300);
  }
  attrape(c: number, d: number) { const v = this.score[c]; this.score[c] = 0; this.vus.push({ c, t: this.gt, d }); this.fx(d, { s: 'alarme', flash: '#e5484d', secousse: 12, vib: 250, pop: { x: 180, y: 220, t: [`-${v}`, `-${v}`, `-${v}`], c: '#ff9a8a' } }); }
  touche(d: number, e: Evt) { if (e.id[0] !== 'p') return; const id = +e.id.slice(1); if (e.e === 'u') { this.h = this.h.filter(m => !(m.p.id === id && m.doigt === e.p)); return; } const p = this.P.find(x => x.id === id && x.d === d); if (!p || this.h.some(m => m.p === p)) return; if (this.et === 'ouvert') { this.attrape(p.c, d); return; } this.h.push({ p, d, doigt: e.p, t: this.gt }); }
  vue(d: number) { const v = this.vus.find(x => x.d === d); return { e: this.et === 'ferme' ? 0 : this.et === 'mi' ? 1 : 2, s: this.score[d], vu: v ? [this.j[v.c].nom, this.j[v.c].c] : 0, P: this.P.filter(p => p.d === d).map(p => [p.id, p.x, p.y, this.j[p.c].c, Math.round(this.h.find(m => m.p === p)?.t ?? 0)]) }; }
  robot(i: number) { const m = this.h.find(x => x.doigt === 700 + i); if (m) { if (this.et === 'mi' && this.rng.b(0.75)) this.h = this.h.filter(x => x !== m); return; } if (this.et === 'ferme' && this.rng.b(0.28)) { const L = this.P.filter(p => p.c === i); if (L.length) { const p = this.rng.pick(L); this.touche(p.d, { e: 'd', id: 'p' + p.id, p: 700 + i, x: 0, y: 0, t: this.gt }); } } }
}

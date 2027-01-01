import { Jeu, type Env } from '../../server/jeu.ts';
import type { Evt } from '../../shared/types.ts';
import { voisinsVivants } from '../../shared/layout.ts';
interface Palet { id: number; d: number; de: number; t: number; arr: number; fen: number; n: number; fait: boolean }
/** Palet de table : un ping-pong à plusieurs, sans viser, tout au rythme. */
export class PaletJeu extends Jeu {
  P: Palet[] = []; nid = 1; buts: { d: number; t: number }[] = [];
  constructor(e: Env) { super('palet', e); }
  debut() { this.engage(this.rng.i(this.n)); }
  ok = (d: number) => !this.hors[d];
  engage(d: number) { this.P.push({ id: this.nid++, d, de: -1, t: this.gt, arr: this.gt + 1400, fen: 300, n: 0, fait: false }); }
  get duree() { return Math.max(500, 900 - this.gt / 90000 * 420); }
  tick() {
    if (this.gt >= this.secs * 1000) return this.fin(); if (this.P.length < 2 && this.gt > 45000 && this.n > 2) { const l = this.actifs().filter(d => !this.P.some(p => p.d === d)); if (l.length) { this.engage(this.rng.pick(l)); this.fx('tous', { s: 'gong' }); } }
    for (const p of this.P) { if (!this.ok(p.d)) { p.d = this.rng.pick(this.actifs()); p.t = this.gt; p.arr = this.gt + 1200; } if (this.gt > p.arr + 230) this.but(p); } this.buts = this.buts.filter(b => this.gt - b.t < 900);
  }
  but(p: Palet) { this.score[p.d]--; if (p.de >= 0) this.score[p.de]++; this.buts.push({ d: p.d, t: this.gt }); this.fx(p.d, { s: 'alarme', flash: '#e5484d', secousse: 14, vib: 200, pop: { x: 180, y: 260, t: ['But !', 'Goal!', 'هدف!'], c: '#ff9a8a' } }); if (p.de >= 0) this.fx(p.de, { s: 'bravo', pop: { x: 180, y: 260, t: '+1', c: '#ffd24a' } }); p.de = -1; p.t = this.gt; p.arr = this.gt + 1900; p.n = 0; }
  touche(d: number, e: Evt) {
    if (e.e !== 'd' || e.id[0] !== 'f') return; const to = +e.id.slice(1), p = this.P.filter(x => x.d === d).sort((a, b) => a.arr - b.arr)[0]; if (!p || !this.ok(to) || to === d || !voisinsVivants(this.plan, d, this.ok).some(v => v.d === to)) return; const ec = e.t - p.arr; if (ec < -300) { if (ec > -650 && !p.fait) { p.fait = true; this.fx(d, { s: 'rate', pop: { x: 180, y: 260, t: ['Trop tôt !', 'Too early!', 'مبكر جدا!'], c: '#ffffff' } }); p.arr = Math.min(p.arr, this.gt); p.arr -= 300; } return; }
    if (p.fait) return; const parf = Math.abs(ec) < 80; if (parf) this.stat(d, 'parfaits'); this.fx(d, { s: 'choc', eclat: { x: 180, y: 340, c: parf ? '#ffd24a' : '#ffffff', n: 10 }, ...(parf ? { pop: { x: 180, y: 250, t: ['Parfait !', 'Perfect!', 'ممتاز!'], c: '#ffd24a' } } : {}) }); p.de = d; p.d = to; p.t = this.gt; p.arr = this.gt + this.duree * (parf ? 0.85 : 1); p.n++; p.fait = false;
  }
  vue(d: number) { return { pts: this.score[d], viv: this.actifs(), b: this.buts.find(b => b.d === d) ? 1 : 0, P: this.P.filter(p => p.d === d).map(p => ({ id: p.id, de: p.de, t: Math.round(p.t), arr: Math.round(p.arr), f: p.fait ? 1 : 0 })) }; }
  robot(i: number) { const p = this.P.find(x => x.d === i); if (p && !p.fait && this.gt > p.arr - 110 && this.rng.b(0.86)) { const V = voisinsVivants(this.plan, i, this.ok); if (V.length) this.touche(i, { e: 'd', id: 'f' + this.rng.pick(V).d, p: 0, x: 0, y: 0, t: this.gt }); } }
}

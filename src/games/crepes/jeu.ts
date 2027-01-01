import { Jeu, type Env } from '../../server/jeu.ts';
import type { Evt } from '../../shared/types.ts';
/** Les crêpes : un cercle se referme, tout le monde tape quand il touche la poêle. */
export class CrepesJeu extends Jeu {
  S: { t: number; d: number; f: boolean }[] = []; k = 0; tap: number[]; ok: number[] = []; suite = 0; max = 0; der = 0; res: { t: number; ok: boolean; q: number[] } = { t: -9999, ok: false, q: [] }; ec: number[]; haut: number[]; h = 0;
  constructor(e: Env) { super('crepes', e); this.tap = Array(this.n).fill(-1); this.ec = Array(this.n).fill(0); this.haut = []; let t = 3200; while (t < 54000) { const d = Math.max(900, 1900 - t / 45) * this.rng.r(0.85, 1.15), f = t > 14000 && this.rng.b(0.16) && !this.S.at(-1)?.f; this.S.push({ t, d, f }); t += d * 0.35 + this.rng.r(1700, 2900) - t / 60; } this.secs = 60; }
  debut() {}
  get vrais() { return this.S.filter(s => !s.f); }
  tick() { const s = this.S[this.k]; if (!s) { if (this.gt > this.res.t + 2500) this.clot(); return; } if (this.gt > s.t + 300) { const V = this.actifs(), q = s.f ? V.filter(i => this.tap[i] >= 0) : V.filter(i => this.tap[i] < 0), ok = !q.length; this.res = { t: this.gt, ok, q }; if (!s.f || !ok) { if (ok) { this.suite++; this.h++; this.max = Math.max(this.max, this.suite); this.ok.push(1); } else { this.suite = 0; this.ok.push(0); if (q.length <= 2) q.forEach(i => this.ec[i]++); } } this.fx('tous', { s: s.f ? (ok ? 'juste' : 'rate') : ok ? 'crepe' : 'rate', secousse: ok ? 0 : 6 }); this.tap.fill(-1); this.k++; } }
  clot() { const p = this.h / this.vrais.length; this.groupe(p >= 0.8 ? 5 : p >= 0.5 ? 3 : 1); this.actifs().forEach(i => this.stat(i, 'max:crepes', this.max)); this.fin(); }
  touche(d: number, e: Evt) { if (e.e !== 'd' || e.id !== 'pan') return; const s = this.S[this.k]; if (!s) return; const t = Math.abs(e.t - this.gt) < 400 ? e.t : this.gt; if (Math.abs(t - s.t) <= 280) { if (this.tap[d] < 0) { this.tap[d] = t; this.fx(d, { s: 'toc', eclat: { x: 180, y: 340, c: '#ffe066', n: 8 } }); } } else if (t > s.t - s.d && t < s.t) { this.fx(d, { s: 'faux', pop: { x: 180, y: 200, t: ['Trop tôt', 'Too early', 'مبكر جدا'], c: '#ff9a8a' } }); } }
  vue(d: number) { const s = this.S[this.k]; return { s: s && this.gt > s.t - s.d - 400 ? [Math.round(s.t), Math.round(s.d), s.f ? 1 : 0] : 0, r: Math.round(this.res.t), ok: this.res.ok ? 1 : 0, q: this.res.q.map(i => this.j[i].c), moi: this.res.q.includes(d) ? 1 : 0, su: this.suite, h: this.h, tt: this.vrais.length, ta: this.tap[d] >= 0 ? 1 : 0 }; }
  robot(i: number) { const s = this.S[this.k]; if (!s || this.tap[i] >= 0 || s.f) return; if (Math.abs(this.gt - s.t) < 210 && this.rng.b(0.985)) this.touche(i, { e: 'd', id: 'pan', p: 0, x: 0, y: 0, t: this.gt }); }
}

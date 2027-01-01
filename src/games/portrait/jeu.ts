import { Jeu, type Env } from '../../server/jeu.ts';
import type { Evt } from '../../shared/types.ts';
type Ph = 'temoin' | 'refais' | 'montre'; const D: Record<Ph, number> = { temoin: 9000, refais: 38000, montre: 7000 }; const NV = 6;
/** Portrait-robot : un témoin décrit, les autres règlent chacun un morceau du visage. */
export class PortraitJeu extends Jeu {
  ph: Ph = 'temoin'; t0 = 0; m = 0; tem: number; vrai: number[] = []; cur: number[] = []; np: number; ok = new Set<number>(); pts: number[] = []; ro: number; r1 = 0;
  constructor(e: Env) { super('portrait', e); this.np = this.n <= 3 ? this.n * 2 : Math.min(8, this.n); const o = this.rng.shuffle([...Array(this.n).keys()]); this.tem = o[0]; this.ro = o[1]; this.secs = 2 * 54; }
  debut() { this.neuf(); }
  neuf() { this.ph = 'temoin'; this.t0 = this.gt; this.vrai = [...Array(this.np).keys()].map(() => this.rng.i(NV)); this.cur = this.vrai.map(v => (v + 1 + this.rng.i(NV - 1)) % NV); this.ok.clear(); this.fx('tous', { s: 'carte' }); }
  parts(d: number) { return [...Array(this.np).keys()].filter(p => p % this.n === d); }
  tick() {
    const e = this.gt - this.t0; if (this.ph === 'temoin' && e > D.temoin) { this.ph = 'refais'; this.t0 = this.gt; this.fx('tous', { s: 'gong' }); } else if (this.ph === 'refais' && (e > D.refais || this.actifs().every(i => this.ok.has(i)))) { const b = this.vrai.filter((v, i) => v === this.cur[i]).length / this.np; this.r1 = b; this.pts.push(b >= 1 ? 5 : b >= 0.7 ? 4 : b >= 0.5 ? 3 : b >= 0.25 ? 2 : 1); this.ph = 'montre'; this.t0 = this.gt; this.fx('tous', { s: b >= 0.5 ? 'bravo' : 'huees' }); }
    else if (this.ph === 'montre' && e > D.montre) { if (++this.m >= 2) { this.groupe(Math.round(this.pts.reduce((a, b) => a + b, 0) / 2)); return this.fin(); } this.tem = this.hors[this.ro] ? this.actifs()[0] : this.ro; this.neuf(); }
  }
  touche(d: number, e: Evt) { if (e.e !== 'd' || this.ph !== 'refais') return; if (e.id === 'ok') { if (this.ok.has(d)) this.ok.delete(d); else this.ok.add(d); this.fx(d, { s: 'pose' }); return; } const m = e.id.match(/^([gd])(\d)$/); if (m) { const p = +m[2]; if (p % this.n !== d || p >= this.np) return; this.cur[p] = (this.cur[p] + (m[1] === 'g' ? NV - 1 : 1)) % NV; this.ok.clear(); this.fx(d, { s: 'clic' }); } }
  vue(d: number) { const o: any = { ph: this.ph, t: Math.round(this.t0), du: D[this.ph], m: this.m, tem: this.tem === d ? 1 : 0, nom: this.j[this.tem].nom, np: this.np, P: this.parts(d), ok: this.ok.has(d) ? 1 : 0, nok: this.ok.size }; if (this.ph === 'temoin' && this.tem === d) o.vrai = this.vrai; if (this.ph === 'refais') o.cur = this.parts(d).map(p => this.cur[p]); if (this.ph === 'montre') { o.vrai = this.vrai; o.tout = this.cur; o.b = this.pts.at(-1); } return o; }
  robot(i: number) { if (this.ph !== 'refais') return; if (this.gt - this.t0 > 6000) for (const p of this.parts(i)) if (this.cur[p] !== this.vrai[p] && this.rng.b(0.03)) { this.cur[p] = this.rng.b(0.75) ? this.vrai[p] : this.rng.i(NV); } if (this.gt - this.t0 > 20000 && this.rng.b(0.04)) this.ok.add(i); }
}

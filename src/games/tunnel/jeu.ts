import { Jeu, type Env } from '../../server/jeu.ts';
import type { Evt } from '../../shared/types.ts';
type Ph = 'entre' | 'pari' | 'sort'; const D: Record<Ph, number> = { entre: 2600, pari: 6500, sort: 3600 };
/** Le tunnel : le train entre ici, ressort ailleurs. On pose son jeton sur l'écran qu'on croit. */
export class TunnelJeu extends Jeu {
  ph: Ph = 'entre'; t0 = 0; k = 0; de = 0; vers = 0; paris: number[]; g: number[]; tr: { d: number; t: number }[] = []; der = -1;
  constructor(e: Env) { super('tunnel', e); this.paris = Array(this.n).fill(-1); this.g = Array(this.n).fill(0); this.secs = 6 * 12.9; }
  debut() { this.part(); }
  part() {
    const V = this.actifs(); this.ph = 'entre'; this.t0 = this.gt; this.de = this.der >= 0 && !this.hors[this.der] ? this.der : this.rng.pick(V); const o = V.filter(d => d !== this.de); this.vers = o.length && !(this.n === 2 && this.rng.b(0.5)) ? this.rng.pick(o) : this.de; this.der = this.vers; this.paris.fill(-1); this.g.fill(0); this.tr = [];
    // des lueurs pendant les paris : la vraie sortie clignote un peu plus souvent que les autres
    for (let t = 600; t < D.pari - 400; t += this.rng.r(420, 800)) { const d = this.rng.b(0.34 + 0.4 / V.length) ? this.vers : this.rng.pick(V); this.dans(D.entre + t, () => { this.tr.push({ d, t: this.gt }); this.fx(d, { s: 'tic' }); }); } this.fx(this.de, { s: 'train' });
  }
  tick() {
    if (this.gt - this.t0 < D[this.ph]) return; if (this.ph === 'entre') { this.ph = 'pari'; this.t0 = this.gt; this.fx('tous', { s: 'gong' }); }
    else if (this.ph === 'pari') { const ok = this.paris.map((p, i) => (p === this.vers ? i : -1)).filter(i => i >= 0), nb = this.paris.filter(p => p >= 0).length; for (const i of ok) { this.g[i] = ok.length === 1 && nb > 1 ? 4 : 2; this.score[i] += this.g[i]; } this.ph = 'sort'; this.t0 = this.gt; this.fx(this.vers, { s: 'train', vib: 150, secousse: 6 }); this.dans(900, () => this.paris.forEach((p, i) => { if (p >= 0 && p !== this.vers) this.fx(p, { s: 'rate' }); void i; })); }
    else { if (++this.k >= 6) return this.fin(); this.part(); }
  }
  touche(d: number, e: Evt) { if (e.e !== 'd' || this.ph !== 'pari' || e.id[0] !== 'j') return; const i = +e.id.slice(1); if (i >= 0 && i < this.n) { this.paris[i] = this.paris[i] === d ? -1 : d; this.fx(d, { s: 'piece' }); } }
  vue(d: number) { const o: any = { ph: this.ph, t: Math.round(this.t0), k: this.k, de: this.de === d ? 1 : 0, J: this.j.map((j, i) => [j.c, this.paris[i] === d ? 1 : 0, this.paris[i] >= 0 ? 1 : 0, this.score[i]]), l: Math.round(this.tr.filter(x => x.d === d).at(-1)?.t ?? -1) }; if (this.ph === 'sort') { o.ici = this.vers === d ? 1 : 0; o.g = this.g; } return o; }
  robot(i: number) { if (this.ph === 'pari' && this.paris[i] < 0 && this.gt - this.t0 > 1800 && this.rng.b(0.14)) { const c = [...Array(this.n).keys()].map(d => this.tr.filter(x => x.d === d).length), m = Math.max(...c); this.paris[i] = this.rng.b(0.55) ? c.indexOf(m) : this.rng.pick(this.actifs()); } }
}

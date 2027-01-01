import { Jeu, type Env } from '../../server/jeu.ts';
/** Statues : on danse, puis on ne bouge plus. Trois fautes et on regarde. */
export class StatuesJeu extends Jeu {
  ph: 'danse' | 'stop' = 'danse'; t0 = 0; du = 6000; vies: number[]; k = 0; faute: number[]; sortis: number[] = []; agit: number[];
  constructor(e: Env) { super('statues', e); this.vies = Array(this.n).fill(3); this.faute = Array(this.n).fill(-9999); this.agit = Array(this.n).fill(0); this.secs = 105; }
  debut() {}
  get viv() { return this.actifs().filter(i => this.vies[i] > 0); }
  tick() {
    const e = this.gt - this.t0; if (this.viv.length <= 1 || this.gt > this.secs * 1000) { this.parElimination(this.sortis, []); this.viv.forEach(i => { this.score[i] = 20 + this.vies[i]; }); return this.fin(); } if (e < this.du) return; this.t0 = this.gt;
    if (this.ph === 'danse') { this.ph = 'stop'; this.k++; this.du = this.rng.r(2600, 4600) + this.k * 120; this.mus = { on: false, rate: 1 }; this.fx('tous', { s: 'coupe' }); } else { this.ph = 'danse'; this.du = this.rng.r(3500, 9000); this.mus = { on: true, rate: 1 + Math.min(0.25, this.k * 0.03) }; }
  }
  manette(i: number, m: any) { if (typeof m.g !== 'number' || this.vies[i] <= 0) return; this.agit[i] = m.g; if (this.ph === 'stop' && m.g > 1 && this.gt - this.t0 > 900 && this.gt - this.faute[i] > 2200) { this.faute[i] = this.gt; this.vies[i]--; this.fx(i, { s: 'huees', flash: '#e5484d', vib: 300 }); if (this.vies[i] <= 0) this.sortis.push(i); } }
  vue(d: number) { return { ph: this.ph, t: Math.round(this.t0), v: this.vies[d], f: this.gt - this.faute[d] < 1500 ? 1 : 0, J: this.vies.map((v, i) => [this.j[i].c, v]), nv: this.viv.length }; }
  robot(i: number) { if (this.ph === 'stop' && this.rng.b(0.02)) this.manette(i, { g: 2 }); }
}

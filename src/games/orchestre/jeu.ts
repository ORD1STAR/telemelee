import { Jeu, type Env } from '../../server/jeu.ts';
import type { Evt } from '../../shared/types.ts';
interface N { id: number; t: number; l: number; n: number; f: number }
/** L'orchestre : un instrument par téléphone, deux pistes, une ligne. Et peut-être un saboteur. */
export class OrchestreJeu extends Jeu {
  P: N[][]; sab = -1; faux: number[]; bon: number[]; tot: number[]; pas: number; serie: number[]; lu: number[];
  constructor(e: Env) {
    super('orchestre', e); this.pas = 60000 / 110 / 2; this.P = []; const r = this.rng, GA = [0, 1, 2, 4, 5, 7, 8]; let id = 1; const fin = 66000;
    for (let d = 0; d < this.n; d++) { const L: N[] = [], dens = 0.34 + (d % 3) * 0.05, mo = Array.from({ length: 16 }, (_, i) => (i % 4 === 0 ? r.b(0.6) : r.b(dens * (i % 2 ? 0.55 : 1.1))) ? r.i(2) : -1); for (let s = 8, k = 0; s * this.pas < fin; s++, k++) { const acc = s * this.pas > 44000, m = mo[k % 16], q = m >= 0 ? m : acc && r.b(0.16) ? r.i(2) : -1; if (q >= 0) L.push({ id: id++, t: s * this.pas, l: q, n: GA[(k * 3 + d) % 7] % 7, f: 0 }); } this.P.push(L); }
    this.faux = Array(this.n).fill(0); this.bon = Array(this.n).fill(0); this.tot = this.P.map(p => p.length); this.serie = Array(this.n).fill(0); this.lu = Array(this.n).fill(0); if (this.n >= 4) this.sab = this.rng.i(this.n); this.secs = 70;
  }
  debut() {}
  tick() {
    for (let d = 0; d < this.n; d++) for (const x of this.P[d]) if (!x.f && this.gt > x.t + 190) { x.f = 2; this.faux[d]++; this.serie[d] = 0; if (!this.hors[d]) this.fx(d, { s: 'faux' }); }
    if (this.gt >= this.secs * 1000) { const V = this.actifs(), b = V.reduce((a, d) => a + this.bon[d], 0) / Math.max(1, V.reduce((a, d) => a + this.tot[d], 0)), p = b >= 0.8 ? 5 : b >= 0.55 ? 3 : 1; this.pc = b; this.groupe(p); if (this.sab >= 0 && this.voulu >= 2) this.points![this.sab] += 2; this.score = this.points!.slice(); this.fin(); }
  }
  pc = 0; voulu = 0;
  touche(d: number, e: Evt) { if (e.e !== 'd' || (e.id !== 'l0' && e.id !== 'l1')) return; const l = +e.id[1], x = this.P[d].filter(q => !q.f && q.l === l && Math.abs(q.t - e.t) < 190).sort((a, b) => Math.abs(a.t - e.t) - Math.abs(b.t - e.t))[0]; if (!x) { this.faux[d]++; this.serie[d] = 0; if (d === this.sab) this.voulu++; this.fx('tous', { note: [d, l, 'faux'] }); this.fx(d, { secousse: 6 }); return; } x.f = 1; this.bon[d]++; this.serie[d]++; const p = Math.abs(x.t - e.t) < 70; this.fx('tous', { note: [d, x.n] }); this.fx(d, { eclat: { x: 100 + l * 160, y: 500, c: p ? '#ffd24a' : '#ffffff', n: p ? 14 : 6 } }); this.stat(d, 'notes'); }
  vue(d: number) { return { N: this.P[d].filter(x => x.t > this.gt - 400 && x.t < this.gt + 2600).map(x => [x.id, Math.round(x.t), x.l, x.f]), i: d, s: this.serie[d], sab: this.n >= 4 && this.gt < 4200 ? (d === this.sab ? 2 : 1) : 0, b: Math.round(this.bon.reduce((a, b) => a + b, 0) / Math.max(1, this.P.flat().filter(x => x.f).length) * 100) }; }
  robot(i: number) { const x = this.P[i].find(q => !q.f && q.t > this.gt - 120 && q.t < this.gt + 130); if (x && this.rng.b(0.9)) this.touche(i, { e: 'd', id: 'l' + (this.rng.b(0.97) ? x.l : 1 - x.l), p: 0, x: 0, y: 0, t: this.gt }); }
}

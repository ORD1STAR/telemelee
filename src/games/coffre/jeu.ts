import { Jeu, type Env } from '../../server/jeu.ts';
import type { Evt } from '../../shared/types.ts';
/** Le coffre : des chiffres de 1 à n, sauf que l'un des joueurs a reçu un chiffre faux. */
export class CoffreJeu extends Jeu {
  ph: 'parle' | 'compose' | 'fin' = 'parle'; t0 = 0; num: number[]; faux: number; vrai: number; s: number[] = []; ouvert = false; ess = 2; vo: number[]; err = 0;
  constructor(e: Env) { super('coffre', e); const o = this.rng.shuffle([...Array(this.n).keys()].map(i => i + 1)); this.num = o; this.faux = e.traitre !== undefined ? e.traitre : this.rng.i(this.n); this.vrai = o[this.faux]; const x = this.rng.pick(o.filter((_, i) => i !== this.faux)); this.num = o.map((v, i) => (i === this.faux ? x : v)); this.vo = Array(this.n).fill(-1); this.secs = 115; }
  debut() {}
  tick() { const e = this.gt - this.t0; if (this.ph === 'parle' && e > 45000) { this.ph = 'compose'; this.t0 = this.gt; this.fx('tous', { s: 'gong' }); } else if (this.ph === 'compose' && e > 50000) this.clot(false); else if (this.ph === 'fin' && e > 7500) this.fin(); }
  clot(ok: boolean) { this.ouvert = ok; this.ph = 'fin'; this.t0 = this.gt; this.points = this.j.map((_, i) => (ok ? (i === this.faux ? 1 : 4) : i === this.faux ? 5 : 1)); this.vo.forEach((v, i) => { if (v === this.faux && i !== this.faux) this.points![i] += 1; }); this.score = this.points.slice(); this.fx('tous', { s: ok ? 'trouve' : 'alarme', flash: ok ? '#ffd24a' : '#e5484d' }); }
  /** Le faux chiffre ne se voit pas : l'écran du menteur répond à sa vraie place. */
  place(d: number) { return d === this.faux ? this.vrai : this.num[d]; }
  touche(d: number, e: Evt) {
    if (e.e !== 'd') return; if (this.ph === 'parle') { if (e.id[0] === 'v') { const k = +e.id.slice(1); this.vo[d] = this.vo[d] === k ? -1 : k; } else if (e.id === 'go' && this.gt > 8000) { this.ph = 'compose'; this.t0 = this.gt; this.fx('tous', { s: 'gong' }); } return; }
    if (this.ph !== 'compose' || e.id !== 'z' || this.s.includes(d) || this.gt < this.err + 1200) return; if (this.place(d) === this.s.length + 1) { this.s.push(d); this.fx(d, { s: 'arrivee' + Math.min(7, this.s.length - 1), eclat: { x: 180, y: 330, c: '#ffd24a' } }); if (this.s.length === this.n) this.clot(true); } else { this.err = this.gt; this.s = []; this.fx('tous', { s: 'alarme', secousse: 10 }); this.fx(d, { flash: '#e5484d' }); if (--this.ess <= 0) this.clot(false); }
  }
  vue(d: number) { const o: any = { ph: this.ph, t: Math.round(this.t0), n: this.n, ess: this.ess, r: this.s.indexOf(d), k: this.s.length, er: this.gt - this.err < 1200 && this.err ? 1 : 0, vo: this.vo[d] }; if (this.ph !== 'fin') o.num = this.num[d]; else { o.ok = this.ouvert; o.fx = [this.j[this.faux].nom, this.j[this.faux].c, this.vrai]; o.p = this.points?.[d]; } return o; }
  robot(i: number) { if (this.ph === 'parle') { if (this.vo[i] < 0 && this.rng.b(0.02)) this.vo[i] = this.rng.pick(this.actifs().filter(x => x !== i)); if (this.gt > 20000 && this.rng.b(0.02)) this.touche(i, { e: 'd', id: 'go', p: 0, x: 0, y: 0, t: this.gt }); } else if (this.ph === 'compose' && !this.s.includes(i) && this.gt - this.t0 > 1500) { const b = this.place(i) === this.s.length + 1; if (b ? this.rng.b(0.1) : this.rng.b(0.0018)) this.touche(i, { e: 'd', id: 'z', p: 0, x: 0, y: 0, t: this.gt }); } }
}

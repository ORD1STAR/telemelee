import { Jeu, type Env } from '../../server/jeu.ts';
import type { Evt } from '../../shared/types.ts';
/** Memory géant : toutes les cartes de la table, une paire et on rejoue. */
export class MemoryJeu extends Jeu {
  C: { im: number; p: number; ou: boolean }[][] = []; k: number; act = 0; ret: [number, number][] = []; t0 = 0; coups = 0; attend = 0; echFait = false; ech = 0; paires = 0; tot: number; vues = new Map<string, number>();
  constructor(e: Env) { super('memory', e); const k = this.k = this.n === 1 ? 12 : this.n <= 3 ? 8 : this.n <= 6 ? 6 : 4; const N = this.n * k; this.tot = Math.floor(N / 2); const L = this.rng.shuffle([...Array(this.tot).keys()].flatMap(i => [i, i])); if (L.length < N) L.push(-1); const im = this.rng.sample([...Array(45).keys()], this.tot); for (let d = 0; d < this.n; d++) this.C.push(L.slice(d * k, d * k + k).map(i => ({ im: i < 0 ? -1 : im[i], p: i < 0 ? 0 : -1, ou: i < 0 }))); this.act = this.rng.i(this.n); this.secs = this.n === 1 ? 180 : 210; }
  debut() { this.t0 = this.gt; }
  tick() {
    if (this.gt > this.secs * 1000 || this.paires >= this.tot) { if (this.n === 1) this.score[0] = Math.max(1, Math.round(300 - this.coups * 6 - this.gt / 2000)); return this.fin(); } if (this.attend && this.gt > this.attend) { this.attend = 0; for (const [d, c] of this.ret) this.C[d][c].ou = false; this.ret = []; this.suiv(); }
    if (!this.attend && !this.ech && this.gt - this.t0 > (this.n === 1 ? 1e9 : 9000)) { for (const [d, c] of this.ret) this.C[d][c].ou = false; this.ret = []; this.suiv(); } if (this.hors[this.act]) this.suiv(); if (this.ech && this.gt > this.ech) { this.ech = 0; this.t0 = this.gt; }
    if (!this.echFait && this.n > 2 && this.paires >= this.tot / 2 && !this.ret.length && !this.attend) { this.echFait = true; this.ech = this.gt + 4200; const [a, b] = this.rng.sample([...Array(this.n).keys()], 2); this.echD = [a, b]; this.fx('tous', { s: 'echange' }); [this.C[a], this.C[b]] = [this.C[b], this.C[a]]; }
  }
  echD: number[] = [];
  suiv() { for (let k = 1; k <= this.n; k++) { const i = (this.act + k) % this.n; if (!this.hors[i]) { this.act = i; break; } } this.t0 = this.gt; this.fx(this.act, { s: 'bulle', vib: 40 }); }
  touche(d: number, e: Evt) {
    if (e.e !== 'd' || e.id[0] !== 'c' || this.attend || this.ech) return; const k = +e.id.slice(1), c = this.C[d]?.[k]; if (!c || c.ou || c.p >= 0) return; c.ou = true; this.vues.set(d + ':' + k, c.im); this.ret.push([d, k]); this.t0 = this.gt; this.fx(d, { s: 'carte' }); if (this.ret.length < 2) return; this.coups++; const [a, b] = this.ret.map(([x, y]) => this.C[x][y]);
    if (a.im === b.im) { a.p = b.p = this.act; this.score[this.act]++; this.paires++; for (const [x] of this.ret) this.fx(x, { s: 'trouve', eclat: { x: 180, y: 330, c: this.coul(this.act).mid } }); this.ret = []; this.stat(this.act, 'paires'); } else this.attend = this.gt + 1300;
  }
  vue(d: number) { return { k: this.k, act: this.j[this.act].c, an: this.j[this.act].nom, moi: this.act === d, t: Math.round(this.t0), p: this.score.map((s, i) => [this.j[i].c, s]), ech: this.ech ? (this.echD.includes(d) ? 2 : 1) : 0, n1: this.n === 1 ? 1 : 0, co: this.coups, C: this.C[d].map(c => (c.p >= 0 && c.im >= 0 ? { im: c.im, c: this.j[c.p].c } : c.ou && c.im >= 0 ? { im: c.im } : c.im < 0 ? 0 : 1)) }; }
  robot(i: number) { if (i !== this.act || this.attend || this.ech || !this.rng.b(0.3)) return; const L: [number, number][] = []; this.C.forEach((q, d) => q.forEach((c, k) => { if (!c.ou && c.p < 0) L.push([d, k]); })); if (!L.length) return; let p = this.rng.pick(L); if (this.ret.length && this.rng.b(0.55)) { const im = this.C[this.ret[0][0]][this.ret[0][1]].im, q = L.find(([d, k]) => this.C[d][k].im === im && this.vues.get(d + ':' + k) === im); if (q) p = q; } this.touche(p[0], { e: 'd', id: 'c' + p[1], p: 0, x: 0, y: 0, t: this.gt }); }
}

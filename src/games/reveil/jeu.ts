import { Jeu, type Env } from '../../server/jeu.ts';
import type { Evt } from '../../shared/types.ts';
/** Le réveil : tout est noir, un seul téléphone sonne. On le retourne, puis on dit qui c'était. */
export class ReveilJeu extends Jeu {
  k = 0; NB = 5; ou = -1; t0 = 0; ph: 'noir' | 'sonne' | 'qui' | 'dit' = 'noir'; du = 4000; d = -1; juste = false; son = 0; der = -1; q = -1; obj = 0;
  constructor(e: Env) { super('reveil', e); this.secs = 80; this.mus = { on: false, rate: 1 }; }
  debut() { this.neuf(); }
  neuf() { this.ph = 'noir'; this.t0 = this.gt; this.du = this.k ? this.rng.r(2500, 6500) : 5500; this.d = -1; }
  tick() {
    const e = this.gt - this.t0; if (this.ph === 'noir' && e > this.du) { const V = this.actifs(), o = V.filter(i => i !== this.der); this.ou = this.rng.pick(o.length ? o : V); this.der = this.ou; this.ph = 'sonne'; this.t0 = this.gt; this.son = 0; } else if (this.ph === 'sonne') { if (this.hors[this.ou]) return this.neuf(); if (this.gt > this.son) { this.son = this.gt + Math.max(380, 1300 - e / 14); this.fx(this.ou, { s: 'reveil', vib: e > 9000 ? 60 : 0 }); } if (e > 20000) this.suite(); } else if (this.ph === 'qui' && e > 12000) this.nomme(-1); else if (this.ph === 'dit' && e > 3200) { if (this.juste) this.suite(); else { this.ph = 'sonne'; this.t0 = this.gt; this.d = -1; } }
  }
  suite() { if (++this.k >= this.NB) return this.fin(); this.neuf(); }
  nomme(i: number) { this.q = i; if (i >= 0) this.score[i] += this.juste ? 3 : -1; this.ph = 'dit'; this.t0 = this.gt; this.fx('tous', { s: this.juste ? 'juste' : 'faux' }); }
  touche(d: number, e: Evt) { if (e.e !== 'd') return; if (e.id === 'obj' && this.ph === 'dit' && this.q >= 0 && this.obj < 3) { this.obj++; this.score[this.q] -= this.juste ? 3 : -1; this.q = -1; this.ph = 'qui'; this.t0 = this.gt; this.fx('tous', { s: 'marteau' }); return; } if (e.id === 'nuit' && (this.ph === 'sonne' || (this.ph === 'noir' && this.gt - this.t0 > 1500))) { const s = this.ph === 'sonne'; this.d = d; this.q = -1; this.juste = s && d === this.ou; this.ph = 'qui'; this.t0 = this.gt; if (!s) this.juste = false; this.fx(d, { s: this.juste ? 'trouve' : 'faux', flash: this.juste ? '#ffd24a' : '#e5484d' }); if (!s) { this.ou = this.rng.pick(this.actifs()); } } else if (e.id[0] === 'n' && this.ph === 'qui' && d === this.d && this.gt - this.t0 > 350) { const i = +e.id.slice(1); if (i >= 0 && i < this.n) this.nomme(i); } }
  vue(d: number) { const o: any = { ph: this.ph === 'sonne' ? 'noir' : this.ph, k: this.k, nb: this.NB, deb: this.k === 0 && this.ph === 'noir' && this.gt < 5000 ? 1 : 0 }; if (this.ph === 'qui') { o.moi = d === this.d ? 1 : 0; o.ju = d === this.d ? (this.juste ? 1 : 0) : 0; } if (this.ph === 'dit') { o.ju = this.juste ? 1 : 0; o.ob = this.obj < 3 && this.q >= 0 ? 1 : 0; o.q = this.q >= 0 ? [this.j[this.q].nom, this.j[this.q].c] : 0; } if (this.ph !== 'noir' && this.ph !== 'sonne') o.s = this.j.map(j => [j.nom, j.c, this.score[j.i]]); return o; }
  robot(i: number) { if (this.ph === 'sonne' && this.gt - this.t0 > 1800 && this.rng.b(0.03)) { this.touche(this.rng.b(0.75) ? this.ou : this.rng.pick(this.actifs()), { e: 'd', id: 'nuit', p: 0, x: 0, y: 0, t: this.gt }); this.q = i; } else if (this.ph === 'qui' && this.q === i && this.gt - this.t0 > 900 && this.rng.b(0.25)) this.touche(this.d, { e: 'd', id: 'n' + i, p: 0, x: 0, y: 0, t: this.gt }); }
}

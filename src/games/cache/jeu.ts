import { Jeu, type Env } from '../../server/jeu.ts';
import type { Evt } from '../../shared/types.ts';
type Ph = 'cache' | 'cherche' | 'qui' | 'bilan'; const DC = 25000, DQ = 60000;
/** Cache-tél : un téléphone caché dans la pièce, qui fait du bruit de plus en plus souvent. */
export class CacheJeu extends Jeu {
  ph: Ph = 'cache'; t0 = 0; k = 0; ord: number[]; sil = 1; son = 0; tr = -1; dur = 0; muet = 0; obj = 0; gq = 0;
  constructor(e: Env) { super('cache', e); this.ord = this.rng.shuffle([...Array(this.n).keys()]); this.secs = 180; this.mus = { on: false, rate: 1 }; }
  debut() { this.neuf(); }
  get qui() { return this.ord[this.k % this.n]; }
  neuf() { if (this.hors[this.qui]) { const a = this.ord.findIndex((i, z) => z >= this.k && !this.hors[i]); if (a < 0) return this.fin(); this.k = a; } this.ph = 'cache'; this.t0 = this.gt; this.sil = this.rng.i(3); this.tr = -1; this.fx(this.qui, { s: 'carte', vib: 100 }); }
  tick() {
    const e = this.gt - this.t0; if (this.ph === 'cache') { if (this.hors[this.qui]) return this.neuf(); if (e > DC) this.go(); }
    else if (this.ph === 'cherche') { const a = [8000, 24000, 42000][this.sil]; this.muet = e > a && e < a + 10000 ? 1 : 0; if (!this.muet && this.gt > this.son) { this.son = this.gt + Math.max(600, 6000 * (1 - e / DQ) ** 1.3); this.fx(this.qui, { s: e > 40000 ? 'alarme' : this.rng.pick(['bip', 'miaou', 'mouton', 'bip']) }); } if (e > DQ) { this.score[this.qui] += 5; this.bil(); } }
    else if (this.ph === 'qui' && e > 15000) this.bil(); else if (this.ph === 'bilan' && e > 5000) { if (++this.k >= 2) return this.fin(); this.neuf(); }
  }
  go() { this.ph = 'cherche'; this.t0 = this.gt; this.son = this.gt + 2500; this.fx('tous', { s: 'gong' }); }
  bil() { this.ph = 'bilan'; this.t0 = this.gt; this.fx('tous', { s: this.tr >= 0 ? 'bravo' : 'huees' }); }
  touche(d: number, e: Evt) { if (e.e !== 'd') return; if (e.id === 'obj' && this.ph === 'bilan' && this.tr >= 0 && this.obj < 2) { this.obj++; this.dire = 'objection'; this.score[this.tr] -= 3; this.score[this.qui] -= this.gq; this.tr = -1; this.ph = 'qui'; this.t0 = this.gt; this.fx('tous', { s: 'marteau' }); return; } if (d !== this.qui) return; if (this.ph === 'cache') { if (e.id[0] === 's') { this.sil = +e.id.slice(1) % 3 || 0; this.fx(d, { s: 'clic' }); } else if (e.id === 'go' && this.gt - this.t0 > 2000) this.go(); } else if (this.ph === 'cherche' && e.id === 'eu' && this.gt - this.t0 > 4000) { this.dur = this.gt - this.t0; this.ph = 'qui'; this.t0 = this.gt; this.fx('tous', { s: 'trouve' }); } else if (this.ph === 'qui' && this.gt - this.t0 > 700 && e.id[0] === 'n') { const i = +e.id.slice(1); if (i === this.qui || !(i >= 0 && i < this.n)) return; this.tr = i; this.score[i] += 3; this.gq = Math.min(4, Math.floor(this.dur / 14000)); this.score[this.qui] += this.gq; this.bil(); } }
  vue(d: number) { const moi = d === this.qui, o: any = { ph: this.ph, moi: moi ? 1 : 0, t: Math.round(this.t0), nom: this.j[this.qui].nom, c: this.j[this.qui].c, k: this.k }; if (moi && this.ph === 'cache') o.sil = this.sil; if (this.ph === 'qui' && moi) o.J = this.j.map(j => [j.nom, j.c, this.score[j.i]]), o.q = this.qui; if (this.ph === 'bilan') { o.ob = this.tr >= 0 && this.obj < 2 ? 1 : 0; o.tr = this.tr >= 0 ? [this.j[this.tr].nom, this.j[this.tr].c, Math.round(this.dur / 1000)] : 0; o.s = this.j.map(j => [j.nom, j.c, this.score[j.i]]); } return o; }
  robot(i: number) { const t = (id: string) => this.touche(this.qui, { e: 'd', id, p: 0, x: 0, y: 0, t: this.gt }), e = this.gt - this.t0; if (this.ph === 'cache' && i === this.qui && e > 6000 && this.rng.b(0.1)) t('go'); else if (i === this.qui) return; else if (this.ph === 'cherche' && e > 12000 && this.rng.b(0.006)) { t('eu'); } else if (this.ph === 'qui' && e > 1500 && this.rng.b(0.2)) t('n' + i); }
}

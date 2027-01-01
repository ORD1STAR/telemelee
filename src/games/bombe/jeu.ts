import { Jeu, type Env } from '../../server/jeu.ts';
import type { Evt, T3 } from '../../shared/types.ts';
import { THEMES_BOMBE } from '../../content/bombe.ts';
/** Bombe à mots : un seul téléphone circule. Il explose, et on dit dans les mains de qui. */
export class BombeJeu extends Jeu {
  ph: 'pret' | 'jeu' | 'qui' | 'bilan' = 'pret'; t0 = 0; d = 0; k = 0; nb: number; th: T3[]; fin0 = 0; mots = 0; perdu = -1; un: boolean; tic = 0; ro = 0; change = 0;
  constructor(e: Env) { super('bombe', e); this.un = !!(e as any).un; this.nb = this.n <= 4 ? 4 : 5; this.th = this.rng.sample(THEMES_BOMBE, this.nb + 6); this.d = this.un ? 0 : this.rng.i(this.n); this.secs = this.nb * 42; this.score = Array(this.n).fill(0); }
  debut() {}
  tick() {
    const e = this.gt - this.t0; if (!this.un && this.hors[this.d]) this.d = this.actifs()[0] ?? 0; if (this.ph === 'pret') { if (e > 15000) this.allume(); } else if (this.ph === 'jeu') { const r = Math.max(0, this.fin0 - this.gt); if (this.gt > this.tic) { this.tic = this.gt + Math.max(140, Math.min(900, r / 22)); this.fx(this.d, { s: 'tic' }); } if (r <= 0) { this.ph = 'qui'; this.t0 = this.gt; this.fx('tous', { s: 'boum' }); this.fx(this.d, { flash: '#ffffff', secousse: 20, vib: 500, eclat: { x: 180, y: 320, c: '#ffa23c', n: 50 } }); } } else if (this.ph === 'qui') { if (e > 15000) this.tombe(-1); } else if (e > 3200) { if (++this.k >= this.nb) return this.fin(); this.ph = 'pret'; this.t0 = this.gt; this.mots = 0; if (!this.un && this.perdu >= 0) this.d = this.perdu; }
  }
  allume() { this.ph = 'jeu'; this.t0 = this.gt; this.fin0 = this.gt + this.rng.r(13000, 34000); this.fx(this.d, { s: 'meche' }); }
  tombe(i: number) { this.perdu = i; if (i >= 0) { this.stat(i, 'bombes'); this.actifs().forEach(x => { if (x !== i) this.score[x]++; }); this.fx('tous', { s: 'huees' }); } this.ph = 'bilan'; this.t0 = this.gt; }
  touche(d: number, e: Evt) { if (d !== this.d || e.e !== 'd') return; if (this.ph === 'pret') { if (e.id === 'go') this.allume(); else if (e.id === 'th' && this.change < 6) { this.th[this.k] = this.th[this.nb + this.change++] ?? this.th[this.k]; this.fx(d, { s: 'carte' }); } } else if (this.ph === 'jeu' && e.id === 'mot') { this.mots++; this.fx(d, { s: 'bulle' }); } else if (this.ph === 'qui' && e.id[0] === 'n' && this.gt - this.t0 > 600) this.tombe(+e.id.slice(1)); }
  vue(d: number) { const moi = d === this.d, o: any = { moi, ph: this.ph, k: this.k, nb: this.nb, chez: this.j[this.d].nom, cc: this.j[this.d].c, un: this.un ? 1 : 0, s: this.j.map(j => [j.nom, j.c, this.score[j.i]]) }; if (moi || this.ph !== 'pret') o.th = this.th[this.k]; if (this.ph === 'bilan') o.p = this.perdu >= 0 ? [this.j[this.perdu].nom, this.j[this.perdu].c] : null; if (moi) o.mots = this.mots; return o; }
  robot(i: number) { if (i !== this.d && !this.un) return; if (this.ph === 'pret' && this.gt - this.t0 > 2500 && this.rng.b(0.2)) this.allume(); else if (this.ph === 'jeu' && this.rng.b(0.08)) this.mots++; else if (this.ph === 'qui' && this.gt - this.t0 > 1500 && this.rng.b(0.2)) this.tombe(this.rng.pick(this.actifs())); }
}

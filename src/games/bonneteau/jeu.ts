import { Jeu, type Env } from '../../server/jeu.ts';
import type { Evt } from '../../shared/types.ts';
type Ph = 'regarde' | 'melange' | 'cherche' | 'montre'; const D: Record<Ph, number> = { regarde: 4500, melange: 11000, cherche: 12000, montre: 5000 };
/** Bonneteau : tous les écrans identiques, un mélangeur, et chacun cherche le sien. */
export class BonneteauJeu extends Jeu {
  ph: Ph = 'regarde'; t0 = 0; m = 0; mel: number; dit: (number | null)[]; mels: number[];
  constructor(e: Env) { super('bonneteau', e); this.mels = this.rng.shuffle([...Array(this.n).keys()]); this.mel = this.mels[0]; this.dit = Array(this.n).fill(null); this.secs = 66; }
  debut() {}
  tick() { if (this.gt - this.t0 < D[this.ph]) { if (this.ph === 'cherche' && this.dit.every((x, d) => x !== null || this.hors[d])) this.compte(); return; } if (this.ph === 'regarde') this.va('melange'); else if (this.ph === 'melange') this.va('cherche'); else if (this.ph === 'cherche') this.compte(); else { if (++this.m >= 2) return this.fin(); this.mel = this.mels[this.m % this.n]; if (this.hors[this.mel]) this.mel = this.actifs()[0]; this.dit = Array(this.n).fill(null); this.va('regarde'); } }
  va(p: Ph) { this.ph = p; this.t0 = this.gt; this.fx('tous', { s: p === 'melange' ? 'echange' : 'gong' }); }
  /** Le téléphone d demande un nom : celui qui le tient touche le sien. */
  touche(d: number, e: Evt) { if (e.e !== 'd' || this.ph !== 'cherche' || e.id[0] !== 'n' || this.dit[d] !== null) return; const i = +e.id.slice(1); if (!(i >= 0 && i < this.n) || this.dit.includes(i)) return; this.dit[d] = i; this.fx(d, { s: 'pose' }); }
  compte() { this.dit.forEach((i, d) => { if (i === d) { this.score[d] += 3; this.fx(d, { s: 'bravo' }); } else { if (d !== this.mel && !this.hors[d]) this.score[this.mel]++; this.fx(d, { s: 'faux', secousse: 8 }); } }); this.va('montre'); }
  vue(d: number) { const o: any = { ph: this.ph, t: Math.round(this.t0), m: this.m, mel: this.j[this.mel].nom, mc: this.j[this.mel].c, dit: this.dit[d] === null ? null : this.j[this.dit[d]!].nom, js: this.ph === 'cherche' ? this.j.map(j => [j.i, j.nom, j.c, this.dit.includes(j.i) ? 1 : 0]) : undefined }; if (this.ph === 'montre') { o.ok = this.dit[d] === d; } return o; }
  robot(i: number) { if (this.ph === 'cherche' && !this.dit.includes(i) && this.rng.b(0.12)) { const libres = [...Array(this.n).keys()].filter(d => this.dit[d] === null); const d = this.rng.b(0.4) && this.dit[i] === null ? i : this.rng.pick(libres); if (d !== undefined) this.touche(d, { e: 'd', id: 'n' + i, p: 0, x: 0, y: 0, t: this.gt }); } }
}

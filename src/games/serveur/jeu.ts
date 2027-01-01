import { Jeu, type Env } from '../../server/jeu.ts';
import type { T3 } from '../../shared/types.ts';
export const ORDRES: T3[] = [['Traverse la pièce', 'Cross the room', 'اعبر الغرفة'], ['Fais un tour sur toi-même', 'Turn all the way around', 'استدر دورة كاملة'], ['Touche un mur', 'Touch a wall', 'المس جدارا'], ['Serre la main de quelqu’un', 'Shake someone’s hand', 'صافح أحدهم'], ['Lève un pied', 'Lift one foot', 'ارفع قدما'], ['Passe derrière quelqu’un', 'Walk behind someone', 'مر خلف أحدهم'], ['Accroupis-toi, puis relève-toi', 'Crouch, then stand up', 'انحن ثم قف'], ['Marche à reculons', 'Walk backwards', 'امش إلى الخلف']];
/** Le serveur : l'eau descend dès que le téléphone penche. Chacun sur le sien. */
export class ServeurJeu extends Jeu {
  eau: number[]; x: number[]; y: number[]; vu: number[]; tombe: number[]; o: T3[]; vide: number[];
  constructor(e: Env) { super('serveur', e); this.eau = Array(this.n).fill(100); this.x = Array(this.n).fill(0); this.y = Array(this.n).fill(0); this.vu = Array(this.n).fill(-9999); this.tombe = Array(this.n).fill(0); this.vide = Array(this.n).fill(0); this.o = this.rng.sample(ORDRES, 6); }
  debut() {}
  tick(dt: number) {
    if (this.gt >= this.secs * 1000 || this.actifs().every(i => this.vide[i])) { this.score = this.eau.map((e, i) => Math.round(e > 0 ? e + 60 : this.vide[i] / 1000)); return this.fin(); } if (this.gt < 2500) return; const tol = Math.max(0.1, 0.24 - this.gt / 60000 * 0.1), s = dt / 1000;
    for (const i of this.actifs()) { if (this.vide[i]) continue; const d = this.gt - this.vu[i] > 1500 ? 0.5 : Math.hypot(this.x[i], this.y[i]), p = Math.max(0, d - tol) * 46 * s; if (p > 0.05 && this.gt - this.tombe[i] > 350) { this.tombe[i] = this.gt; this.fx(i, { s: 'eau' }); } this.eau[i] = Math.max(0, this.eau[i] - p); if (this.eau[i] <= 0) { this.vide[i] = this.gt; this.fx(i, { s: 'renverse', flash: '#8ad0f0', vib: 300 }); } }
  }
  manette(i: number, m: any) { if (typeof m.x === 'number' && typeof m.y === 'number' && isFinite(m.x + m.y)) { this.x[i] = Math.max(-1, Math.min(1, m.x)); this.y[i] = Math.max(-1, Math.min(1, m.y)); this.vu[i] = this.gt; } }
  record() { return Math.round(this.eau[0] > 0 ? 60 + this.eau[0] : this.vide[0] / 1000); }
  vue(d: number) { const k = Math.min(5, Math.floor(Math.max(0, this.gt - 2500) / 9600)); return { e: Math.round(this.eau[d] * 2) / 2, o: this.o[k], k, pr: this.gt < 2500 ? 1 : 0, t: this.eau.map((e, i) => [this.j[i].c, Math.round(e)]), co: this.gt - this.tombe[d] < 300 ? 1 : 0 }; }
  robot(i: number) { const a = this.gt / 700 + i; this.manette(i, { x: Math.sin(a) * (0.16 + this.carac[i] * 0.06) + this.rng.r(-0.08, 0.08), y: Math.cos(a * 1.4) * 0.14 }); }
}

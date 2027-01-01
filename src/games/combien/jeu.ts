import { Jeu, type Env } from '../../server/jeu.ts';
import type { Pad } from '../../shared/types.ts';
import { NOMBRES } from '../../content/combien.ts';
const NB = 5, D = { ecrit: 17000, montre: 7500 };
/** Combien ? Le plus proche gagne, à condition de ne pas dépasser. */
export class CombienJeu extends Jeu {
  ph: 'ecrit' | 'montre' = 'ecrit'; t0 = 0; k = 0; Q = this.neufs('combien', NOMBRES, NB, x => x.q[0]); rep: (number | null)[]; g: number[];
  constructor(e: Env) { super('combien', e); this.secs = NB * 24.5; this.rep = Array(this.n).fill(null); this.g = Array(this.n).fill(0); }
  debut() {}
  tick() {
    const e = this.gt - this.t0; if (this.ph === 'ecrit') { if (e > D.ecrit || (e > 1500 && this.actifs().every(i => this.rep[i] !== null))) { const v = this.Q[this.k].v, L = this.rep.map((r, i) => ({ r, i })).filter(x => x.r !== null && x.r <= v).sort((a, b) => b.r! - a.r!); const t = [...new Set(L.map(x => x.r))]; for (const x of L) this.g[x.i] = x.r === v ? 5 : x.r === t[0] ? 3 : x.r === t[1] ? 1 : 0; this.g.forEach((g, i) => { this.score[i] += g; this.fx(i, { s: g ? 'juste' : 'faux' }); }); this.ph = 'montre'; this.t0 = this.gt; } }
    else if (e > D.montre) { if (this.k >= NB - 1) return this.fin(); this.k++; this.ph = 'ecrit'; this.t0 = this.gt; this.rep = Array(this.n).fill(null); this.g = Array(this.n).fill(0); }
  }
  manette(i: number, m: any) { if (this.ph !== 'ecrit' || m.c !== 'r' + this.k || this.rep[i] !== null) return; const v = parseInt(String(m.v).replace(/[٠-٩۰-۹]/g, c => String(c.charCodeAt(0) & 15)).replace(/\D/g, '').slice(0, 9), 10); if (Number.isFinite(v)) { this.rep[i] = v; this.fx(i, { s: 'pose' }); } }
  ecran() { const o: any = { ph: this.ph, t: this.t0, du: D[this.ph], k: this.k, q: this.Q[this.k].q, js: this.j.map(j => j.id), pr: this.rep.map(r => (r !== null ? 1 : 0)), s: this.score }; if (this.ph === 'montre') { o.rep = this.rep; o.v = this.Q[this.k].v; o.g = this.g; } return o; }
  pad(i: number): Pad { if (this.ph === 'ecrit') return { titre: this.Q[this.k].q, fin: this.t0 + D.ecrit, blocs: [{ k: 'ecrire', id: 'r' + this.k, max: 9, num: true, envoye: this.rep[i] === null ? null : String(this.rep[i]), ph: ['Un nombre', 'A number', 'رقم'] }, { k: 'texte', t: ['Ne dépasse pas.', 'Don’t go over.', 'لا تتجاوز العدد.'] }] }; const g = this.g[i], v = this.Q[this.k].v; return { titre: g ? [`+${g}`, `+${g}`, `+${g}`] : this.rep[i] !== null && this.rep[i]! > v ? ['Dépassé !', 'Too high!', 'تجاوزت!'] : ['Trop loin', 'Too far off', 'بعيد جدا'], blocs: [] }; }
  robot(i: number) { if (this.ph === 'ecrit' && this.rep[i] === null && this.gt - this.t0 > 3000 && this.rng.b(0.08)) this.rep[i] = Math.max(1, Math.round(this.Q[this.k].v * this.rng.r(0.45, 1.25))); }
}

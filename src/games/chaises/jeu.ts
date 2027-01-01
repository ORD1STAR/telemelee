import { Jeu, type Env } from '../../server/jeu.ts';
import type { Evt } from '../../shared/types.ts';
type Ph = 'musique' | 'stop' | 'nom' | 'montre';
/** Chaises musicales : un téléphone allumé de moins que de joueurs. */
export class ChaisesJeu extends Jeu {
  ph: Ph = 'musique'; t0 = 0; arret = 0; out: number[] = []; allumes: number[] = []; pris = new Map<number, { t: number; qui: number }>(); ralenti: [number, number] | null = null; faux: Record<number, number> = {}; perdu = -1;
  constructor(e: Env) { super('chaises', e); this.secs = this.n * 20; }
  get viv() { return this.actifs().filter(i => !this.out.includes(i)); }
  debut() { this.manche(); }
  manche() { if (this.viv.length <= 1) { this.parElimination(this.out, this.viv); return this.fin(); } this.ph = 'musique'; this.t0 = this.gt; const d = this.rng.r(5000, 11000); this.arret = this.gt + d; this.ralenti = this.rng.b(0.55) ? [this.gt + d * 0.45, this.gt + d * 0.45 + 1200] : null; this.allumes = this.rng.shuffle([...Array(this.n).keys()]).slice(0, this.viv.length - 1); this.pris.clear(); this.faux = {}; this.perdu = -1; this.mus = { on: true, rate: 1 }; }
  tick() {
    if (this.ph === 'musique') { const r = this.ralenti && this.gt > this.ralenti[0] && this.gt < this.ralenti[1]; if ((this.mus.rate !== 1) !== !!r) this.mus = { on: true, rate: r ? 0.55 : 1 }; if (this.gt > this.arret) { this.ph = 'stop'; this.t0 = this.gt; this.mus = { on: false, rate: 1 }; this.fx('tous', { s: 'coupe' }); } }
    else if (this.ph === 'stop') { if (this.pris.size >= this.allumes.length || this.gt > this.t0 + 7000) { this.ph = 'nom'; this.t0 = this.gt; } }
    else if (this.ph === 'nom') { const q = [...this.pris.values()], reste = this.viv.filter(i => !q.some(x => x.qui === i)); if (q.every(x => x.qui >= 0) || this.gt > this.t0 + 12000) { for (const x of q) if (x.qui < 0) { x.qui = reste.shift() ?? -1; } const L = this.viv.filter(i => !q.some(x => x.qui === i)); this.perdu = L.length ? this.rng.pick(L) : -1; if (this.perdu >= 0) { this.out.push(this.perdu); this.fx('tous', { s: 'huees' }); } this.ph = 'montre'; this.t0 = this.gt; } }
    else if (this.gt > this.t0 + 3200) this.manche();
  }
  touche(d: number, e: Evt) {
    if (e.e !== 'd') return; if (e.id === 'm') { if (this.ph === 'musique') { this.faux[d] = this.gt; this.fx(d, { s: 'faux', flash: '#e5484d', pop: { x: 180, y: 300, t: ['La musique joue encore !', 'The music’s still on!', 'الموسيقى ما زالت تعمل!'], c: '#ffffff' } }); } else if (this.ph === 'stop' && this.allumes.includes(d) && !this.pris.has(d)) { this.pris.set(d, { t: this.gt, qui: -1 }); this.fx(d, { s: 'pose', eclat: { x: e.x, y: e.y, c: '#ffd24a' } }); } return; }
    if (e.id[0] === 'n' && (this.ph === 'nom' || this.ph === 'stop')) { const i = +e.id.slice(1), p = this.pris.get(d); if (p && p.qui < 0 && this.gt > p.t + 250 && this.viv.includes(i) && ![...this.pris.values()].some(x => x.qui === i)) { p.qui = i; this.fx(d, { s: 'bulle' }); } } else if (e.id === 'obj' && this.ph !== 'musique') { const p = this.pris.get(d); if (p && p.qui >= 0) { p.qui = -1; this.dire = 'objection'; } }
  }
  vue(d: number) { const p = this.pris.get(d), r = this.mus.rate; return { ph: this.ph, t: Math.round(this.t0), lit: this.ph === 'musique' ? 0 : this.allumes.includes(d) ? 1 : 0, p: p ? 1 : 0, qui: p && p.qui >= 0 ? [this.j[p.qui].nom, this.j[p.qui].c] : null, js: p && p.qui < 0 ? this.viv.filter(i => ![...this.pris.values()].some(x => x.qui === i)).map(i => [i, this.j[i].nom, this.j[i].c]) : null, perdu: this.ph === 'montre' && this.perdu >= 0 ? [this.j[this.perdu].nom, this.j[this.perdu].c] : null, nv: this.viv.length, len: r < 1 ? 1 : 0 }; }
  robot(i: number) { if (!this.viv.includes(i)) return; if (this.ph === 'stop' && ![...this.pris.values()].some(x => x.qui === i) && this.rng.b(0.5)) { const d = this.allumes.find(x => !this.pris.has(x)); if (d !== undefined) this.pris.set(d, { t: this.gt, qui: i }); } else if (this.ph === 'nom') { const p = [...this.pris.values()].find(x => x.qui < 0); if (p && ![...this.pris.values()].some(x => x.qui === i) && this.rng.b(0.03)) p.qui = i; } }
}

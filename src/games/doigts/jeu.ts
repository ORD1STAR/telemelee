import { Jeu, type Env } from '../../server/jeu.ts';
import type { Evt } from '../../shared/types.ts';
interface Dot { id: number; d: number; c: number; x: number; y: number; t: number; p: number; leve: number }
/** Doigts collés : une pastille de plus toutes les quatre secondes, et on ne lâche rien. */
export class DoigtsJeu extends Jeu {
  L: Dot[] = []; nid = 1; out: number[] = []; prochaine = 800; quand: number[];
  constructor(e: Env) { super('doigts', e); this.quand = Array(this.n).fill(0); this.secs = 75; }
  debut() {}
  get viv() { return this.actifs().filter(i => !this.out.includes(i)); }
  tick() {
    const V = this.viv; if (V.length <= 1 || this.gt > this.secs * 1000) { this.parElimination(this.out, V); if (V.length === 1) this.stat(V[0], 'colle'); return this.fin(); }
    if (this.gt > this.prochaine) { this.prochaine = this.gt + 4000; for (const c of V) this.pose(c); this.fx('tous', { s: 'pose' }); }
    for (const q of this.L.slice()) { if (!V.includes(q.c)) continue; const limite = q.p < 0 ? (q.leve ? q.leve + 250 : q.t + 3000) : 0; if (limite && this.gt > limite) { this.out.push(q.c); this.L = this.L.filter(x => x.c !== q.c); this.fx('tous', { s: 'rate' }); this.fx(q.d, { eclat: { x: q.x, y: q.y, c: this.coul(q.c).mid }, secousse: 8 }); this.fx(q.c, { flash: '#e5484d', vib: 200 }); } }
  }
  pose(c: number) {
    const nb = (d: number) => this.L.filter(q => q.d === d).length, mes = (d: number) => this.L.filter(q => q.d === d && q.c === c).length; const D = this.rng.shuffle([...Array(this.n).keys()]).filter(d => nb(d) < (this.n < 3 ? 5 : 4)).sort((a, b) => mes(a) - mes(b) || nb(a) - nb(b)); if (!D.length) return;
    for (let k = 0; k < 60; k++) { const d = D[Math.min(D.length - 1, Math.floor(k / 20))], x = this.rng.r(62, 298), y = this.rng.r(165, 560); if (this.L.filter(q => q.d === d).every(q => Math.hypot(q.x - x, q.y - y) > 100)) { this.L.push({ id: this.nid++, d, c, x: Math.round(x), y: Math.round(y), t: this.gt, p: -1, leve: 0 }); return; } }
  }
  touche(d: number, e: Evt) { if (e.id[0] !== 'q') return; const q = this.L.find(x => x.id === +e.id.slice(1) && x.d === d); if (!q) return; if (e.e === 'd') { q.p = e.p; q.leve = 0; this.fx(d, { s: 'bulle' }); } else if (q.p === e.p) { q.p = -1; q.leve = this.gt; } }
  vue(d: number) { return { hors: this.out.includes(d), nv: this.viv.length, mes: this.L.filter(q => q.c === d).length, L: this.L.filter(q => q.d === d).map(q => ({ id: q.id, c: this.j[q.c].c, x: q.x, y: q.y, t: Math.round(q.t), on: q.p >= 0 ? 1 : 0 })) }; }
  robot(i: number) { for (const q of this.L) if (q.c === i) { if (q.p < 0 && (q.leve || this.gt > q.t + 500) && this.rng.b(0.6)) this.touche(q.d, { e: 'd', id: 'q' + q.id, p: 50 + i, x: 0, y: 0, t: this.gt }); else if (q.p >= 0 && this.rng.b(0.0012 * this.L.filter(x => x.c === i).length)) this.touche(q.d, { e: 'u', id: 'q' + q.id, p: q.p, x: 0, y: 0, t: this.gt }); } }
}

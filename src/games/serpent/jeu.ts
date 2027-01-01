import { Jeu, type Env } from '../../server/jeu.ts';
import type { Evt } from '../../shared/types.ts';
import type { Dir } from '../../shared/layout.ts';
const GX = 6, GY = 9, V: Record<Dir, [number, number]> = { N: [0, -1], S: [0, 1], E: [1, 0], O: [-1, 0] }, G: Record<Dir, Dir> = { N: 'O', O: 'S', S: 'E', E: 'N' }, DR: Record<Dir, Dir> = { N: 'E', E: 'S', S: 'O', O: 'N' };
interface Seg { d: number; x: number; y: number }
/** Le grand serpent : la grille suit la table, chaque téléphone en montre un morceau. */
export class SerpentJeu extends Jeu {
  s: Seg[] = []; dir: Dir = 'E'; veut: Dir = 'E'; grandit = 0; pas = 0; pomme: Seg = { d: 0, x: 0, y: 0 }; or = 0; mange = 0; vies = 3; mort = 0; suiv = 0; tourne = false;
  constructor(e: Env) { super('serpent', e); }
  debut() { this.nait(); this.fruit(); }
  get v() { return Math.max(250, 460 - this.mange * 12); }
  nait() { const d = this.rng.pick(this.actifs()); this.dir = this.veut = this.plan.voisins[d][0]?.dir ?? 'E'; const [dx, dy] = V[this.dir]; this.s = [0, 1, 2].map(k => ({ d, x: 2 - dx * k + (dx ? 0 : 0), y: 4 - dy * k })); this.grandit = Math.min(8, this.mange); this.pas = this.gt + 1500; }
  fruit() { const H = this.s[0]?.d, D = this.actifs().filter(d => d !== H); for (let k = 0; k < 50; k++) { const p = { d: this.rng.pick(D.length ? D : this.actifs()), x: this.rng.i(GX), y: this.rng.i(GY) }; if (!this.s.some(q => q.d === p.d && q.x === p.x && q.y === p.y)) { this.pomme = p; break; } } this.or = this.rng.b(0.2) ? 1 : 0; }
  tick() {
    if (this.gt >= this.secs * 1000 || this.vies <= 0 && this.gt > this.mort + 1500) { this.groupe(this.mange >= 12 ? 5 : this.mange >= 7 ? 3 : 1); return this.fin(); } if (this.vies <= 0) return; if (this.mort && this.gt > this.mort + 1300) { this.mort = 0; this.nait(); } if (this.mort || this.gt < this.pas) return;
    this.dir = this.veut; this.tourne = false; const h = this.s[0], [dx, dy] = V[this.dir]; let n: Seg = { d: h.d, x: h.x + dx, y: h.y + dy }, saut = 1; if (n.x < 0 || n.y < 0 || n.x >= GX || n.y >= GY) { const e = this.passe(h); if (!e) return this.meurt(); n = e; saut = 1.5; this.fx(h.d, { s: 'bulle' }); this.fx(n.d, { s: 'pouf', vib: 40 }); }
    if (this.s.slice(0, this.grandit ? undefined : -1).some(q => q.d === n.d && q.x === n.x && q.y === n.y)) return this.meurt(); this.s.unshift(n); if (this.grandit) this.grandit--; else this.s.pop(); this.pas = this.gt + this.v * saut;
    if (n.d === this.pomme.d && n.x === this.pomme.x && n.y === this.pomme.y) { const k = this.or ? 2 : 1; this.mange += k; this.grandit += 1; const [X, Y] = this.px(n); this.fx(n.d, { s: 'gorgee', eclat: { x: X, y: Y, c: '#e5484d' }, pop: { x: X, y: Y - 20, t: '+' + k, c: '#ffd24a' } }); this.fruit(); }
  }
  /** La cellule d'en face, sur le téléphone voisin. */
  passe(h: Seg): Seg | null { const p = this.plan.places[h.d], X = p.x + (h.x - 2.5) * 60; let best: Seg | null = null, bd = 1e9; for (const v of this.plan.voisins[h.d]) if (v.dir === this.dir && !this.hors[v.d]) { const q = this.plan.places[v.d]; if (this.dir === 'E' || this.dir === 'O') return { d: v.d, x: this.dir === 'E' ? 0 : GX - 1, y: h.y }; const c = Math.round((X - q.x) / 60 + 2.5), e = Math.abs(c - Math.max(0, Math.min(GX - 1, c))); if (e < bd) { bd = e; best = { d: v.d, x: Math.max(0, Math.min(GX - 1, c)), y: this.dir === 'S' ? 0 : GY - 1 }; } } return best; }
  meurt() { this.vies--; this.mort = this.gt; const h = this.s[0], [x, y] = this.px(h); this.fx('tous', { s: 'rate' }); this.fx(h.d, { flash: '#e5484d', secousse: 14, vib: 250, eclat: { x, y, c: '#5fbf45', n: 30 } }); }
  px(q: Seg): [number, number] { const r = this.plan.places[q.d].rot, x = r ? GX - 1 - q.x : q.x, y = r ? GY - 1 - q.y : q.y; return [30 + x * 60, 84 + y * 60]; }
  touche(d: number, e: Evt) { if (e.e !== 'd' || this.s[0]?.d !== d || this.tourne || this.mort) return; if (e.id === 'g') this.veut = G[this.dir]; else if (e.id === 'd') this.veut = DR[this.dir]; else return; this.tourne = true; this.fx(d, { s: 'tic' }); }
  vue(d: number) { const r = this.plan.places[d].rot, O: Record<Dir, number> = { E: 0, S: 1, O: 2, N: 3 }; let st = ''; this.s.forEach((q, i) => { if (q.d === d) { const [x, y] = this.px(q); st += `${i},${x},${y};`; } }); return { s: st, n: this.s.length, tete: this.s[0]?.d === d, a: (O[this.dir] + (r ? 2 : 0)) % 4, va: (O[this.veut] + (r ? 2 : 0)) % 4, p: this.pomme.d === d ? [...this.px(this.pomme), this.or] : null, m: this.mange, v: this.vies, ko: this.mort ? 1 : 0, murs: (['N', 'S', 'E', 'O'] as Dir[]).filter(k => !this.plan.voisins[d].some(v => v.dir === k)).map(k => (O[k] + (r ? 2 : 0)) % 4) }; }
  robot(i: number) {
    if (this.mort || this.s[0]?.d !== i || this.tourne || !this.rng.b(0.85)) return; const h = this.s[0], occ = (q: Seg | null) => !q || this.s.some(z => z.d === q.d && z.x === q.x && z.y === q.y), va = (D: Dir) => { const [dx, dy] = V[D], n = { d: h.d, x: h.x + dx, y: h.y + dy }; if (n.x >= 0 && n.y >= 0 && n.x < GX && n.y < GY) return n; const s = this.dir; this.dir = D; const r = this.passe(h); this.dir = s; return r; };
    const P = this.plan.places[this.pomme.d], H = (q: Seg) => { const p = this.plan.places[q.d]; return Math.abs(p.x + q.x * 60 - P.x - this.pomme.x * 60) + Math.abs(p.y + q.y * 60 - P.y - this.pomme.y * 60); }; const L = [this.dir, G[this.dir], DR[this.dir]].map(D => ({ D, n: va(D) })).filter(z => !occ(z.n)).sort((a, b) => H(a.n!) - H(b.n!)); if (!L.length || this.rng.b(0.01)) return; if (L[0].D !== this.dir) { this.veut = L[0].D; this.tourne = true; }
  }
}

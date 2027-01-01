import { Jeu, type Env } from '../../server/jeu.ts';
import type { Evt } from '../../shared/types.ts';
/** Puzzle éclaté : une image, un morceau par téléphone. On déplace, puis on touche de gauche à droite. */
export class PuzzleJeu extends Jeu {
  k = 0; perm: number[] = []; touches: number[] = []; im: (number | string)[]; t0 = 0; ok = 0; pts: number[] = []; echange = 0; faute = 0; rob = 0;
  constructor(e: Env) { super('puzzle', e); this.im = this.rng.sample([0, 1, 2, 3, 4, 5], 3); this.rng.sample(e.photos ?? [], Math.min(2, e.photos?.length ?? 0)).forEach((p, i) => { this.im[1 - i] = p; }); }
  debut() { this.image(); }
  image() { let p = this.rng.shuffle([...Array(this.n).keys()]); if (p.every((x, i) => x === i) && this.n > 1) p = p.reverse(); this.perm = p; this.touches = []; this.t0 = this.gt; this.ok = 0; this.echange = this.k === 2 && this.n > 2 ? this.gt + 9000 : 0; this.rob = this.gt + this.rng.r(6000, 14000); this.fx('tous', { s: 'carte' }); }
  tick() {
    if (this.echange && this.gt > this.echange && !this.touches.length && !this.ok) { const [a, b] = this.rng.sample([...Array(this.n).keys()], 2);[this.perm[a], this.perm[b]] = [this.perm[b], this.perm[a]]; this.echange = 0; this.fx('tous', { s: 'echange' }); this.fx(a, { flash: '#ffffff' }); this.fx(b, { flash: '#ffffff' }); }
    if (this.ok && this.gt > this.ok + 2600) { this.k++; if (this.k >= 3) return this.termine(); this.image(); }
    if (this.gt >= this.secs * 1000 && !this.ok) { while (this.pts.length < 3) this.pts.push(this.pts.length ? 1 : 0); this.termine(); }
  }
  termine() { const m = this.pts.reduce((a, b) => a + b, 0) / 3; this.groupe(Math.max(1, Math.round(m))); this.fin(); }
  touche(d: number, e: Evt) {
    if (e.e !== 'd' || e.id !== 'z' || this.ok || this.touches.includes(d) || this.gt < this.faute + 700) return; const r = this.touches.length; if (this.perm[d] !== r) { this.touches = []; this.faute = this.gt; this.fx('tous', { s: 'faux' }); this.fx(d, { flash: '#e5484d', secousse: 10 }); return; }
    this.touches.push(d); this.fx(d, { s: 'arrivee' + Math.min(7, r), eclat: { x: 180, y: 320, c: '#ffd24a' } }); if (this.touches.length === this.n) { this.ok = this.gt; const t = this.gt - this.t0; this.pts.push(t < 30000 ? 5 : t < 60000 ? 3 : 1); this.fx('tous', { s: 'trouve', flash: '#ffffff' }); }
  }
  vue(d: number) { const r = this.touches.indexOf(d); return { im: this.im[this.k] ?? 0, k: this.k, tr: this.perm[d], n: this.n, r, ok: this.ok ? 1 : 0, ech: this.echange ? 1 : 0, nt: this.touches.length, p: this.ok ? this.pts.at(-1) : 0 }; }
  robot(i: number) { if (this.gt > this.rob && !this.ok && this.perm[i] === this.touches.length && this.rng.b(0.5)) this.touche(i, { e: 'd', id: 'z', p: 0, x: 0, y: 0, t: this.gt }); }
}

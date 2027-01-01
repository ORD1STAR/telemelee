import { Jeu, type Env } from '../../server/jeu.ts';
import type { Evt } from '../../shared/types.ts';
interface B { id: number; d: number; c: number; x: number; y: number; w: number; v: number; h: number; p: number }
/** Le mur : on garde le doigt sur sa brique pour la prendre. Une tape la fait tomber plus vite. */
export class MurJeu extends Jeu {
  B: B[] = []; nid = 1; pro = 400;
  constructor(e: Env) { super('mur', e); }
  debut() {}
  tick(dt: number) {
    if (this.gt >= this.secs * 1000) return this.fin(); const V = this.actifs(), acc = 1 + this.gt / 45000; if (this.gt > this.pro && V.length) { this.pro = this.gt + 950 / V.length / acc * this.rng.r(0.7, 1.3); const d = this.rng.shuffle(V).sort((a, b) => this.B.filter(x => x.d === a).length - this.B.filter(x => x.d === b).length)[0], nb = (c: number) => this.B.filter(b => b.c === c).length, c = this.n === 1 && this.rng.b(0.3) ? -1 : this.rng.shuffle(V).sort((a, b) => nb(a) - nb(b))[0]; const col = this.rng.i(3); if (!this.B.some(b => b.d === d && b.y < 150 && Math.abs(b.x - (68 + col * 112)) < 90)) this.B.push({ id: this.nid++, d, c, x: 68 + col * 112, y: 62, w: 104, v: this.rng.r(62, 92) * acc, h: 0, p: -1 }); }
    for (const b of this.B.slice()) { if (b.h) { if (this.gt - b.h > 400) { this.B = this.B.filter(x => x !== b); if (b.c < 0) { this.score[0] -= 2; this.fx(b.d, { s: 'rate', pop: { x: b.x, y: b.y, t: '-2', c: '#ff9a8a' } }); } else { this.score[b.c]++; this.stat(b.c, 'briques'); this.fx(b.d, { s: 'trouve', eclat: { x: b.x, y: b.y, c: this.coul(b.c).mid }, pop: { x: b.x, y: b.y - 20, t: '+1', c: this.coul(b.c).light } }); } } continue; } b.y += b.v * dt / 1000; if (b.y > 600) { this.B = this.B.filter(x => x !== b); if (b.c >= 0) { this.score[b.c]--; this.fx(b.d, { s: 'casque', secousse: 5, eclat: { x: b.x, y: 600, c: '#8a86a8', n: 10 }, pop: { x: b.x, y: 570, t: '-1', c: this.coul(b.c).light } }); } } }
  }
  touche(d: number, e: Evt) { if (e.id[0] !== 'b') return; const b = this.B.find(x => x.id === +e.id.slice(1) && x.d === d); if (!b) return; if (e.e === 'd') { if (!b.h) { b.h = this.gt; b.p = e.p; } } else if (b.p === e.p && b.h) { b.h = 0; b.v = Math.min(420, b.v * 1.9); this.fx(d, { s: 'toc' }); } }
  vue(d: number) { return { s: this.score[d], B: this.B.filter(b => b.d === d).map(b => [b.id, b.x, Math.round(b.y), b.c < 0 ? 8 : this.j[b.c].c, Math.round(b.h), Math.round(b.v)]) }; }
  robot(i: number) { const L = this.B.filter(b => b.c === i && !b.h && b.y > 170); if (L.length && this.rng.b(0.4)) { const b = L.sort((a, c) => c.y - a.y)[0]; b.h = this.gt; b.p = 99; } else if (this.n > 1 && this.rng.b(0.015)) { const o = this.B.filter(b => b.c !== i && !b.h); if (o.length) { const b = this.rng.pick(o); b.v = Math.min(420, b.v * 1.9); } } }
}

import { Jeu, type Env } from '../../server/jeu.ts';
import type { Evt } from '../../shared/types.ts';
interface Piece { id: number; d: number; c: number; x: number; y: number; t: number }
interface Main { d: number; p: number; piece: Piece; t: number }
/** Pickpocket : on vole chez les autres, et chacun garde une alarme pour son propre écran. */
export class PickpocketJeu extends Jeu {
  ps: Piece[] = []; nid = 1; mains: Main[] = []; bloque: number[]; nuits: number[]; alarme: { d: number; t: number; c: number }[] = [];
  constructor(e: Env) { super('pickpocket', e); this.bloque = Array(this.n).fill(0); this.nuits = [this.rng.r(14000, 20000), this.rng.r(32000, 39000)]; }
  debut() { for (let d = 0; d < this.n; d++) for (let k = 0; k < 5; k++) this.pose(d); }
  get nuit() { return this.nuits.some(t => this.gt >= t && this.gt < t + 5000); }
  get duree() { return this.reste < 15000 ? 700 : 1000; }
  pose(d: number) {
    const act = this.actifs().filter(c => c !== d); if (!act.length) return; const nb = (c: number) => this.ps.filter(p => p.c === c).length, c = this.rng.shuffle(act).sort((a, b) => nb(a) - nb(b))[0];
    const L = this.ps.filter(p => p.d === d); for (let i = 0; i < 40; i++) { const x = this.rng.r(66, 294), y = this.rng.r(140, 480); if (L.every(p => Math.hypot(p.x - x, p.y - y) > 84)) { this.ps.push({ id: this.nid++, d, c, x: Math.round(x), y: Math.round(y), t: this.gt }); return; } }
  }
  tick() {
    if (this.gt >= this.secs * 1000) return this.fin(); for (const t of this.nuits) if (this.gt >= t && this.gt - t < 60) this.fx('tous', { s: 'coupe' });
    for (const m of this.mains.slice()) if (this.gt - m.t >= this.duree) { this.mains = this.mains.filter(x => x !== m); const c = m.piece.c; this.ps = this.ps.filter(p => p !== m.piece); this.score[c]++; this.stat(c, 'volsok'); this.stat(c, 'ailleurs'); this.fx(m.d, { s: 'piece', pop: { x: m.piece.x, y: m.piece.y - 30, t: '+1', c: this.coul(c).light }, eclat: { x: m.piece.x, y: m.piece.y, c: this.coul(c).mid, n: 8 } }); this.dans(this.rng.r(500, 1400), () => this.pose(m.d)); }
    this.alarme = this.alarme.filter(a => this.gt - a.t < 1400);
  }
  touche(d: number, e: Evt) {
    if (e.id === 'al' && e.e === 'd') return this.sonne(d); if (e.id[0] !== 'p') return; const id = +e.id.slice(1);
    if (e.e === 'u') { this.mains = this.mains.filter(m => !(m.piece.id === id && m.p === e.p && m.d === d)); return; }
    const p = this.ps.find(x => x.id === id && x.d === d); if (p && !this.mains.some(m => m.piece === p)) this.mains.push({ d, p: e.p, piece: p, t: this.gt });
  }
  sonne(d: number) {
    if (this.gt < this.bloque[d]) return; const m = this.mains.filter(x => x.d === d).sort((a, b) => a.t - b.t)[0];
    if (!m) { this.score[d]--; this.bloque[d] = this.gt + 5000; this.fx(d, { s: 'faux', pop: { x: 180, y: 500, t: ['Fausse alerte -1', 'False alarm -1', 'إنذار كاذب -1'], c: '#ff9a8a' } }); return; }
    this.mains = this.mains.filter(x => x !== m); this.score[m.piece.c] -= 3; this.stat(d, 'alarmes'); this.bloque[d] = this.gt + 1200; this.alarme.push({ d, t: this.gt, c: m.piece.c });
    this.fx('tous', { s: 'alarme' }); this.fx(d, { flash: '#e5484d', secousse: 12, vib: 200, pop: { x: 180, y: 300, t: '-3', c: this.coul(m.piece.c).light } });
  }
  vue(d: number) { const a = this.alarme.find(x => x.d === d); return { nuit: this.nuit, du: this.duree, pts: this.score[d], bl: this.bloque[d] > this.gt ? Math.round(this.bloque[d]) : 0, al: a ? this.j[a.c].c : -1, nom: a ? this.j[a.c].nom : '', ps: this.ps.filter(p => p.d === d).map(p => ({ id: p.id, c: this.j[p.c].c, x: p.x, y: p.y, t: Math.round(p.t), h: Math.round(this.mains.find(m => m.piece === p)?.t ?? 0) })) }; }
  robot(i: number) {
    const moi = this.mains.find(m => m.p === 900 + i); if (moi) return; if (this.mains.some(m => m.d === i && this.gt - m.t > 250) && this.rng.b(0.16)) return this.sonne(i);
    if (this.rng.b(0.13)) { const p = this.ps.filter(x => x.c === i); if (p.length) { const q = this.rng.pick(p); this.touche(q.d, { e: 'd', id: 'p' + q.id, p: 900 + i, x: 0, y: 0, t: this.gt }); } }
  }
}

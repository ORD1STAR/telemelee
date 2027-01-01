import { Jeu, type Env } from '../../server/jeu.ts';
import type { Evt } from '../../shared/types.ts';
import { voisinsVivants } from '../../shared/layout.ts';
interface Bombe { id: number; d: number; de: number; arr: number; fin: number; colle: number; a: number; t0: number }
const SAUT = 350;
/** Patate chaude : trois cœurs, une ou deux bombes, et personne ne sait quand. */
export class PatateJeu extends Jeu {
  b: Bombe[] = []; nid = 1; coeurs: number[]; sortis: number[] = []; boum: { d: number; t: number }[] = []; prochaine = 800;
  constructor(e: Env) { super('patate', e); this.coeurs = Array(this.n).fill(3); }
  debut() {}
  vivant = (d: number) => this.coeurs[d] > 0 && !this.hors[d];
  get viv() { return [...Array(this.n).keys()].filter(this.vivant); }
  tick() {
    const V = this.viv; if (V.length <= 1 || this.gt >= this.secs * 1000) { this.parElimination(this.sortis, []); V.forEach(i => { this.score[i] = 20 + this.coeurs[i]; }); return this.fin(); }
    const veut = V.length > 2 && this.gt > 22000 ? 2 : 1;
    if (this.b.length < veut && this.gt > this.prochaine) {
      const libres = V.filter(d => !this.b.some(b => b.d === d)), d = this.rng.pick(libres.length ? libres : V), k = Math.max(0.45, 1 - this.gt / 130000);
      this.b.push({ id: this.nid++, d, de: -1, arr: this.gt, t0: this.gt, fin: this.gt + this.rng.r(8000, 20000) * k, colle: this.gt > 15000 && this.rng.b(0.25) ? 3 : 0, a: 0 }); this.fx(d, { s: 'meche', vib: 60 });
    }
    for (const b of this.b.slice()) {
      if (!this.vivant(b.d)) { b.d = this.rng.pick(V); b.arr = this.gt; }
      if (this.gt >= b.fin && this.gt > b.arr + 250) { if (this.sursis(b.d)) b.fin = this.gt + this.rng.r(900, 2200); else this.explose(b); }
    }
    this.boum = this.boum.filter(x => this.gt - x.t < 900);
  }
  /** Un téléphone entouré reçoit plus de bombes : la mèche lui laisse plus souvent un petit sursis, sans rien dire. */
  sursis(d: number) { const N = this.viv.map(i => voisinsVivants(this.plan, i, this.vivant).length), k = voisinsVivants(this.plan, d, this.vivant).length; return this.rng.f() < 0.8 * (1 - Math.min(...N) / Math.max(1, k)); }
  explose(b: Bombe) {
    this.b = this.b.filter(x => x !== b); this.coeurs[b.d]--; this.stat(b.d, 'bombes'); this.boum.push({ d: b.d, t: this.gt }); this.prochaine = this.gt + 1300;
    this.fx('tous', { s: 'boum' }); this.fx(b.d, { eclat: { x: 180, y: 330, c: '#ffa23c', n: 40 }, secousse: 18, flash: '#ffffff', vib: 400 });
    if (this.coeurs[b.d] <= 0) this.sortis.push(b.d);
  }
  lance(b: Bombe, e: number) {
    if (this.gt < b.arr || e < 0 || e === b.d || !this.vivant(e)) return; if (e === b.de && this.gt < b.arr + 1000) { this.fx(b.d, { s: 'rate', pop: { x: 180, y: 250, t: ['Pas de retour !', 'No returns!', 'ممنوع الإرجاع!'], c: '#ffd24a' } }); return; }
    if (b.colle > 0) { b.colle--; this.fx(b.d, { s: 'bulle', secousse: 5 }); if (b.colle) return; }
    const p = this.plan.places[b.d], q = this.plan.places[e]; b.de = b.d; b.a = Math.atan2(q.y - p.y, q.x - p.x); b.d = e; b.arr = this.gt + SAUT; b.t0 = this.gt; this.fx(b.de, { s: 'lance' }); this.fx(e, { vib: 30 });
  }
  touche(d: number, e: Evt) {
    if (e.id[0] === 'f' && e.e === 'd') { const b = this.b.find(x => x.d === d && this.gt >= x.arr); if (b) this.lance(b, +e.id.slice(1)); return; }
    if (e.id[0] !== 'b') return; const b = this.b.find(x => x.id === +e.id.slice(1) && x.d === d); if (!b) return;
    if (e.e === 'd') { if (b.colle > 0 && this.gt >= b.arr) { b.colle--; this.fx(d, { s: 'bulle', secousse: 5 }); } return; }
    const v = Math.hypot(e.vx ?? 0, e.vy ?? 0); if (v < 160 || b.colle > 0) return; let dx = e.vx!, dy = e.vy!; if (this.plan.places[d].rot) { dx = -dx; dy = -dy; } const a = Math.atan2(dy, dx);
    const V = voisinsVivants(this.plan, d, this.vivant).map(x => ({ d: x.d, e: Math.abs(Math.atan2(Math.sin(x.a - a), Math.cos(x.a - a))) })).sort((p, q) => p.e - q.e)[0]; if (!V || V.e > 1.3) return;
    if (this.env.difficile && v < 420) { this.fx(d, { pop: { x: 180, y: 250, t: ['Trop mou !', 'Too weak!', 'رمية ضعيفة!'], c: '#ff9a8a' } }); this.explose(b); return; }
    this.lance(b, V.d);
  }
  vue(d: number) { return { h: this.coeurs[d], viv: this.viv, b: this.b.filter(b => b.d === d).map(b => ({ id: b.id, arr: Math.round(b.arr), a: b.a + (this.plan.places[d].rot ? Math.PI : 0), de: b.de, colle: b.colle, n: b.t0 === b.arr ? 1 : 0 })), bo: this.boum.find(x => x.d === d)?.t ?? 0 }; }
  robot(i: number) { const b = this.b.find(x => x.d === i && this.gt > x.arr + 350); if (b && this.rng.b(0.4)) { const V = voisinsVivants(this.plan, i, this.vivant).filter(v => v.d !== b.de || this.gt > b.arr + 1000); if (V.length) this.lance(b, this.rng.pick(V).d); } }
}

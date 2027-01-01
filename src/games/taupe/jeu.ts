import { Jeu, t3, type Env } from '../../server/jeu.ts';
import type { Evt } from '../../shared/types.ts';
interface Taupe { id: number; d: number; h: number; c: number; t: number; dur: number; pv: number; or?: boolean; k?: number }
const VAGUE = 15000, PAUSE = 3000;
/** La Taupe : trois vagues de 15 s. La dorée change de béret sans arrêt, elle vaut 3 pour la couleur touchée. */
export class TaupeJeu extends Jeu {
  m: Taupe[] = []; nid = 1; prochaine = 0; vague = 0; ech: { a: number; b: number; fin: number } | null = null; faitEch = 0; orFait = -1;
  constructor(e: Env) { super('taupe', e); this.secs = (VAGUE * 3 + PAUSE * 2) / 1000; }
  debut() {}
  get v() { return Math.min(2, Math.floor(this.gt / (VAGUE + PAUSE))); }
  get enPause() { return this.gt % (VAGUE + PAUSE) > VAGUE; }
  /** Siège, ou -1 pour un béret qui n'est à personne (en solo). */
  couleurDe(m: Taupe) { return m.or ? Math.floor((this.gt - m.t) / 380 + m.id) % this.n : m.c; }
  tick() {
    if (this.gt >= this.secs * 1000) return this.fin();
    for (const m of this.m) if (!m.k && this.gt > m.t + m.dur) m.k = this.gt;
    this.m = this.m.filter(m => !m.k || this.gt < m.k + 250);
    if (this.enPause) { this.m.forEach(m => { m.k ||= this.gt; }); return; }
    const v = this.v;
    if (v !== this.vague) { this.vague = v; this.faitEch = 0; this.fx('tous', { s: 'gong' }); }
    if (v === 2 && this.actifs().length > 2 && !this.ech && this.faitEch < 2 && this.gt % 18000 > 3500 + this.faitEch * 6000) {
      const [a, b] = this.rng.sample(this.actifs(), 2); this.ech = { a, b, fin: this.gt + 3000 }; this.faitEch++; this.fx('tous', { s: 'echange' });
    }
    if (this.ech && this.gt > this.ech.fin) this.ech = null;
    if (this.gt >= this.prochaine) {
      const act = this.actifs(); if (!act.length) return this.fin();
      this.prochaine = this.gt + [640, 500, 380][v] / Math.max(1, act.length * 0.62) * this.rng.r(0.7, 1.3);
      const libres: [number, number][] = [];
      for (const d of act) { const pris = this.m.filter(m => m.d === d); if (pris.length < 4) for (let h = 0; h < 6; h++) if (!pris.some(m => m.h === h)) libres.push([d, h]); }
      if (!libres.length) return;
      const [d, h] = this.rng.pick(libres), or = this.orFait < v && this.gt % 18000 > 7000 && this.rng.b(0.15);
      if (or) this.orFait = v;
      const moins = this.rng.shuffle(act).sort((a, b) => this.m.filter(m => m.c === a).length - this.m.filter(m => m.c === b).length)[0];
      const c = this.n === 1 && this.rng.b(0.35) ? -1 : moins;
      this.m.push({ id: this.nid++, d, h, c, t: this.gt, dur: or ? 2600 : this.n === 1 ? [1300, 1050, 850][v] : [1600, 1300, 1000][v], pv: v >= 1 && !or && this.rng.b(0.3) ? 2 : 1, or });
    }
  }
  touche(d: number, e: Evt) {
    if (e.e !== 'd' || e.id[0] !== 'm') return;
    const m = this.m.find(x => x.id === +e.id.slice(1) && x.d === d); if (!m || m.k) return;
    const x = 95 + (m.h % 2) * 170, y = 205 + Math.floor(m.h / 2) * 170;
    if (--m.pv > 0) { this.fx(d, { s: 'casque', eclat: { x, y: y - 30, c: '#c8ccd8' } }); return; }
    m.k = this.gt; let c = this.couleurDe(m);
    if (c < 0) { this.score[0]--; this.fx(d, { s: 'rate', pop: { x, y: y - 50, t: '-1', c: '#ff9a8a' }, secousse: 4 }); return; }
    if (this.ech) c = c === this.ech.a ? this.ech.b : c === this.ech.b ? this.ech.a : c;
    this.score[c] += m.or ? 3 : 1; this.stat(c, 'taupes');
    this.fx(d, { s: m.or ? 'or' : 'toc', eclat: { x, y: y - 20, c: m.or ? '#ffd24a' : this.coul(c).mid }, pop: { x, y: y - 50, t: m.or ? '+3' : '+1', c: this.coul(c).light } });
  }
  vue(d: number) {
    const pal = (c: number) => (c < 0 ? (this.j[0].c + 1 + (this.m.length % 3)) % 8 : this.j[c].c);
    return {
      v: this.v, pause: this.enPause, ech: this.ech && [this.j[this.ech.a].c, this.j[this.ech.b].c], pts: this.score[d], cs: this.j.map(j => j.c),
      m: this.m.filter(m => m.d === d).map(m => ({ id: m.id, h: m.h, c: m.c < 0 ? (this.j[0].c + 1 + m.id % 3) % 8 : pal(m.c), t: Math.round(m.t), dur: m.dur, pv: m.pv, or: m.or ? 1 : 0, k: m.k ? Math.round(m.k) : 0 })),
    };
  }
  robot(i: number) {
    for (const m of this.m) if (!m.k && this.gt > m.t + 450 && this.couleurDe(m) === i && this.rng.b(0.28)) { this.touche(m.d, { e: 'd', id: 'm' + m.id, p: 90 + i, x: 0, y: 0, t: this.gt }); return; }
  }
}

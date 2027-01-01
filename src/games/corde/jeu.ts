import { Jeu, type Env } from '../../server/jeu.ts';
import type { Pad } from '../../shared/types.ts';
/** Tir à la corde : elle n'avance que si toute l'équipe appuie dans le même quart de seconde. */
export class CordeJeu extends Jeu {
  eq: number[]; x = 0; der: number[]; tire: { t: number; e: number; n: number }[] = []; ph: 'pret' | 'jeu' | 'fin' = 'pret'; t0 = 0; v: [number, number] = [0, 0]; g = -1; rate: number[]; m = 0;
  constructor(e: Env) { super('corde', e); const o = this.rng.shuffle([...Array(this.n).keys()]); this.eq = Array(this.n); o.forEach((i, k) => { this.eq[i] = k % 2; }); this.der = Array(this.n).fill(-9999); this.rate = Array(this.n).fill(0); this.secs = 80; }
  debut() {}
  eqv(e: number) { return this.actifs().filter(i => this.eq[i] === e); }
  tick() {
    const e = this.gt - this.t0; if (this.ph === 'pret') { if (e > 3000) { this.ph = 'jeu'; this.t0 = this.gt; this.fx('tous', { s: 'sifflet' }); } return; } if (this.ph === 'fin') { if (e > 3000) { if (this.v[0] >= 2 || this.v[1] >= 2 || ++this.m >= 3) { const w = this.v[0] === this.v[1] ? -1 : this.v[0] > this.v[1] ? 0 : 1; this.score = this.eq.map(q => (w < 0 ? 1 : q === w ? 2 : 0)); this.points = this.eq.map(q => (w < 0 ? 3 : q === w ? 5 : 1)); return this.fin(); } this.x = 0; this.ph = 'pret'; this.t0 = this.gt; } return; }
    this.tire = this.tire.filter(t => this.gt - t.t < 700); if (!this.eqv(0).length || !this.eqv(1).length) this.x = this.eqv(0).length ? 100 : -100; if (Math.abs(this.x) >= 100 || e > 22000) { this.g = this.x === 0 ? this.rng.i(2) : this.x > 0 ? 0 : 1; this.v[this.g]++; this.ph = 'fin'; this.t0 = this.gt; this.fx('tous', { s: 'bravo' }); this.fx('ecran', { secousse: 14 }); }
  }
  manette(i: number, m: any) {
    if (this.ph !== 'jeu' || m.b !== 'a' || m.e !== 'd') return; const t = m.t ?? this.gt; if (t - this.der[i] < 140) return; this.der[i] = t; const E = this.eq[i], L = this.eqv(E); if (L.every(k => Math.abs(t - this.der[k]) <= 250)) { const ec = Math.max(...L.map(k => this.der[k])) - Math.min(...L.map(k => this.der[k])), f = (9 + (1 - ec / 250) * 6) * (1 + 0.12 * (L.length - this.eqv(1 - E).length)); this.x += E ? -f : f; L.forEach(k => { this.der[k] = -9999; this.fx(k, { s: 'toc', flash: '#ffffff' }); }); this.tire.push({ t: this.gt, e: E, n: Math.round(f) }); this.fx('ecran', { s: 'choc', secousse: 4 }); } else this.fx(i, { s: 'tic' });
  }
  ecran() { return { ph: this.ph, t: this.t0, x: Math.round(this.x), eq: this.eq, js: this.j.map(j => j.id), v: this.v, g: this.ph === 'fin' ? this.g : -1, ti: this.tire.map(t => [t.t, t.e]), a: this.der.map(d => (this.gt - d < 200 ? 1 : 0)), m: this.m }; }
  pad(i: number): Pad { const E = this.eq[i], o = this.eqv(E).filter(k => k !== i).map(k => this.j[k].nom).join(', '); return { titre: E ? ['Équipe de droite', 'Right team', 'فريق اليمين'] : ['Équipe de gauche', 'Left team', 'فريق اليسار'], sous: [`Avec ${o}. Appuyez ensemble, criez le rythme.`, `With ${o}. Press together, shout the beat.`, `مع ${o}. اضغطوا معا واصرخوا بالإيقاع.`], blocs: this.ph === 'fin' ? [] : [{ k: 'boutons', a: { t: ['HO HISSE', 'HEAVE', 'هيا هوب'], c: this.j[i].c, off: this.ph !== 'jeu' } }] }; }
  robot(i: number) { if (this.ph !== 'jeu') return; const E = this.eq[i], p = Math.floor((this.gt + E * 130) / (620 + E * 30 + this.m * 20)); if (this.rate[i] !== p && this.rng.b(0.88)) { this.rate[i] = p; this.manette(i, { b: 'a', e: 'd', t: this.gt + this.rng.r(-50, 50) }); } }
}

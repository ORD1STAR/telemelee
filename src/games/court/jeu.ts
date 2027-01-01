import { Jeu, type Env } from '../../server/jeu.ts';
import type { Pad } from '../../shared/types.ts';
interface Duel { a: number; b: number; x: number; t0: number; ph: 'pari' | 'duel' | 'fin'; der: number[]; co: number[]; bl: number[]; serie: number[]; inv: boolean; g: number; paris: Record<number, number> }
const T = { pari: 5000, duel: 10000, fin: 3000 };
/** Court-circuit : deux duellistes, gauche, droite, gauche, droite. Les autres parient. */
export class CourtJeu extends Jeu {
  q: [number, number][] = []; d!: Duel; k = 0; vict: number[];
  constructor(e: Env) { super('court', e); this.vict = Array(this.n).fill(0); this.secs = this.n === 1 ? 20 : this.nb * 18; }
  get nb() { return this.n === 2 ? 3 : this.n <= 4 ? 4 : this.n <= 6 ? 3 : 4; }
  debut() { if (this.n === 1) this.q = [[0, 0]]; else if (this.n === 2) this.q = [[0, 1], [0, 1], [0, 1]]; else { const o = this.rng.shuffle([...Array(this.n).keys()]); for (let i = 0; this.q.length < this.nb; i += 2) this.q.push([o[i % this.n], o[(i + 1) % this.n]]); } this.suivant(); }
  suivant() { let p = this.q[this.k]; while (p && p.some(i => this.hors[i])) p = this.q[++this.k]; if (!p || (this.n === 2 && Math.max(...this.vict) >= 2)) return this.fin(); this.d = { a: p[0], b: p[1], x: 0, t0: this.gt, ph: 'pari', der: [0, 0], co: [0, 0], bl: [0, 0], serie: [0, 0], inv: false, g: -1, paris: {} }; }
  tick(dt: number) {
    const d = this.d; if (!d) return; const e = this.gt - d.t0; if (d.ph === 'pari' && e > (this.n < 3 ? 3000 : T.pari)) { d.ph = 'duel'; d.t0 = this.gt; this.fx('tous', { s: 'gong' }); }
    else if (d.ph === 'duel') { if (!d.inv && e > 5500 && this.k % 2 === 1) { d.inv = true; d.der = [0, 0]; this.fx('tous', { s: 'echange' }); } if (this.n > 1) d.x *= 1 - dt / 9000; if (Math.abs(d.x) >= 100 || e > T.duel) this.gagne(); }
    else if (d.ph === 'fin' && e > T.fin) { this.k++; this.suivant(); }
  }
  gagne() {
    const d = this.d; d.ph = 'fin'; d.t0 = this.gt; if (this.n === 1) { this.score[0] = d.co[0]; this.stat(0, 'taps', d.co[0]); this.fx('tous', { s: 'boum' }); return; } const s = d.x > 2 ? 0 : d.x < -2 ? 1 : d.co[0] >= d.co[1] ? 0 : 1; d.g = s ? d.b : d.a; this.score[d.g] += 2; this.vict[d.g]++; for (const [i, v] of Object.entries(d.paris)) if (v === d.g) this.score[+i] += 1;
    this.fx('tous', { s: 'boum' }); this.fx('ecran', { secousse: 16, flash: '#ffffff', eclat: { x: s ? 200 : 760, y: 300, c: '#ffe066', n: 40 } }); this.fx(s ? d.a : d.b, { flash: '#e5484d', vib: 300 });
  }
  manette(i: number, m: any) {
    const d = this.d; if (!d) return; if (m.c === 'pari' && d.ph === 'pari' && i !== d.a && i !== d.b) { const v = +m.v; if (v === d.a || v === d.b) d.paris[i] = v; return; }
    if (d.ph !== 'duel' || m.e !== 'd' || (m.b !== 'a' && m.b !== 'b')) return; const s = i === d.a ? 0 : i === d.b ? 1 : -1; if (s < 0 || this.gt < d.bl[s]) return; const c = m.b === 'a' ? 1 : 2;
    if (d.der[s] === c) { d.bl[s] = this.gt + 500; d.der[s] = 0; d.serie[s] = 0; this.fx(i, { s: 'eclair', flash: '#ffe066', vib: 80 }); this.fx('ecran', { s: 'eclair', eclat: { x: s ? 760 : 200, y: 320, c: '#ffe066' } }); if (this.n > 1) d.x += s ? 5 : -5; else d.co[0] = Math.max(0, d.co[0] - 2); return; }
    d.der[s] = c; d.co[s]++; d.serie[s]++; if (this.n > 1) d.x += (s ? -1 : 1) * (4.2 + Math.min(2, d.serie[s] / 12)); this.fx(i, { s: 'tic' });
  }
  ecran() { const d = this.d; return d ? { ph: d.ph, a: this.j[d.a].id, b: this.j[d.b].id, x: Math.round(d.x), co: d.co, bl: d.bl.map(b => (b > this.gt ? 1 : 0)), inv: d.inv, g: d.g >= 0 ? this.j[d.g].id : '', t: Math.round(d.t0), k: this.k, n: this.n === 1 ? 1 : this.q.length, paris: d.ph === 'pari' ? [Object.keys(d.paris).length] : Object.entries(d.paris).map(([i, v]) => [this.j[+i].id, this.j[v].id]), pts: this.score } : {}; }
  pad(i: number): Pad {
    const d = this.d, s = i === d?.a ? 0 : i === d?.b ? 1 : -1; if (s >= 0) { const o = d.a === i ? d.b : d.a; if (d.ph === 'fin') return { titre: this.n === 1 ? [`${d.co[0]} décharges`, `${d.co[0]} sparks`, `${d.co[0]} شرارة`] : d.g === i ? ['Gagné !', 'You win!', 'فزت!'] : ['Grillé !', 'Fried!', 'احترقت!'], blocs: [] };
      const ga: any = { t: ['Gauche', 'Left', 'يسار'] }, dr: any = { t: ['Droite', 'Right', 'يمين'] }; return { titre: d.ph === 'pari' ? (this.n === 1 ? ['Prépare tes pouces', 'Get your thumbs ready', 'جهز إبهاميك'] : [`Duel contre ${this.j[o].nom}`, `Duel against ${this.j[o].nom}`, `مبارزة ضد ${this.j[o].nom}`]) : d.inv ? ['Inversé ! Commence à droite', 'Flipped! Start right', 'انعكس! ابدأ من اليمين'] : ['Gauche, droite, gauche…', 'Left, right, left…', 'يسار، يمين، يسار…'], sous: ['Deux fois le même côté et tu sautes.', 'Same side twice and you get zapped.', 'الجانب نفسه مرتين يصعقك.'], fin: d.ph === 'duel' ? d.t0 + T.duel : undefined, blocs: [{ k: 'boutons', a: { ...(d.inv ? dr : ga), off: d.ph !== 'duel' }, b: { ...(d.inv ? ga : dr), off: d.ph !== 'duel' } }] }; }
    if (!d) return { blocs: [] }; if (d.ph === 'pari') return { titre: ['Qui va gagner ?', 'Who will win?', 'من سيفوز؟'], sous: ['Un bon pari rapporte un point.', 'A good bet scores one point.', 'الرهان الصحيح يربح نقطة.'], fin: d.t0 + T.pari, blocs: [{ k: 'choisir', id: 'pari', sel: d.paris[i] !== undefined ? String(d.paris[i]) : null, opts: [d.a, d.b].map(x => ({ id: String(x), t: this.j[x].nom, c: this.j[x].c })) }] };
    return { titre: d.ph === 'fin' ? (d.paris[i] === d.g ? ['Bien parié, +1', 'Good bet, +1', 'رهان صحيح، +1'] : ['Raté', 'Missed', 'خسرت الرهان']) : ['Compte à voix haute, mais faux !', 'Count out loud, but wrong!', 'عُدّ بصوت عال، لكن خطأ!'], blocs: [] };
  }
  robot(i: number) { const d = this.d; if (!d) return; if (d.ph === 'pari' && i !== d.a && i !== d.b) { if (d.paris[i] === undefined && this.rng.b(0.2)) d.paris[i] = this.rng.b() ? d.a : d.b; return; } const s = i === d.a ? 0 : i === d.b ? 1 : -1; if (s < 0 || d.ph !== 'duel') return; if (this.rng.b(0.85)) this.manette(i, { b: this.rng.b(0.95) ? (d.der[s] === 1 ? 'b' : 'a') : 'a', e: 'd' }); }
}

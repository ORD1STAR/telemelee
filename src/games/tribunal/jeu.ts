import { Jeu, type Env } from '../../server/jeu.ts';
import type { Evt, T3 } from '../../shared/types.ts';
import { ACCUSATIONS } from '../../content/tribunal.ts';
type Ph = 'question' | 'compte' | 'vote' | 'defense' | 'revote' | 'verdict'; const D: Record<Ph, number> = { question: 4500, compte: 3000, vote: 5000, defense: 10000, revote: 6000, verdict: 5000 };
/** Le tribunal : un doigt sur le téléphone du coupable, une défense, et on revote. */
export class TribunalJeu extends Jeu {
  ph: Ph = 'question'; t0 = 0; k = 0; qs: T3[]; doigts: Map<string, number> = new Map(); max: number[]; acc = -1; coup = false; n1 = 0; n2 = 0;
  constructor(e: Env) { super('tribunal', e); this.qs = this.neufs('tribunal', ACCUSATIONS, 3, x => x[0]); this.max = Array(this.n).fill(0); this.secs = 105; }
  debut() {}
  va(p: Ph) { this.ph = p; this.t0 = this.gt; if (p === 'vote' || p === 'revote') { this.doigts.clear(); this.max = Array(this.n).fill(0); this.fx('tous', { s: 'gong' }); } if (p === 'compte') this.fx('tous', { s: 'bip' }); }
  tick() {
    const e = this.gt - this.t0; if (this.ph === 'compte' && e % 1000 < 50 && e > 200) this.fx('tous', { s: 'bip' }); if ((this.ph === 'vote' || this.ph === 'revote')) { const c = this.compteD(); c.forEach((x, d) => { this.max[d] = Math.max(this.max[d], Math.min(x, this.n)); }); } if (e < D[this.ph]) return;
    switch (this.ph) {
      case 'question': return this.va('compte'); case 'compte': return this.va('vote'); case 'defense': return this.va('revote');
      case 'vote': { const m = Math.max(...this.max); this.n1 = m; if (!m) { this.acc = -1; this.coup = false; this.n2 = 0; return this.juge(); } const L = this.max.map((x, d) => (x === m ? d : -1)).filter(d => d >= 0); this.acc = this.rng.pick(L); this.fx('tous', { s: 'marteau' }); this.fx(this.acc, { flash: '#e5484d', vib: 300 }); return this.va('defense'); }
      case 'revote': this.n2 = this.max[this.acc]; this.coup = this.n2 > (this.n - 1) / 2; return this.juge();
      case 'verdict': if (++this.k >= 3) return this.fin(); this.acc = -1; this.va('question');
    }
  }
  compteD() { const c = Array(this.n).fill(0); for (const d of this.doigts.values()) c[d]++; return c; }
  juge() { for (const i of this.actifs()) this.score[i] += i === this.acc ? (this.coup ? 0 : 3) : this.acc < 0 ? 0 : this.coup ? 2 : 1; if (this.acc >= 0) { this.fx('tous', { s: this.coup ? 'huees' : 'bravo' }); this.fx('tous', { s: 'marteau' }); } this.va('verdict'); }
  touche(d: number, e: Evt) { if (e.id !== 'z') return; const c = d + ':' + e.p; if (e.e === 'u') { this.doigts.delete(c); return; } if (this.ph === 'vote' || (this.ph === 'revote' && d === this.acc)) { this.doigts.set(c, d); this.fx(d, { s: 'toc' }); } }
  vue(d: number) { const mont = this.ph === 'defense' || this.ph === 'revote' || this.ph === 'verdict'; return { ph: this.ph, t: Math.round(this.t0), q: this.qs[this.k], k: this.k, moi: d === this.acc, nom: mont && this.acc >= 0 ? this.j[this.acc].nom : '', ac: mont && this.acc >= 0 ? this.j[this.acc].c : -1, n: this.ph === 'vote' || (this.ph === 'revote' && d === this.acc) ? this.compteD()[d] : 0, n1: this.n1, n2: this.n2, coup: this.coup }; }
  robot(i: number) { const k = 'r:' + i; if (this.ph === 'vote' && !this.doigts.has(k) && this.rng.b(0.25)) { const o = this.actifs().filter(x => x !== i); this.doigts.set(k, this.rng.b(0.4) ? o[(this.k * 3 + this.qs[this.k][0].length) % o.length] : this.rng.pick(o)); } if (this.ph === 'revote' && i !== this.acc && !this.doigts.has(k) && this.rng.b(0.1)) this.doigts.set(k, this.acc); }
}

import { Jeu, type Env } from '../../server/jeu.ts';
import type { Evt } from '../../shared/types.ts';
/** Écho : la suite s'allonge, le groupe la refait à plusieurs mains. Deux fautes et c'est fini. */
export class EchoJeu extends Jeu {
  suite: number[] = []; ph: 'montre' | 'refais' | 'choisis' | 'ok' = 'ok'; t0 = 0; i = 0; fautes = 0; best = 0; allume = -1; allT = 0; k: number; vit = 620; faute = 0;
  constructor(e: Env) { super('echo', e); this.k = this.n === 1 ? 4 : this.n <= 3 ? 2 : 1; this.secs = 150; }
  get np() { return this.n * this.k; }
  debut() { for (let i = 0; i < 2; i++) this.plus(); this.t0 = this.gt; }
  plus(p?: number) { let x = p ?? this.rng.i(this.np); if (p === undefined && x === this.suite.at(-1) && this.rng.b(0.7)) x = (x + 1) % this.np; this.suite.push(x); }
  tick() {
    const e = this.gt - this.t0; if (this.gt > this.secs * 1000) return this.stop(); this.vit = Math.max(300, 640 - this.suite.length * 24);
    if (this.ph === 'ok' && e > 1100) { this.ph = 'montre'; this.t0 = this.gt; this.i = 0; this.allume = -1; }
    else if (this.ph === 'montre') { const k = Math.floor(e / this.vit); if (k >= this.suite.length) { if (e > this.suite.length * this.vit + 200) { this.ph = 'refais'; this.t0 = this.gt; this.i = 0; this.allume = -1; this.fx('tous', { s: 'gong' }); } } else if (this.i === k) { this.i++; this.flash(this.suite[k]); } }
    else if (this.ph === 'refais' && e > 6000) this.erreur(); if (this.allume >= 0 && this.gt > this.allT + Math.min(380, this.vit * 0.7)) this.allume = -1;
  }
  flash(p: number) { this.allume = p; this.allT = this.gt; this.fx(Math.floor(p / this.k), { s: 'arrivee' + (p % 8) }); }
  erreur() { this.fautes++; this.faute = this.gt; this.fx('tous', { s: 'faux', secousse: 10 }); if (this.fautes >= 2) return this.stop(); this.ph = 'choisis'; this.t0 = this.gt; this.suite = this.suite.slice(0, Math.max(2, this.suite.length - 1)); this.dans(5000, () => { if (this.ph === 'choisis') { this.plus(); this.ph = 'ok'; this.t0 = this.gt; } }); }
  stop() { this.score = this.score.map(() => this.best); if (this.n > 1) this.groupe(this.best >= 9 ? 5 : this.best >= 6 ? 3 : 1); this.fin(); }
  touche(d: number, e: Evt) {
    if (e.e !== 'd' || e.id[0] !== 'e') return; const p = d * this.k + (+e.id.slice(1) % this.k); if (this.ph === 'choisis') { if (this.gt - this.t0 < 500) return; this.plus(p); this.flash(p); this.ph = 'ok'; this.t0 = this.gt; return; }
    if (this.ph !== 'refais') return; if (this.suite[this.i] !== p) { this.fx(d, { flash: '#e5484d' }); return this.erreur(); } this.flash(p); this.t0 = this.gt; if (++this.i >= this.suite.length) { this.best = Math.max(this.best, this.suite.length); this.plus(); this.ph = 'ok'; this.t0 = this.gt; this.fx('tous', { s: 'trouve' }); }
  }
  record() { return this.best; }
  vue(d: number) { const a = this.allume >= 0 && Math.floor(this.allume / this.k) === d ? this.allume % this.k : -1; return { k: this.k, a, ph: this.ph, l: this.suite.length, i: this.ph === 'refais' ? this.i : 0, f: this.fautes, b: this.best, t: this.ph === 'refais' ? Math.round(this.t0) : 0 }; }
  robot(i: number) { if (this.ph === 'refais' && this.gt - this.t0 > 250) { const p = this.suite[this.i]; if (Math.floor(p / this.k) === i && this.rng.b(0.7)) this.touche(i, { e: 'd', id: 'e' + (this.rng.b(0.985) ? p % this.k : (p + 1) % this.k), p: 0, x: 0, y: 0, t: this.gt }); } else if (this.ph === 'choisis' && this.rng.b(0.1)) this.touche(i, { e: 'd', id: 'e0', p: 0, x: 0, y: 0, t: this.gt }); if (this.ph === 'refais' && this.rng.b(0.004)) this.erreur(); }
}

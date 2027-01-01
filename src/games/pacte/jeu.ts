import { Jeu, type Env } from '../../server/jeu.ts';
import type { Evt } from '../../shared/types.ts';
type Ph = 'parle' | 'doigt' | 'montre'; const D: Record<Ph, number> = { parle: 10000, doigt: 5000, montre: 5500 };
/** Le pacte : partager rapporte 3 chacun, trahir 5, se trahir tous les deux zéro. */
export class PacteJeu extends Jeu {
  ph: Ph = 'parle'; t0 = 0; m = 0; gr: number[][] = []; sur: number[] = []; choix: (string | null)[] = []; gains: number[] = []; vus = new Set<string>();
  constructor(e: Env) { super('pacte', e); this.secs = (D.parle + D.doigt + D.montre) * 3 / 1000; }
  debut() { this.tour(); }
  tour() {
    const V = this.actifs(); let mieux: number[] = [], bs = 1e9; for (let k = 0; k < 12; k++) { const o = this.rng.shuffle(V); let s = 0; for (let i = 0; i + 1 < o.length; i += 2) if (this.vus.has([o[i], o[i + 1]].sort().join())) s++; if (s < bs) { bs = s; mieux = o; } }
    this.gr = []; for (let i = 0; i < mieux.length; i += 2) this.gr.push(mieux.slice(i, i + 2)); if (this.gr.length > 1 && this.gr.at(-1)!.length === 1) { const s = this.gr.pop()!; this.gr.at(-1)!.push(s[0]); } for (const g of this.gr) this.vus.add(g.slice(0, 2).sort().join());
    this.sur = Array(this.n).fill(-1); for (const g of this.gr) g.forEach((i, k) => { if (g.length > 1) this.sur[i] = g[(k + 1) % g.length]; });   // téléphone où i pose son doigt
    this.choix = Array(this.n).fill(null); this.gains = Array(this.n).fill(0); this.va('parle');
  }
  va(p: Ph) { this.ph = p; this.t0 = this.gt; if (p === 'doigt') this.fx('tous', { s: 'gong' }); }
  tick() {
    if (this.gt - this.t0 < D[this.ph]) return; if (this.ph === 'parle') return this.va('doigt'); if (this.ph === 'doigt') { this.compte(); return this.va('montre'); }
    if (++this.m >= 3) return this.fin(); this.tour();
  }
  compte() {
    const k = this.m === 2 ? 2 : 1; for (const g of this.gr) {
      if (g.length < 2) { this.gains[g[0]] = 2; this.score[g[0]] += 2; continue; } const v = g.filter(i => this.choix[i] === 'v');
      for (const i of g) { let p = 0; if (!v.length) p = this.choix[i] ? 3 : 0; else if (v.length === 1) p = i === v[0] ? 5 : 0; this.gains[i] = p * k; this.score[i] += p * k; }
      if (v.length === 1) { this.stat(v[0], 'trahis'); this.mus = { on: false, rate: 1 }; this.fx('tous', { s: 'gong' }); this.dans(1100, () => { this.mus = { on: true, rate: 1 }; }); g.filter(i => i !== v[0]).forEach(i => this.fx(i, { s: 'huees', flash: '#e5484d', vib: 200 })); this.fx(v[0], { s: 'or' }); } else if (!v.length) g.forEach(i => this.fx(i, { s: 'bravo' })); else g.forEach(i => this.fx(i, { s: 'faux', secousse: 8 }));
    }
  }
  touche(d: number, e: Evt) { if (this.ph !== 'doigt' || (e.id !== 'zp' && e.id !== 'zv')) return; const i = this.sur.indexOf(d); if (i < 0) return; this.choix[i] = e.e === 'd' ? (e.id === 'zv' ? 'v' : 'p') : null; }
  vue(d: number) {
    const i = this.sur.indexOf(d), gr = this.gr.find(g => g.includes(d)) ?? [], o: any = { ph: this.ph, t: Math.round(this.t0), du: D[this.ph], m: this.m, gr: gr.map(x => this.j[x].id), vers: this.sur[d] >= 0 ? this.j[this.sur[d]].id : '', qui: i >= 0 ? this.j[i].id : '', pose: i >= 0 && !!this.choix[i] };
    if (this.ph === 'montre') o.r = gr.map(x => ({ id: this.j[x].id, ch: this.choix[x], g: this.gains[x] })); return o;
  }
  robot(i: number) { if (this.ph === 'doigt' && !this.choix[i] && this.sur[i] >= 0 && this.rng.b(0.3)) this.choix[i] = this.rng.b(0.42) ? 'v' : 'p'; }
}

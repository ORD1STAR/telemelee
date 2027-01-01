import { Jeu, type Env } from '../../server/jeu.ts';
import type { Pad } from '../../shared/types.ts';
import { QUESTIONS, THEMES, type Question } from '../../content/quiz.ts';
type Ph = 'mise' | 'question' | 'reponse'; const D: Record<Ph, number> = { mise: 7000, question: 10000, reponse: 4500 };
/** Quiz éclair : on mise en ne voyant que le thème. Une erreur, et la mise part au plus rapide. */
export class QuizJeu extends Jeu {
  ph: Ph = 'mise'; t0 = 0; k = 0; Q: Question[]; mise: number[]; rep: { r: number; t: number }[]; ordre: number[][]; gains: number[];
  constructor(e: Env) { super('quiz', e); const th = this.rng.shuffle([...Array(THEMES.length).keys()]).slice(0, 6); this.Q = th.map(t => this.neufs('quiz', QUESTIONS.filter(q => q.th === t), 1, x => x.q[0])[0]); this.ordre = this.Q.map(() => this.rng.shuffle([0, 1, 2, 3])); this.score = Array(this.n).fill(10); this.mise = Array(this.n).fill(0); this.rep = []; this.gains = []; this.secs = 129; this.raz(); }
  raz() { this.mise = Array(this.n).fill(0); this.rep = Array.from({ length: this.n }, () => ({ r: -1, t: 0 })); this.gains = Array(this.n).fill(0); }
  debut() {}
  tick() {
    const e = this.gt - this.t0, V = this.actifs(); if (this.ph === 'mise' && e > 1500 && V.every(i => this.mise[i])) this.t0 -= D.mise; if (this.ph === 'question' && e > 800 && V.every(i => this.rep[i].r >= 0)) this.t0 -= D.question; if (this.gt - this.t0 < D[this.ph]) return;
    if (this.ph === 'mise') { V.forEach(i => { if (!this.mise[i]) this.mise[i] = 1; }); this.ph = 'question'; this.fx('tous', { s: 'gong' }); }
    else if (this.ph === 'question') { const bon = V.filter(i => this.ok(i)).sort((a, b) => this.rep[a].t - this.rep[b].t), vite = bon[0]; for (const i of V) { const m = Math.min(this.mise[i], Math.max(1, this.score[i])); if (this.ok(i)) this.gains[i] += m; else { const p = Math.min(m, this.score[i]); this.gains[i] -= p; if (vite !== undefined) this.gains[vite] += p; } } V.forEach(i => { this.score[i] += this.gains[i]; this.fx(i, { s: this.ok(i) ? 'juste' : 'faux' }); }); this.ph = 'reponse'; }
    else { if (this.k >= this.Q.length - 1) return this.fin(); this.k++; this.raz(); this.ph = 'mise'; } this.t0 = this.gt;
  }
  ok(i: number) { return this.rep[i].r === 0; }
  manette(i: number, m: any) { if (this.ph === 'mise' && m.c === 'm') { const v = +m.v; if ([1, 2, 3, 5].includes(v) && v <= Math.max(1, this.score[i])) this.mise[i] = v; } else if (this.ph === 'question' && m.c === 'r' && this.rep[i].r < 0) { const v = +m.v; if (v >= 0 && v < 4) { this.rep[i] = { r: this.ordre[this.k][v], t: m.t ?? this.gt }; } } }
  ecran() { const q = this.Q[Math.min(this.k, 5)], o: any = { ph: this.ph, t: this.t0, du: D[this.ph], k: this.k, th: q.th, js: this.j.map(j => j.id), s: this.score, pr: this.ph === 'mise' ? this.mise.map(m => (m ? 1 : 0)) : this.rep.map(r => (r.r >= 0 ? 1 : 0)) }; if (this.ph !== 'mise') { o.q = q.q; o.r = this.ordre[this.k].map(x => q.r[x]); } if (this.ph === 'reponse') { o.b = this.ordre[this.k].indexOf(0); o.rep = this.rep.map(r => (r.r < 0 ? -1 : this.ordre[this.k].indexOf(r.r))); o.g = this.gains; o.m = this.mise; } return o; }
  pad(i: number): Pad {
    const q = this.Q[Math.min(this.k, 5)], f = this.t0 + D[this.ph]; if (this.ph === 'mise') return { titre: THEMES[q.th], sous: [`Tu as ${this.score[i]} points. Combien en mises-tu ?`, `You have ${this.score[i]} points. How many do you bet?`, `لديك ${this.score[i]} نقطة. بكم تراهن؟`], fin: f, blocs: [{ k: 'choisir', id: 'm', cols: 2, sel: this.mise[i] ? String(this.mise[i]) : null, opts: [1, 2, 3, 5].map(v => ({ id: String(v), t: String(v), off: v > Math.max(1, this.score[i]) })) }] };
    if (this.ph === 'question') return { sous: q.q, fin: f, blocs: [{ k: 'choisir', id: 'r', cols: 1, sel: this.rep[i].r >= 0 ? String(this.ordre[this.k].indexOf(this.rep[i].r)) : null, opts: this.ordre[this.k].map((x, n) => ({ id: String(n), t: q.r[x], off: this.rep[i].r >= 0 && this.ordre[this.k].indexOf(this.rep[i].r) !== n })) }] };
    const g = this.gains[i]; return { titre: g >= 0 ? [`+${g}`, `+${g}`, `+${g}`] : [`${g}`, `${g}`, `${g}`], sous: this.ok(i) ? ['Bonne réponse', 'Correct', 'إجابة صحيحة'] : ['Ta mise s’envole', 'There goes your bet', 'طار رهانك'], blocs: [] };
  }
  robot(i: number) { if (this.ph === 'mise' && !this.mise[i] && this.rng.b(0.15)) this.manette(i, { c: 'm', v: this.rng.pick([1, 2, 3, 5]) }); else if (this.ph === 'question' && this.rep[i].r < 0 && this.gt - this.t0 > 2200 && this.rng.b(0.1)) { const p = [0.35, 0.55, 0.8][(this.env as any).niveau ?? 1] ?? 0.55; this.rep[i] = { r: this.rng.b(p) ? 0 : 1 + this.rng.i(3), t: this.gt }; } }
}

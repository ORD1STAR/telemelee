import { Jeu, type Env } from '../../server/jeu.ts';
import type { Pad, T3 } from '../../shared/types.ts';
import { DROLES, REP_ROBOT } from '../../content/quiadit.ts';
type Ph = 'ecrit' | 'devine' | 'montre'; const D: Record<Ph, number> = { ecrit: 45000, devine: 13000, montre: 5500 };
/** Qui a dit ça ? On écrit, puis on cherche qui a écrit quoi. */
export class QuiaditJeu extends Jeu {
  ph: Ph = 'ecrit'; t0 = 0; q: T3; rep: string[]; ordre: number[] = []; k = 0; vo: number[]; g: number[]; nb: number;
  constructor(e: Env) { super('quiadit', e); this.q = this.neufs('quiadit', DROLES, 1, x => x[0])[0]; this.rep = Array(this.n).fill(''); this.vo = Array(this.n).fill(-1); this.g = Array(this.n).fill(0); this.nb = Math.min(6, this.n); this.secs = 45 + this.nb * 18.5; }
  debut() {}
  tick() {
    const e = this.gt - this.t0, V = this.actifs(); if (this.ph === 'ecrit') { if (e > D.ecrit || (e > 3000 && V.every(i => this.rep[i]))) { this.ordre = this.rng.shuffle(this.rep.map((r, i) => (r ? i : -1)).filter(i => i >= 0)).slice(0, this.nb); if (!this.ordre.length) return this.fin(); this.va('devine'); } }
    else if (this.ph === 'devine') { const a = this.ordre[this.k]; if (e > D.devine || (e > 2500 && V.every(i => i === a || this.vo[i] >= 0))) { let t = 0; V.forEach(i => { if (i === a) return; if (this.vo[i] === a) { this.g[i] = 2; this.fx(i, { s: 'juste' }); } else { t++; this.fx(i, { s: 'faux' }); } }); this.g[a] = Math.min(3, t); this.g.forEach((x, i) => { this.score[i] += x; }); this.va('montre'); } }
    else if (e > D.montre) { if (this.k >= this.ordre.length - 1) return this.fin(); this.k++; this.va('devine'); this.vo.fill(-1); this.g.fill(0); }
  }
  va(p: Ph) { this.ph = p; this.t0 = this.gt; this.fx('tous', { s: 'carte' }); }
  manette(i: number, m: any) { if (this.ph === 'ecrit' && m.c === 'r' && typeof m.v === 'string' && !this.rep[i]) { this.rep[i] = m.v.replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, 60); } else if (this.ph === 'devine' && m.c === 'v' && i !== this.ordre[this.k]) { const v = +m.v; if (v >= 0 && v < this.n && v !== i) this.vo[i] = v; } }
  ecran() { const a = this.ordre[this.k], o: any = { ph: this.ph, t: this.t0, du: D[this.ph], q: this.q, js: this.j.map(j => j.id), s: this.score, k: this.k, nb: this.ordre.length }; if (this.ph === 'ecrit') o.pr = this.rep.map(r => (r ? 1 : 0)); else { o.r = this.rep[a]; o.pr = this.vo.map(v => (v >= 0 ? 1 : 0)); } if (this.ph === 'montre') { o.a = a; o.vo = this.vo; o.g = this.g; } return o; }
  pad(i: number): Pad {
    const a = this.ordre[this.k]; if (this.ph === 'ecrit') return { titre: this.q, sous: ['Sois drôle. Ou écris comme quelqu’un d’autre.', 'Be funny. Or write like someone else.', 'كن مضحكا. أو اكتب مثل شخص آخر.'], fin: this.t0 + D.ecrit, blocs: [{ k: 'ecrire', id: 'r', max: 60, envoye: this.rep[i] || null, ph: ['Ta réponse', 'Your answer', 'إجابتك'] }] };
    if (this.ph === 'devine') return i === a ? { titre: ['C’est la tienne. Prends l’air innocent.', 'That’s yours. Look innocent.', 'هذه إجابتك. تظاهر بالبراءة.'], blocs: [] } : { titre: ['Qui a écrit ça ?', 'Who wrote this?', 'من كتب هذا؟'], fin: this.t0 + D.devine, blocs: [{ k: 'choisir', id: 'v', cols: 2, sel: this.vo[i] >= 0 ? String(this.vo[i]) : null, opts: this.j.filter(j => j.i !== i).map(j => ({ id: String(j.i), t: j.nom, c: j.c })) }] };
    return { titre: this.g[i] ? [`+${this.g[i]}`, `+${this.g[i]}`, `+${this.g[i]}`] : ['Raté', 'Nope', 'خطأ'], blocs: [] };
  }
  robot(i: number) { if (this.ph === 'ecrit' && !this.rep[i] && this.gt > 6000 && this.rng.b(0.04)) this.rep[i] = this.rng.pick(REP_ROBOT); else if (this.ph === 'devine' && this.vo[i] < 0 && i !== this.ordre[this.k] && this.gt - this.t0 > 2000 && this.rng.b(0.12)) this.vo[i] = this.rng.pick(this.actifs().filter(x => x !== i)); }
}

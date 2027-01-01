import { Jeu, type Env } from '../../server/jeu.ts';
import type { Pad, T3 } from '../../shared/types.ts';
import { BULLES, CONTENU, INVITES } from './invites.ts';
type C = 'n' | 's' | 'p'; interface Tasse { id: number; c: C; servi: number }
type Ph = 'regarde' | 'choisit' | 'montre' | 'parle' | 'boit' | 'revele'; const D: Record<Ph, number> = { regarde: 5000, choisit: 10000, montre: 0, parle: 15000, boit: 6000, revele: 8500 };
const POISONS: Record<number, number[]> = { 3: [1, 1, 1], 4: [1, 2, 2], 5: [1, 2, 2], 6: [2, 2, 3], 7: [2, 3, 3], 8: [2, 3, 4] };
/** Thé Noir, règles du GDD 3 : trois services de deux tasses. */
export class TheJeu extends Jeu {
  ph: Ph = 'regarde'; t0 = 0; tour = 0; passe = 0; T: Tasse[] = []; nid = 1; sait: Map<number, C>[] = []; act: { a: string; c: number; pv: boolean }[] = []; log: { i: number; a: string; c: number; pv?: string; d?: number }[] = []; inv: number[]; pouv: boolean[]; bulle: { i: number; b: number; t: number; tic?: boolean }[] = []; choix: (string | null)[] = []; gains: number[] = []; colle = new Set<number>(); dbl = new Set<number>(); os = new Set<number>(); prets = new Set<number>(); empo: number[];
  constructor(e: Env) { super('the', e); this.inv = this.rng.sample([0, 1, 2, 3, 4, 5, 6, 7], this.n); this.pouv = Array(this.n).fill(!!e.pouvoirs); this.empo = Array(this.n).fill(0); this.secs = 6 * 50 + 24; }
  debut() { this.sert(); }
  get service() { return Math.floor(this.tour / 2); }
  get npo() { return POISONS[Math.max(3, this.n)][this.service]; }
  sert() { const c: C[] = []; for (let i = 0; i < this.npo; i++) c.push('p'); for (let i = 0; i < (this.n >= 6 ? 2 : 1); i++) c.push('s'); while (c.length < this.n) c.push('n'); this.T = this.rng.shuffle(c).map(x => ({ id: this.nid++, c: x, servi: -1 })); this.sait = this.T.map(t => new Map([[t.id, t.c]])); this.choix = Array(this.n).fill(null); this.gains = Array(this.n).fill(0); this.passe = 0; this.colle.clear(); this.dbl.clear(); this.os.clear(); this.bulle = []; this.log = []; this.va('regarde'); this.fx('tous', { s: 'the' }); this.mus = { on: true, rate: [0.92, 1, 1.12][this.service] }; }
  va(p: Ph) { this.ph = p; this.t0 = this.gt; this.prets.clear(); if (p === 'choisit') { this.act = this.j.map(() => ({ a: '', c: -1, pv: false })); this.log = []; } if (p === 'boit') { this.mus = { on: false, rate: 1 }; this.fx('tous', { s: 'tic' }); } }
  get du() { return this.ph === 'montre' ? this.log.length * 1300 + 900 : this.ph === 'regarde' && this.tour === 0 ? 7000 : D[this.ph]; }
  tick() {
    const e = this.gt - this.t0, tous = this.actifs().every(i => this.prets.has(i)); if (this.ph === 'boit' && e % 1000 < 50) this.fx('tous', { s: 'tic' }); if (e < this.du && !(tous && e > 2000)) return;
    switch (this.ph) {
      case 'regarde': return this.va('choisit'); case 'choisit': return this.joue(); case 'montre': if (this.service === 2 && !this.passe) { this.passe = 1; return this.va('choisit'); } return this.va('parle'); case 'parle': return this.va('boit'); case 'boit': return this.compte();
      case 'revele': if (++this.tour >= 6) return this.fin(); this.sert();
    }
  }
  joue() {
    const momie = new Set<number>(); for (let i = 0; i < this.n; i++) { const a = this.act[i]; if (!a.a) a.a = 'g'; if (a.pv && this.inv[i] === 1) momie.add(i); if (a.pv && this.inv[i] === 6) this.colle.add(100 + i); }
    for (const i of this.rng.shuffle([...Array(this.n).keys()])) {
      const a = this.act[i], o = this.rng.shuffle([...Array(this.n).keys()].filter(x => x !== i)); if (!(a.c >= 0) || a.c === i) a.c = o[0]; const L: any = { i, a: a.a, c: a.a === 'g' ? -1 : a.c };
      if (a.pv) { this.pouv[i] = false; const k = this.inv[i]; L.pv = k; if (k === 0) this.voit(i, a.c); else if (k === 2) { const d = o.find(x => x !== a.c)!; if (d !== undefined) { this.change(a.c, d, i); L.d = d; L.c2 = a.c; } } else if (k === 3) { this.T[i].c = this.rng.pick<C>(['n', 'n', 's', 'p']); this.sait.forEach(s => s.delete(this.T[i].id)); this.voit(i, i); } else if (k === 4) { this.voit(i, a.c); this.voit(i, o.find(x => x !== a.c)!); } else if (k === 5) this.os.add(i); else if (k === 7) this.dbl.add(i); }
      if (a.a === 'e') { if (momie.has(a.c) || momie.has(i)) L.bloque = 1; else { this.change(i, a.c, i); if (this.colle.has(100 + a.c)) this.colle.add(i); } } else if (a.a === 'f') this.voit(i, a.c); this.log.push(L);
    } this.va('montre'); this.log.forEach((l, k) => this.dans(600 + k * 1300, () => this.fx('tous', { s: l.a === 'e' ? 'echange' : l.a === 'f' ? 'bulle' : 'pose' })));
  }
  voit(i: number, d: number) { if (this.T[d]) this.sait[i].set(this.T[d].id, this.T[d].c); }
  change(a: number, b: number, par: number) { [this.T[a], this.T[b]] = [this.T[b], this.T[a]]; this.T[a].servi = this.T[b].servi = par; }
  compte() {
    const k = this.service === 2 ? 2 : 1; for (let i = 0; i < this.n; i++) { const t = this.T[i]; let b = this.choix[i] ?? 'b'; if (this.colle.has(i)) b = 'b'; this.choix[i] = b; let g = 0; if (b === 'b') { g = t.c === 'n' ? 1 : t.c === 's' ? 3 : this.os.has(i) ? 0 : -2; if (t.c === 'p' && t.servi >= 0 && t.servi !== i) { this.gains[t.servi] += 2 * k; this.empo[t.servi]++; this.stat(t.servi, 'poisons'); } } else g = t.c === 'p' ? 1 : -1; this.gains[i] += g * k * (this.dbl.has(i) ? 2 : 1); } this.gains.forEach((g, i) => { this.score[i] += g; this.fx(i, { s: this.choix[i] === 'b' ? 'gorgee' : 'renverse', ...(this.choix[i] === 'b' && this.T[i].c === 'p' ? { flash: '#a8ff5a', vib: 300 } : {}) }); }); this.va('revele'); this.mus = { on: true, rate: 0.9 };
  }
  manette(i: number, m: any) {
    if (m.c === 'pret') { this.prets.add(i); return; } if (this.ph === 'choisit') { const a = this.act[i]; if (m.c === 'a' && ['e', 'f', 'g'].includes(m.v)) a.a = m.v; else if (m.c === 'c') { const c = +m.v; if (c >= 0 && c < this.n && c !== i) a.c = c; } else if (m.c === 'pv' && this.pouv[i]) a.pv = !a.pv; if (a.a === 'g' || (a.a && a.c >= 0)) this.prets.add(i); return; }
    if (this.ph === 'parle' && m.c === 'b') { const b = +m.v; if (BULLES[b]) { this.bulle = this.bulle.filter(x => x.i !== i); this.bulle.push({ i, b, t: this.gt }); this.fx('tous', { s: 'bulle' }); } } else if (this.ph === 'boit' && m.c === 'r' && (m.v === 'b' || m.v === 'r')) { this.choix[i] = m.v; }
  }
  ecran() { const o: any = { ph: this.ph, t: this.t0, du: this.du, tour: this.tour, npo: this.npo, js: this.j.map(j => j.id), inv: this.inv, s: this.score, pr: this.ph === 'choisit' || this.ph === 'regarde' ? [...this.prets] : this.ph === 'boit' ? this.choix.map((c, i) => (c ? i : -1)) : [], bu: this.bulle, colle: [...this.colle].filter(x => x < 100) }; if (this.ph === 'montre') o.log = this.log; if (this.ph === 'revele') { o.T = this.T.map(t => t.c); o.ch = this.choix; o.g = this.gains; o.sv = this.T.map(t => t.servi); } return o; }
  pad(i: number): Pad {
    const t = this.T[i], k = this.sait[i]?.get(t?.id), f = this.t0 + this.du, S = (txt: T3, lu = false): any => ({ k: 'secret', gros: k ? CONTENU[k].nom : ['Mystère', 'Mystery', 'لغز'], ic: k === 'p' ? 'te_poison' : k === 's' ? 'te_sucre' : 'cup', c: k === 'p' ? '#2a8a3c' : undefined, t: k ? CONTENU[k].txt : txt, lu }); const I = INVITES[this.inv[i]];
    const autres = [...this.sait[i] ?? []].filter(([id]) => id !== t?.id).map(([id, c]) => ({ d: this.T.findIndex(x => x.id === id), c })).filter(x => x.d >= 0), lang = (l: number) => autres.map(x => `${this.j[x.d].nom} : ${CONTENU[x.c].nom[l]}`).join(', ');
    const note: any[] = autres.length ? [{ k: 'secret', t: [lang(0), lang(1), lang(2)] as T3 }] : [], cibles = this.j.filter(j => j.i !== i).map(j => ({ id: String(j.i), t: j.nom, c: j.c }));
    if (this.ph === 'regarde') return { titre: ['Ta tasse', 'Your cup', 'فنجانك'], sous: [`${this.npo} poison${this.npo > 1 ? 's' : ''} sur la table. Regarde, sans rien montrer.`, `${this.npo} poison${this.npo > 1 ? 's' : ''} on the table. Look, and show nothing.`, `عدد السموم على الطاولة: ${this.npo}. انظر دون أن تُظهر شيئا.`], fin: f, blocs: [S(['', '', '']), { k: 'texte', t: I.nom }, { k: 'choisir', id: 'pret', opts: [{ id: 'ok', t: ['Vu', 'Seen', 'رأيت'] }], sel: this.prets.has(i) ? 'ok' : null }] };
    if (this.ph === 'choisit') { const a = this.act[i], B: any[] = [S(['Tu ne sais pas ce qu’elle contient.', 'You don’t know what’s in it.', 'لا تعرف ما بداخله.']), { k: 'choisir', id: 'a', cols: 3, sel: a.a || null, opts: [{ id: 'e', t: ['Échanger', 'Swap', 'تبديل'], ic: 'te_echanger' }, { id: 'f', t: ['Flairer', 'Sniff', 'شمّ'], ic: 'te_flairer' }, { id: 'g', t: ['Garder', 'Keep', 'احتفاظ'], ic: 'te_garder' }] }]; if (a.a === 'e' || a.a === 'f' || a.pv) B.push({ k: 'choisir', id: 'c', cols: 2, sel: a.c >= 0 ? String(a.c) : null, opts: cibles }); if (this.pouv[i]) B.push({ k: 'choisir', id: 'pv', sel: a.pv ? 'pv' : null, opts: [{ id: 'pv', t: I.pouvoir, sub: I.txt }] }); return { titre: this.passe ? ['Encore une action', 'One more action', 'حركة أخرى'] : ['Que fais-tu ?', 'What do you do?', 'ماذا تفعل؟'], fin: f, blocs: B }; }
    if (this.ph === 'montre') return { titre: ['Regarde bien la table', 'Watch the table', 'راقب الطاولة'], blocs: [...note] };
    if (this.ph === 'parle') return { titre: ['Parle. Mens si tu veux.', 'Talk. Lie if you like.', 'تكلم. واكذب إن شئت.'], fin: f, blocs: [S(['Elle vient d’ailleurs.', 'It came from someone else.', 'جاء من شخص آخر.']), ...note, { k: 'choisir', id: 'b', cols: 3, sel: this.bulle.find(b => b.i === i) ? String(this.bulle.find(b => b.i === i)!.b) : null, opts: BULLES.map((b, q) => ({ id: String(q), t: b })) }] };
    if (this.ph === 'boit') return this.colle.has(i) ? { titre: ['Tasse collante !', 'Sticky cup!', 'فنجان لاصق!'], sous: ['Impossible de la lâcher : tu dois boire.', 'You can’t let go: you have to drink.', 'لا يمكنك تركه: عليك أن تشرب.'], fin: f, blocs: [] } : { titre: ['Boire ou renverser ?', 'Drink or spill?', 'تشرب أم تسكب؟'], fin: f, blocs: [S(['Tu ne sais pas ce qu’elle contient.', 'You don’t know what’s in it.', 'لا تعرف ما بداخله.']), { k: 'choisir', id: 'r', cols: 2, sel: this.choix[i], opts: [{ id: 'b', t: ['Boire', 'Drink', 'اشرب'], ic: 'te_boire' }, { id: 'r', t: ['Renverser', 'Spill', 'اسكب'], ic: 'te_renverser' }] }] };
    const g = this.gains[i]; return { titre: [`${g >= 0 ? '+' : ''}${g}`, `${g >= 0 ? '+' : ''}${g}`, `${g >= 0 ? '+' : ''}${g}`], sous: CONTENU[t.c].nom, blocs: [] };
  }
  robot(i: number) {
    const k = this.sait[i].get(this.T[i]?.id), r = this.rng, o = this.actifs().filter(x => x !== i); if (this.ph === 'regarde') { if (r.b(0.1)) this.prets.add(i); return; }
    if (this.ph === 'choisit' && !this.act[i].a && r.b(0.12)) { const a = this.act[i]; a.c = r.pick(o); a.a = k === 's' ? r.pick(['g', 'g', 'f']) : k === 'p' ? r.pick(['e', 'e', 'e', 'f']) : k === 'n' ? r.pick(['e', 'f', 'g']) : r.pick(['f', 'e', 'g']); if (this.pouv[i] && r.b(0.2)) a.pv = true; this.prets.add(i); }
    else if (this.ph === 'parle' && r.b(0.02)) { const b = k === 'p' ? r.pick([0, 3, 6, 9]) : r.pick([0, 1, 2, 3, 4, 5, 7, 8, 10, 11]); this.manette(i, { c: 'b', v: b }); if (k === 'p' && r.b(0.7)) this.bulle.at(-1)!.tic = true; } else if (this.ph === 'boit' && !this.choix[i] && r.b(0.15)) this.choix[i] = k === 'p' ? 'r' : k ? 'b' : r.b(this.npo / this.n) ? 'r' : 'b';
  }
}

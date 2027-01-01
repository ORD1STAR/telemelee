import { Jeu, type Env } from '../../server/jeu.ts';
import type { Evt, T3 } from '../../shared/types.ts';
import { COULEURS } from '../../shared/colors.ts';
type Ens = number[]; interface Indice { t: T3; f: (s: Ens) => boolean }
const C3: Ens[] = []; for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) for (let c = b + 1; c < 8; c++) C3.push([a, b, c]);
const NC: T3[] = [['turquoise', 'teal', 'الفيروزي'], ['rouge', 'red', 'الأحمر'], ['jaune', 'yellow', 'الأصفر'], ['vert', 'green', 'الأخضر'], ['rose', 'pink', 'الوردي'], ['bleu', 'blue', 'الأزرق'], ['orange', 'orange', 'البرتقالي'], ['violet', 'purple', 'البنفسجي']];
/** Le fil rouge : huit fils, trois bons, un indice par téléphone, qu'on ne lit qu'une fois. */
export class FilJeu extends Jeu {
  num: number[]; bons: Ens; ind: Indice[] = []; faux = -1; lu: number[]; lit: Map<number, number> = new Map(); ou: number[]; tenus = new Map<number, number>(); coupes = new Set<number>(); err = 0; ok = 0; gele = 0;
  constructor(e: Env) { super('fil', e); this.num = this.rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8]); this.bons = this.rng.pick(C3); this.lu = Array(this.n).fill(0); const o = this.rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7]); this.ou = Array(8); o.forEach((f, k) => { this.ou[f] = k % this.n; }); this.genere(e.traitre !== undefined && this.n >= 4); }
  /** Un indice au hasard, vrai ou faux pour la solution donnée. */
  indice(vrai: boolean): Indice | null {
    const r = this.rng, N = this.num, b = this.bons, k = r.i(7); let I: Indice; const c = (i: number, l: number) => NC[i][l], S = (L: number[]) => (s: Ens) => s.filter(x => L.includes(x)).length;
    if (k === 0) { const v = vrai ? b.reduce((a, x) => a + N[x], 0) : 6 + r.i(15); I = { t: [`La somme des trois bons numéros est ${v}.`, `The three right numbers add up to ${v}.`, `مجموع الأرقام الثلاثة الصحيحة هو ${v}.`], f: s => s.reduce((a, x) => a + N[x], 0) === v }; }
    else if (k === 1) { const L = r.sample([0, 1, 2, 3, 4, 5, 6, 7], 3), v = vrai ? S(L)(b) : r.i(3); I = { t: [`Parmi le ${c(L[0], 0)}, le ${c(L[1], 0)} et le ${c(L[2], 0)}, il y a ${v} bon${v > 1 ? 's' : ''} fil${v > 1 ? 's' : ''}.`, `Among ${c(L[0], 1)}, ${c(L[1], 1)} and ${c(L[2], 1)}, ${v} ${v === 1 ? 'is' : 'are'} right.`, `بين ${c(L[0], 2)} و${c(L[1], 2)} و${c(L[2], 2)}، عدد الصحيح: ${v}.`], f: s => S(L)(s) === v }; }
    else if (k === 2) { const P = [0, 1, 2, 3, 4, 5, 6, 7].filter(x => N[x] % 2 === 0), v = vrai ? S(P)(b) : r.i(4); I = { t: [`Il y a ${v} bon${v > 1 ? 's' : ''} numéro${v > 1 ? 's' : ''} pair${v > 1 ? 's' : ''}.`, `${v} of the right numbers ${v === 1 ? 'is' : 'are'} even.`, `عدد الأرقام الصحيحة الزوجية: ${v}.`], f: s => S(P)(s) === v }; }
    else if (k === 3) { const v = vrai ? Math.max(...b.map(x => N[x])) : 3 + r.i(6); I = { t: [`Le plus grand bon numéro est le ${v}.`, `The highest right number is ${v}.`, `أكبر رقم صحيح هو ${v}.`], f: s => Math.max(...s.map(x => N[x])) === v }; }
    else if (k === 4) { const v = vrai ? Math.min(...b.map(x => N[x])) : 1 + r.i(6); I = { t: [`Le plus petit bon numéro est le ${v}.`, `The lowest right number is ${v}.`, `أصغر رقم صحيح هو ${v}.`], f: s => Math.min(...s.map(x => N[x])) === v }; }
    else if (k === 5) { const [x, y] = r.sample([0, 1, 2, 3, 4, 5, 6, 7], 2), m = b.includes(x) === b.includes(y), v = vrai ? m : !m; I = { t: v ? [`Le ${c(x, 0)} et le ${c(y, 0)} : les deux sont bons, ou les deux mauvais.`, `${cap(c(x, 1))} and ${c(y, 1)}: both right or both wrong.`, `${c(x, 2)} و${c(y, 2)}: كلاهما صحيح أو كلاهما خاطئ.`] : [`Entre le ${c(x, 0)} et le ${c(y, 0)}, un seul est bon.`, `Between ${c(x, 1)} and ${c(y, 1)}, only one is right.`, `بين ${c(x, 2)} و${c(y, 2)}، واحد فقط صحيح.`], f: s => (s.includes(x) === s.includes(y)) === v }; }
    else { const x = r.i(8), v = vrai ? b.includes(x) : !b.includes(x); if (v && vrai && r.b(0.6)) return null; I = { t: v ? [`Le fil ${c(x, 0)} est bon.`, `The ${c(x, 1)} wire is right.`, `السلك ${c(x, 2)} صحيح.`] : [`Ne coupez surtout pas le ${c(x, 0)}.`, `Whatever you do, don’t cut ${c(x, 1)}.`, `إياكم وقطع ${c(x, 2)}.`], f: s => s.includes(x) === v }; }
    return I.f(b) === vrai ? I : null;
  }
  genere(ment: boolean) {
    for (let k = 0; k < 9000; k++) { const L: Indice[] = []; const f = ment && k < 7000 ? this.rng.i(this.n) : -1; for (let i = 0; i < this.n; i++) { const x = this.indice(i !== f); if (!x || L.some(y => y.t[0] === x.t[0])) break; L.push(x); } if (L.length < this.n) continue; const min = f >= 0 ? this.n - 1 : this.n, ok = C3.filter(s => L.filter(x => x.f(s)).length >= min); if (ok.length === 1 && ok[0].join() === this.bons.join()) { this.ind = L; this.faux = f; return; } }
    const B = this.bons.map(x => this.num[x]); this.ind = [...Array(this.n).keys()].map(i => ({ t: [`Un bon numéro : ${B[i % 3]}.`, `One right number: ${B[i % 3]}.`, `رقم صحيح: ${B[i % 3]}.`] as T3, f: () => true }));
  }
  debut() {}
  tick() {
    if (this.ok) { if (this.gt > this.ok + 2500) this.fin(); return; } for (const [d, t] of this.lit) if (this.gt > t + 7000) { this.lit.delete(d); this.lu[d] = 2; } if (this.gt >= this.secs * 1000 || this.err >= 3) { this.groupe(0); this.score.fill(0); this.fx('tous', { s: 'boum', flash: '#ffffff', secousse: 20 }); this.points = Array(this.n).fill(1); this.ok = this.gt; this.perdu = true; return; }
    if (this.tenus.size >= 3 && this.gt > this.gele) { const T = [...this.tenus.values()]; if (this.gt - Math.max(...T) > 350) this.coupe([...this.tenus.keys()].slice(0, 3)); }
  }
  perdu = false;
  coupe(s: Ens) { this.gele = this.gt + 1500; const v = s.slice().sort().join() === this.bons.slice().sort().join(); if (v) { this.bons.forEach(x => this.coupes.add(x)); const t = this.gt / 1000; this.groupe(t < 60 ? 5 : t < 90 ? 3 : 2); this.ok = this.gt; this.fx('tous', { s: 'trouve' }); } else { this.err++; this.tenus.clear(); this.fx('tous', { s: 'eclair', flash: '#ffe066', secousse: 12, vib: 200 }); } }
  touche(d: number, e: Evt) { if (this.ok) return; if (e.id === 'lis') { if (e.e === 'd' && !this.lu[d]) { this.lu[d] = 1; this.lit.set(d, this.gt); } else if (e.e === 'u' && this.lit.has(d) && this.gt - this.lit.get(d)! > 900) { this.lit.delete(d); this.lu[d] = 2; } else if (e.e === 'u' && this.lit.has(d)) { this.lit.delete(d); this.lu[d] = 0; } return; } if (e.id[0] === 'w') { const f = +e.id.slice(1); if (this.ou[f] !== d) return; if (e.e === 'd') this.tenus.set(f, this.gt); else this.tenus.delete(f); } }
  vue(d: number) { const o: any = { F: [0, 1, 2, 3, 4, 5, 6, 7].filter(f => this.ou[f] === d).map(f => ({ f, n: this.num[f], h: this.tenus.has(f) ? 1 : 0, k: this.coupes.has(f) ? 1 : 0 })), lu: this.lu[d], err: this.err, nt: this.tenus.size, ok: this.ok ? (this.perdu ? 2 : 1) : 0, ment: this.faux >= 0 ? 1 : 0, nl: this.lu.filter(x => x).length }; if (this.lit.has(d)) o.ind = this.ind[d].t; if (this.ok) o.bons = this.bons.map(x => this.num[x]); return o; }
  robot(i: number) { if (this.ok) return; if (!this.lu[i] && this.rng.b(0.1)) { this.lu[i] = 1; this.lit.set(i, this.gt); } if (this.gt > 35000 + (this.num[0] * 3000) && this.rng.b(0.3)) for (const f of this.bons) if (this.ou[f] === i || this.hors[this.ou[f]]) this.tenus.set(f, this.gt); void COULEURS; }
}
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

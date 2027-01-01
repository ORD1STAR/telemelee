// Base d'un mini-jeu. Un mini-jeu est un module : il fournit ses règles, sa vue et sa manette.
// Le salon fournit tout le reste : joueurs, points, piment, traître, son.
import type { Evt, Fx, Joueur, Meta, Pad, T3 } from '../shared/types.ts';
import { COULEURS } from '../shared/colors.ts';
import { plan as faitPlan, type Plan } from '../shared/layout.ts';
import { META } from '../shared/catalog.ts';
import { Rng } from '../shared/rng.ts';

export interface Env {
  joueurs: Joueur[]; plan?: Plan; rng?: Rng; traitre?: number; solo?: boolean;
  difficile?: boolean; pouvoirs?: boolean; secs?: number;
  /** Ce que le groupe a déjà vu : questions, mots, images. Le jeu pioche ailleurs tant qu'il peut. */
  deja?: Record<string, string[]>;
  /** Photos que le groupe a prêtées pour la soirée. */
  photos?: string[];
}
export type Dest = 'tous' | 'ecran' | number;
export interface Envoi { to: Dest; fx: Fx }

export abstract class Jeu {
  meta: Meta; n: number; j: Joueur[]; plan: Plan; rng: Rng; env: Env;
  gt = 0; secs: number; fini = false;
  score: number[]; points: number[] | null = null;
  hors: boolean[]; envois: Envoi[] = []; stats: { i: number; k: string; v: number }[] = [];
  /** Musique : tempo relatif, arrêt, ou une seule partie par téléphone. */
  mus: { on: boolean; rate: number; p?: string[] } = { on: true, rate: 1 };
  album: { k: string; d: any } | null = null;       // souvenir à garder dans l'album
  /** Caractère d'un robot (0 à 2), tiré à chaque partie pour qu'aucun siège ne soit avantagé. */
  carac: number[] = [];
  /** Une réplique que le jeu demande aux animateurs (une objection, par exemple). */
  dire: string | null = null;
  private timers: { at: number; f: () => void }[] = [];

  constructor(id: string, env: Env) {
    this.meta = META[id]; this.env = env; this.j = env.joueurs; this.n = env.joueurs.length;
    this.rng = env.rng ?? new Rng(); this.plan = env.plan ?? faitPlan(this.n);
    this.secs = env.secs ?? this.meta.secs; this.score = Array(this.n).fill(0); this.hors = Array(this.n).fill(false);
    this.carac = this.rng.shuffle([...Array(Math.max(3, this.n)).keys()]).map(k => k % 3);
  }
  abstract debut(): void;
  tick(_dt: number): void {}
  touche(_d: number, _e: Evt): void {}
  manette(_i: number, _m: any): void {}
  vue(_d: number): any { return {}; }
  ecran(): any { return {}; }
  pad(_i: number): Pad | null { return null; }
  robot(_i: number): void {}
  /** Score personnel pour les records du mode solo. */
  record(): number { return this.score[0]; }
  parti(i: number) { this.hors[i] = true; }
  revenu(i: number) { this.hors[i] = false; }

  // --- outils ---
  avance(dt: number) {
    this.gt += dt;
    if (this.timers.length) {
      const dus = this.timers.filter(t => t.at <= this.gt); this.timers = this.timers.filter(t => t.at > this.gt);
      for (const t of dus) if (!this.fini) t.f();
    }
    if (!this.fini) this.tick(dt);
  }
  dans(ms: number, f: () => void) { this.timers.push({ at: this.gt + ms, f }); }
  fin() { this.fini = true; }
  /** Pioche k éléments en évitant ceux que le groupe a déjà eus. La mémoire garde les 120 derniers. */
  neufs<T>(cle: string, L: readonly T[], k: number, nom: (x: T) => string): T[] {
    const D = this.env.deja; if (!D) return this.rng.sample(L as T[], k); const vu = (D[cle] ??= []), h = (x: T) => marque(nom(x)), o = this.rng.shuffle(L.slice());
    const p = [...o.filter(x => !vu.includes(h(x))), ...o.filter(x => vu.includes(h(x))).sort((a, b) => vu.indexOf(h(a)) - vu.indexOf(h(b)))].slice(0, k);
    const neuf = p.map(h); D[cle] = [...vu.filter(x => !neuf.includes(x)), ...neuf].slice(-120);
    return p;
  }
  get reste() { return Math.max(0, this.secs * 1000 - this.gt); }
  fx(to: Dest, fx: Fx) { this.envois.push({ to, fx }); }
  stat(i: number, k: string, v = 1) { if (i >= 0) this.stats.push({ i, k, v }); }
  coul(i: number) { return COULEURS[this.j[i].c]; }
  nomCoul(i: number): T3 { const c = this.coul(i); return [c.fr, c.en, c.ar]; }
  /** Nom du joueur, le même dans les trois langues. */
  nom(i: number): T3 { const s = this.j[i].nom; return [s, s, s]; }
  seat(c: number) { return this.j.findIndex(x => x.c === c); }
  actifs() { return this.hors.map((h, i) => (h ? -1 : i)).filter(i => i >= 0); }
  estRobot(i: number) { return !!this.j[i].robot; }
  /** Jeu coopératif : tout le groupe marque la même chose. */
  groupe(p: number) { this.points = Array(this.n).fill(p); }
  /** Classement par élimination : le premier sorti est dernier. */
  parElimination(sortis: number[], reste: number[]) { sortis.forEach((i, k) => { this.score[i] = k; }); reste.forEach(i => { this.score[i] = this.n + 1; }); }
}

/** Points d'un classement : 5, 3, 2 puis 1, ex aequo compris. */
export function bareme(score: number[], final = false): number[] {
  if (score.length > 1 && score.every(v => v === score[0])) return score.map(() => (final ? 4 : 2));   // égalité parfaite
  const P = [5, 3, 2], s = score.slice().sort((a, b) => b - a);
  return score.map(v => { const r = s.indexOf(v); return (P[r] ?? 1) * (final ? 2 : 1); });
}
/** Un texte réduit à six lettres, pour que la mémoire du groupe reste petite. */
const marque = (s: string) => { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0)!; h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
export const t3 = (fr: string, en: string, ar: string): T3 => [fr, en, ar];

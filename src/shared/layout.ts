// Le plan de la table. C'est le jeu qui le décide : chaque téléphone a une place, un sens et des voisins.
export const FW = 360, FH = 640;            // taille logique d'un téléphone
export const ECARTS = { serre: 40, normal: 110, large: 200 } as const;   // 110 unités, environ 2 cm
export type Ecart = keyof typeof ECARTS;
export type Dir = 'N' | 'S' | 'E' | 'O';

export interface Place { x: number; y: number; rot: 0 | 180; row: number; col: number }
export interface Voisin { d: number; dir: Dir; a: number }      // a : angle dans le repère de la table
export interface Plan { n: number; ecart: Ecart; places: Place[]; voisins: Voisin[][]; order: number[]; sym: Symbole[] }
export interface Symbole { a: number; b: number; s: number; da: Dir; db: Dir }   // da/db : côté vu sur l'écran de a et de b

const RANGS: Record<number, number[]> = { 1: [1], 2: [2], 3: [3], 4: [2, 2], 5: [3, 2], 6: [3, 3], 7: [4, 3], 8: [4, 4] };

/** Construit le plan pour n téléphones. `order[i]` dit quel joueur occupe la place i. */
export function plan(n: number, ecart: Ecart = 'normal', order?: number[]): Plan {
  const g = ECARTS[ecart], rows = RANGS[n], max = Math.max(...rows);
  const spots: Place[] = [];
  rows.forEach((c, r) => {
    const off = ((max - c) * (FW + g)) / 2;
    for (let i = 0; i < c; i++) {
      spots.push({
        x: off + i * (FW + g) + FW / 2, y: r * (FH + g) + FH / 2,
        rot: rows.length > 1 && r === 0 ? 180 : 0, row: r, col: i,
      });
    }
  });
  const ord = order && order.length === n ? order : [...Array(n).keys()];
  const places: Place[] = [];
  ord.forEach((d, i) => { places[d] = spots[i]; });
  const voisins: Voisin[][] = places.map((p, d) => {
    const out: Voisin[] = [];
    places.forEach((q, e) => {
      if (e === d) return;
      const dx = q.x - p.x, dy = q.y - p.y;
      if (p.row === q.row && Math.abs(p.col - q.col) === 1) out.push({ d: e, dir: dx > 0 ? 'E' : 'O', a: dx > 0 ? 0 : Math.PI });
      else if (Math.abs(p.row - q.row) === 1 && Math.abs(dx) < (FW + g) * 0.75) out.push({ d: e, dir: dy > 0 ? 'S' : 'N', a: Math.atan2(dy, dx) });
    });
    return out;
  });
  const sym: Symbole[] = [];
  places.forEach((_, d) => voisins[d].forEach(v => {
    if (v.d > d) sym.push({ a: d, b: v.d, s: sym.length % 10, da: local(places[d], v.dir), db: local(places[v.d], OPP[v.dir]) });
  }));
  return { n, ecart, places, voisins, order: ord, sym };
}

export const OPP: Record<Dir, Dir> = { N: 'S', S: 'N', E: 'O', O: 'E' };
/** Direction de la table vue par le propriétaire d'un téléphone retourné. */
export const local = (p: Place, d: Dir): Dir => (p.rot ? OPP[d] : d);
/** Position locale (écran) vers position sur la table. */
export const versTable = (p: Place, x: number, y: number) =>
  p.rot ? { x: p.x - (x - FW / 2), y: p.y - (y - FH / 2) } : { x: p.x + (x - FW / 2), y: p.y + (y - FH / 2) };
export const versEcran = (p: Place, x: number, y: number) =>
  p.rot ? { x: FW / 2 - (x - p.x), y: FH / 2 - (y - p.y) } : { x: FW / 2 + (x - p.x), y: FH / 2 + (y - p.y) };

/** Voisin visé par une pichenette (vecteur dans le repère de l'écran). */
export function viser(pl: Plan, d: number, dx: number, dy: number, ok: (e: number) => boolean = () => true): number {
  const p = pl.places[d]; if (p.rot) { dx = -dx; dy = -dy; }
  const a = Math.atan2(dy, dx);
  let best = -1, bd = 1.25;
  for (const v of pl.voisins[d]) {
    if (!ok(v.d)) continue;
    const e = Math.abs(Math.atan2(Math.sin(v.a - a), Math.cos(v.a - a)));
    if (e < bd) { bd = e; best = v.d; }
  }
  return best;
}
/** Angle du voisin, dans le repère de l'écran de d. */
export const angleLocal = (pl: Plan, d: number, v: Voisin) => v.a + (pl.places[d].rot ? Math.PI : 0);
/** Plus proche téléphone encore en jeu, en traversant ceux qui sont hors jeu. */
export function voisinsVivants(pl: Plan, d: number, ok: (e: number) => boolean): Voisin[] {
  const seen = new Set([d]), out: Voisin[] = []; let front = pl.voisins[d].map(v => v.d);
  pl.voisins[d].forEach(v => seen.add(v.d));
  while (front.length) {
    const next: number[] = [];
    for (const e of front) {
      if (ok(e)) {
        const p = pl.places[d], q = pl.places[e], a = Math.atan2(q.y - p.y, q.x - p.x);
        if (!out.some(o => Math.abs(Math.atan2(Math.sin(o.a - a), Math.cos(o.a - a))) < 0.2)) out.push({ d: e, a, dir: Math.abs(Math.cos(a)) > 0.7 ? (Math.cos(a) > 0 ? 'E' : 'O') : Math.sin(a) > 0 ? 'S' : 'N' });
      } else for (const v of pl.voisins[e]) if (!seen.has(v.d)) { seen.add(v.d); next.push(v.d); }
    }
    front = next;
  }
  return out;
}

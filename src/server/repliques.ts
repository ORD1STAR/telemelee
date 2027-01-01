import type { T3 } from '../shared/types.ts';
import type { Rng } from '../shared/rng.ts';
import brut from '../content/repliques.ts';
export type Hote = 'tonton' | 'mamie' | 'fax' | 'bip';
export const REPLIQUES: Record<string, { h: Hote; t: T3 }[]> = {};
let cat = '', h: Hote = 'tonton';
for (const l of brut.split('\n')) {
  const s = l.trim(); if (!s || s[0] === '#') continue;
  if (s[0] === '[') { const [a, b] = s.slice(1, -1).split(' '); cat = a; h = b as Hote; REPLIQUES[cat] ??= []; continue; }
  REPLIQUES[cat].push({ h, t: s.split('|').map(x => x.trim()) as T3 });
}
/** Mémoire par salon : deux soirées en même temps ne se volent pas leurs répliques. */
const MEM = new WeakMap<Rng, string[]>();
/** Tire une réplique qu'on n'a pas entendue depuis longtemps. */
export function replique(c: string, r: Rng, v: Record<string, string | number>): { h: Hote; t: T3 } | null {
  const l = REPLIQUES[c]; if (!l?.length) return null; let recents = MEM.get(r); if (!recents) MEM.set(r, recents = []);
  let ok = l.filter(x => !recents.includes(x.t[0]) && !(x.t[0].includes('{a}') && !v.a) && !(x.t[0].includes('{b}') && !v.b)); if (!ok.length) ok = l.filter(x => !(x.t[0].includes('{a}') && !v.a) && !(x.t[0].includes('{b}') && !v.b)); if (!ok.length) return null;
  const x = r.pick(ok); recents.push(x.t[0]); if (recents.length > 150) recents.shift();
  return { h: x.h, t: x.t.map(s => s.replace(/\{(\w)\}/g, (_, k) => String(v[k] ?? ''))) as T3 };
}

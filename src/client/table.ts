// Outils communs aux vues de la table.
import { COULEURS, PAL } from '../shared/colors.ts';
import { angleLocal, FH, FW, voisinsVivants } from '../shared/layout.ts';
import type { G } from './gfx.ts';
import type { Js, Vue } from './app.ts';
export interface Cote { d: number; a: number; x: number; y: number; j: Js }
/** Point du bord de l'écran dans une direction, à l'intérieur de la marge. */
export function bord(a: number, mx = 42, my = 46, cy = FH / 2 + 20) { const c = Math.cos(a), s = Math.sin(a), rx = FW / 2 - mx, ry = (s < 0 ? cy - 88 : FH - cy) - my, k = Math.min(Math.abs(c) < 1e-6 ? 1e9 : rx / Math.abs(c), Math.abs(s) < 1e-6 ? 1e9 : ry / Math.abs(s)); return { x: FW / 2 + c * k, y: cy + s * k }; }
/** Les voisins vus depuis ce téléphone, avec l'endroit où les montrer. */
export function cotes(q: Vue, ok: (d: number) => boolean = () => true): Cote[] { if (!q.plan || q.d < 0 || !q.plan.places[q.d]) return []; return voisinsVivants(q.plan, q.d, ok).map(v => { const a = angleLocal(q.plan, q.d, v), b = bord(a); return { d: v.d, a, x: b.x, y: b.y, j: q.js[v.d] }; }).filter(c => c.j); }
export function flecheVoisin(g: G, c: Cote, o: { r?: number; on?: boolean; a?: number } = {}) { const C = COULEURS[c.j.c], r = o.r ?? 26; g.alpha(o.a ?? 1, () => { g.fleche(c.x, c.y, c.a, r + (o.on ? 5 : 0), C.mid, o.on ? '#ffffff' : PAL.encre); g.motif(c.x, c.y, r * 0.32, c.j.c); }); }
/** Le même texte, lisible des deux côtés de la table. */
export function grosMot(g: G, t: any, y = 330, s = 40, c: string = PAL.creme) { g.titre(t, FW / 2, y, s, { c, m: 320 }); }

/** « Ce n'était pas lui ! » : la question est reposée devant tout le monde. */
export function objection(g: G, y: number) { const on = g.cible('obj', 90, y - 8, 180, 62); g.boite(104, y + 5, 152, 42, PAL.encre, { trait: null }); g.boite(104, y + (on ? 4 : 0), 152, 42, PAL.moutarde, { clair: '#ffe89a' }); g.titre(['Objection !', 'Objection!', 'اعتراض!'], 180, y + 21 + (on ? 4 : 0), 24, { c: '#ffffff', m: 140, l: 1 }); }

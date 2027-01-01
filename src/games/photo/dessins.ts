// Petits dessins de 32 pixels faits à la main, en code. Un contour sombre d'un pixel est ajouté autour de tout.
import { PAL } from '../../shared/colors.ts';
const N = 32, B = '#ffffff', E = PAL.encre;
class P {
  d: (string | 0)[] = Array(N * N).fill(0);
  p(x: number, y: number, c: string | 0) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < N && y < N) this.d[y * N + x] = c; }
  r(x: number, y: number, w: number, h: number, c: string | 0) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.p(x + i, y + j, c); return this; }
  /** Ellipse pleine. */
  o(cx: number, cy: number, a: number, b: number, c: string | 0) { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1) this.p(x, y, c); return this; }
  /** Trapèze : largeur w0 en haut, w1 en bas. */
  t(cx: number, y: number, h: number, w0: number, w1: number, c: string) { for (let j = 0; j < h; j++) { const w = w0 + (w1 - w0) * j / Math.max(1, h - 1); for (let i = Math.round(cx - w / 2); i < Math.round(cx + w / 2); i++) this.p(i, y + j, c); } return this; }
  l(x0: number, y0: number, x1: number, y1: number, c: string, e = 1) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1; for (let i = 0; i <= n; i++) this.r(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), e, e, c); return this; }
}
const R = '#e5484d', O = '#f5843d', J = '#f5b83d', JC = '#ffe066', V = '#5fbf45', VF = '#2f7a2c', BL = '#3f55c0', BC = '#8fd8f0', M = '#8a5230', MF = '#5a3018', G = '#8a86a8', GC = '#c8ccd8', RO = '#ef5fa7', CR = '#fff1d6', SA = '#1fa59a', VI = '#8a4ad0';
export const DESSINS: Record<string, (p: P) => void> = {
  d_pyramide: p => { p.r(1, 26, 30, 3, '#f0cc80'); p.t(15, 6, 21, 1, 26, J); for (let j = 0; j < 20; j++) p.r(15, 7 + j, Math.round(j * 0.62), 1, '#c88a2a'); p.o(26, 7, 3, 3, JC); },
  d_phare: p => { p.t(16, 10, 18, 8, 12, B); for (const y of [13, 21]) p.t(16, y, 4, 9, 10.5, R); p.r(12, 5, 8, 5, JC); p.t(16, 1, 4, 1, 9, R); p.r(10, 10, 12, 1, E); p.r(4, 28, 24, 3, G); p.r(14, 25, 4, 3, MF); },
  d_cactus: p => { p.r(13, 4, 7, 24, V); p.o(16, 5, 3.4, 3, V); p.r(5, 10, 5, 8, V); p.r(5, 15, 9, 4, V); p.r(23, 7, 5, 9, V); p.r(19, 13, 9, 4, V); for (const [x, y] of [[15, 8], [17, 13], [15, 18], [17, 23], [7, 12], [25, 10]]) p.p(x, y, CR); p.o(16, 2, 2.4, 1.6, RO); p.r(6, 28, 20, 3, '#e0b070'); },
  d_igloo: p => { p.o(15, 22, 13, 14, '#e8f6ff'); p.r(0, 27, 32, 5, 0); for (const y of [12, 17, 22]) p.r(3, y, 25, 1, '#a8cce8'); for (const [x, y] of [[10, 13], [18, 13], [7, 18], [22, 18], [24, 23], [5, 23]]) p.r(x, y, 1, 4, '#a8cce8'); p.o(16, 25, 5, 7, E); p.r(0, 27, 32, 5, 0); p.r(2, 27, 28, 2, B); },
  d_fusee: p => { p.t(16, 2, 8, 1, 10, R); p.r(11, 10, 10, 13, B); p.o(16, 14, 3, 3, BC); p.t(16, 18, 7, 11, 22, R); p.r(11, 16, 10, 7, B); p.t(16, 25, 5, 8, 2, O); p.t(16, 25, 3, 4, 1, JC); },
  d_parapluie: p => { p.o(16, 15, 14, 12, BL); p.r(0, 15, 32, 17, 0); for (const x of [6, 16, 26]) p.o(x, 15, 4.2, 2.2, 0); p.r(15, 3, 3, 12, '#8fa4ff'); p.r(16, 1, 1, 3, E); p.r(16, 13, 1, 14, MF); p.r(11, 27, 6, 1, MF); p.r(11, 25, 1, 2, MF); },
  d_citrouille: p => { p.o(9, 19, 7, 9, '#d86a20'); p.o(23, 19, 7, 9, '#d86a20'); p.o(16, 19, 8, 10, O); p.r(15, 4, 3, 6, VF); p.r(18, 4, 3, 2, VF); for (const x of [10, 19]) p.t(x + 1.5, 15, 4, 1, 5, E); p.r(9, 22, 15, 3, E); p.r(12, 22, 2, 1, O); p.r(18, 24, 2, 1, O); },
  d_pasteque: p => { p.o(16, 9, 14, 17, VF); p.o(16, 9, 12.5, 15, '#c4f58a'); p.o(16, 9, 11.5, 13.5, R); p.r(0, 0, 32, 9, 0); for (const [x, y] of [[9, 12], [15, 11], [21, 12], [12, 16], [18, 16], [15, 20]]) p.r(x, y, 1, 2, E); },
  d_palmier: p => { p.l(16, 28, 18, 10, M, 3); p.o(10, 8, 7, 3, V); p.o(26, 8, 6, 3, V); p.o(12, 13, 3, 5, VF); p.o(25, 13, 3, 5, VF); p.o(18, 5, 4, 3, V); p.o(17, 11, 1.6, 1.6, MF); p.o(20, 11, 1.6, 1.6, MF); p.o(16, 29, 12, 2.6, '#f0cc80'); },
  d_voilier: p => { p.r(15, 3, 1, 20, MF); for (let j = 0; j < 17; j++) { p.r(16, 4 + j, Math.round(j * 0.7) + 1, 1, B); if (j > 4) p.r(14 - Math.round((j - 4) * 0.7), 4 + j, Math.round((j - 4) * 0.7) + 1, 1, R); } p.t(16, 23, 5, 26, 18, M); p.r(1, 28, 30, 3, BL); for (const x of [4, 12, 20, 27]) p.r(x, 28, 2, 1, BC); },
  d_ballon: p => { p.o(16, 11, 11, 11, R); p.o(16, 11, 6, 11, JC); p.o(16, 11, 2.2, 11, R); p.t(16, 20, 4, 12, 7, R); p.l(13, 23, 14, 26, MF); p.l(19, 23, 18, 26, MF); p.r(13, 26, 7, 5, M); p.r(13, 28, 7, 1, MF); },
  d_glace: p => { p.t(16, 15, 15, 15, 1, '#e0a050'); p.l(10, 16, 17, 27, M); p.l(21, 16, 14, 27, M); p.o(11, 11, 6, 6, RO); p.o(21, 11, 6, 6, '#9ae0c0'); p.o(16, 7, 6, 6, CR); p.o(16, 1.6, 1.8, 1.8, R); },
  d_gateau: p => { p.r(4, 17, 24, 11, '#c87840'); p.r(4, 17, 24, 4, RO); for (const x of [6, 12, 19, 25]) p.r(x, 21, 2, 3, RO); p.r(4, 25, 24, 1, CR); for (const [x, c] of [[9, BC], [15, JC], [21, '#c4f58a']] as const) { p.r(x, 10, 2, 7, c); p.o(x + 0.5, 7, 1.5, 2.4, O); } p.r(2, 28, 28, 2, GC); },
  d_tortue: p => { p.o(27, 17, 4, 4, V); p.p(28, 16, E); p.r(6, 23, 5, 5, V); p.r(19, 23, 5, 5, V); p.r(1, 22, 4, 2, V); p.o(15, 19, 11, 10, VF); p.r(0, 24, 4, 8, 0); p.r(4, 24, 22, 1, '#c4f58a'); for (const [x, y] of [[10, 16], [16, 13], [20, 18], [14, 20]]) p.o(x, y, 2.3, 2, '#8ae06a'); p.r(11, 25, 8, 7, 0); },
  d_poisson: p => { p.o(14, 16, 11, 8, O); p.r(12, 9, 3, 15, B); p.r(19, 11, 2, 11, B); for (let j = 0; j < 7; j++) { p.r(24 + j, 16 - j, 1, 2 * j + 1, O); } p.o(7, 14, 2, 2, B); p.p(7, 14, E); p.o(14, 7, 4, 2, '#d86a20'); p.r(3, 18, 3, 1, E); },
  d_escargot: p => { p.r(4, 24, 24, 5, '#e0b070'); p.r(4, 14, 5, 12, '#e0b070'); p.l(4, 14, 2, 8, '#e0b070'); p.l(8, 14, 9, 8, '#e0b070'); p.p(2, 7, E); p.p(9, 7, E); p.o(18, 16, 9.5, 9.5, M); p.o(18, 16, 6.5, 6.5, '#c87840'); p.o(19, 17, 4, 4, M); p.o(19, 17, 1.6, 1.6, '#c87840'); },
  d_papillon: p => { p.o(8, 10, 7, 7, VI); p.o(24, 10, 7, 7, VI); p.o(9, 22, 5.5, 6, RO); p.o(23, 22, 5.5, 6, RO); for (const x of [8, 24]) { p.o(x, 10, 3, 3, JC); p.o(x, 22, 2, 2, B); } p.r(15, 7, 3, 20, E); p.l(15, 7, 12, 2, E); p.l(17, 7, 20, 2, E); },
  d_guitare: p => { p.o(12, 22, 8.5, 8, O); p.o(17, 15, 6, 5.5, O); p.o(13, 20, 3, 3, E); p.l(16, 16, 27, 4, MF, 3); p.r(25, 1, 5, 5, M); p.l(10, 24, 27, 4, CR); p.r(8, 24, 5, 2, MF); },
  d_derbouka: p => { p.r(6, 4, 20, 3, CR); p.t(16, 7, 9, 20, 9, SA); p.r(12, 15, 8, 5, SA); p.t(16, 20, 9, 9, 16, SA); p.r(7, 9, 18, 1, JC); p.r(10, 24, 12, 1, JC); for (const x of [9, 14, 19]) p.t(x + 1.5, 10, 3, 1, 4, R); },
  d_feu: p => { p.r(10, 1, 12, 23, '#3a3658'); p.o(16, 5, 3, 3, R); p.o(16, 12, 3, 3, JC); p.o(16, 19, 3, 3, V); p.r(15, 24, 3, 7, G); p.p(15, 4, B); p.p(15, 11, B); p.p(15, 18, B); },
  d_arcenciel: p => { [R, O, JC, V, BL, VI].forEach((c, i) => p.o(16, 25, 14.5 - i * 1.8, 18 - i * 2, c)); p.o(16, 25, 3.8, 6, 0); p.r(0, 25, 32, 7, 0); p.o(5, 25, 5, 3.4, B); p.o(27, 25, 5, 3.4, B); },
  d_volcan: p => { p.t(16, 11, 18, 8, 30, '#6a4a5a'); p.r(12, 11, 8, 3, R); p.l(14, 13, 11, 22, R, 2); p.l(18, 13, 20, 19, O, 2); p.o(16, 7, 2.5, 4, O); p.o(11, 5, 2, 2, R); p.o(21, 4, 2, 2, R); p.o(16, 2, 2, 2, JC); },
  d_champignon: p => { p.r(11, 17, 10, 11, CR); p.o(16, 14, 14, 11, R); p.r(0, 18, 11, 9, 0); p.r(21, 18, 11, 9, 0); p.r(11, 18, 10, 11, CR); p.o(9, 11, 3, 3, B); p.o(18, 7, 3, 2.6, B); p.o(25, 13, 2.4, 2.6, B); p.r(13, 21, 2, 3, E); p.r(18, 21, 2, 3, E); },
  d_neige: p => { p.o(16, 23, 9, 8, B); p.o(16, 11, 6.5, 6.5, B); p.r(10, 4, 13, 2, E); p.r(12, 0, 9, 5, E); p.r(12, 3, 9, 1, R); p.p(14, 10, E); p.p(18, 10, E); p.r(16, 12, 5, 1, O); p.r(11, 16, 11, 2, R); p.r(20, 17, 2, 6, R); for (const y of [21, 25]) p.p(16, y, E); p.l(7, 21, 2, 15, MF); p.l(25, 21, 29, 15, MF); },
  d_cerises: p => { p.l(10, 20, 17, 5, VF); p.l(22, 20, 18, 5, VF); p.o(23, 5, 6, 2.8, V); p.o(9, 23, 6.5, 6.5, R); p.o(22, 24, 6.5, 6.5, R); p.o(7, 21, 1.5, 1.5, '#ffb0a8'); p.o(20, 22, 1.5, 1.5, '#ffb0a8'); },
  d_lune: p => { p.o(15, 16, 13, 13, JC); p.o(21, 13, 11, 11, 0); for (const [x, y] of [[24, 6], [27, 16], [21, 13]]) { p.r(x - 1, y, 3, 1, B); p.r(x, y - 1, 1, 3, B); } p.o(7, 19, 1.6, 1.6, J); p.o(12, 25, 1.4, 1.4, J); },
  d_cle: p => { p.o(9, 10, 7, 7, J); p.o(9, 10, 3, 3, 0); p.l(13, 14, 26, 27, J, 3); p.l(21, 25, 24, 22, J, 2); p.l(17, 21, 20, 18, J, 2); p.l(5, 6, 8, 4, JC); },
  d_cadeau: p => { p.r(4, 13, 24, 16, SA); p.r(3, 9, 26, 5, '#26c0b2'); p.r(14, 9, 4, 20, R); p.o(11, 6, 4, 3, R); p.o(21, 6, 4, 3, R); p.o(11, 6, 1.6, 1.2, '#8e1f2c'); p.o(21, 6, 1.6, 1.2, '#8e1f2c'); p.r(15, 5, 2, 4, '#8e1f2c'); },
  d_chateau: p => { p.r(5, 12, 22, 17, GC); for (const x of [3, 22]) { p.r(x, 8, 7, 21, '#a8aac0'); for (const k of [0, 3, 6]) p.r(x + k, 6, 1, 2, '#a8aac0'); } for (const x of [11, 15, 19]) p.r(x, 10, 2, 2, GC); p.o(16, 24, 3.4, 5, MF); p.r(12, 29, 9, 3, 0); p.r(5, 13, 2, 4, E); p.r(24, 13, 2, 4, E); p.r(16, 2, 1, 9, MF); p.r(17, 2, 6, 4, R); },
  d_robot: p => { p.r(8, 5, 16, 11, GC); p.r(11, 8, 3, 3, BL); p.r(18, 8, 3, 3, BL); p.r(12, 13, 8, 1, E); p.r(15, 2, 2, 3, G); p.o(16, 1.5, 1.6, 1.6, R); p.r(10, 17, 12, 9, '#a8aac0'); p.r(13, 19, 6, 4, JC); p.r(6, 18, 3, 7, G); p.r(23, 18, 3, 7, G); p.r(11, 26, 4, 4, G); p.r(17, 26, 4, 4, G); },
};
const cache = new Map<string, HTMLCanvasElement>();
export function dessin(nom: string): HTMLCanvasElement {
  let cv = cache.get(nom); if (cv) return cv; const p = new P(); DESSINS[nom](p); cv = document.createElement('canvas'); cv.width = cv.height = N + 2; const c = cv.getContext('2d')!;
  const plein = (x: number, y: number) => x >= 0 && y >= 0 && x < N && y < N && !!p.d[y * N + x];
  for (let y = -1; y <= N; y++) for (let x = -1; x <= N; x++) { const q = plein(x, y) ? (p.d[y * N + x] as string) : plein(x - 1, y) || plein(x + 1, y) || plein(x, y - 1) || plein(x, y + 1) ? E : ''; if (q) { c.fillStyle = q; c.fillRect(x + 1, y + 1, 1, 1); } }
  cache.set(nom, cv); return cv;
}

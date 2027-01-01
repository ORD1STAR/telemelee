import type { G } from '../../client/gfx.ts';
import type { Vue } from '../../client/app.ts';
import { COULEURS, PAL } from '../../shared/colors.ts';
export const sansBandeau = () => true;
export function fond(g: G, v: any) { if (v.ph === 'musique') { const k = Math.floor(g.t / (v.len ? 900 : 430)) % 4; g.rayons(['#3f55c0', '#8a4ad0', '#ef5fa7', '#1fa59a'][g.calme ? 0 : k], ['#2b3a8c', '#5a2a8a', '#c03a82', '#0e7a72'][g.calme ? 0 : k], 0.5, 0.5); } else if (v.lit && !v.p) g.rayons('#ffe066', '#ffd24a', 0.5, 0.5); else if (v.p) g.rayons('#5fbf45', '#4eaa38', 0.5, 0.5); else g.plein('#0c0818'); }
export function dessine(g: G, v: any, q: Vue) {
  if (v.ph !== 'montre') g.cible('m', 0, 0, 360, 640);
  if (v.ph === 'musique') { for (let i = 0; i < 7; i++) { const a = g.t / 1400 * (v.len ? 0.4 : 1) + i * 0.9, x = 180 + Math.cos(a) * (70 + i * 14), y = 320 + Math.sin(a * 1.3) * 190; g.sp('ic_orchestre', x, y, { s: 2 + (i % 3) * 0.6, r: Math.sin(a) * 0.3 }); } g.titre(['Tournez autour !', 'Keep moving!', 'دوروا حول الطاولة!'], 180, 90, 40, { m: 330 }); g.txt([`${v.nv} joueurs, ${v.nv - 1} places`, `${v.nv} players, ${v.nv - 1} seats`, `${v.nv} لاعبين و${v.nv - 1} مقاعد`], 180, 560, { f: 'titre', s: 26, c: '#ffffff', o: PAL.encre }); return; }
  if (v.ph === 'montre') { if (v.perdu) { g.perso(v.perdu[1], 180, 380, { s: 4, face: 'triste' }); g.titre(v.perdu[0], 180, 430, 42, { c: COULEURS[v.perdu[1]].light }); g.titre(['reste debout', 'is left standing', 'بقي واقفا'], 180, 476, 30); } return; }
  if (!v.lit) { g.sp('ic_chaises', 180, 300, { s: 5, a: 0.15 }); return; } if (!v.p) { const s = 1 + (g.calme ? 0 : Math.sin(g.t / 60) * 0.06); g.sp('ic_chaises', 180, 300, { s: 9 * s }); g.titre(['ICI !', 'HERE!', 'هنا!'], 180, 520, 70, { c: '#ffffff' }); return; }
  if (v.qui) { g.perso(v.qui[1], 180, 360, { s: 4, face: 'joie', danse: true }); g.titre(v.qui[0], 180, 410, 44, { c: '#ffffff' }); g.bouton('objx', 110, 540, 140, 48, '', { c: PAL.encre }); g.cible('obj', 90, 530, 180, 70); g.titre(['Objection', 'Objection', 'اعتراض'], 180, 566, 24); return; }
  g.titre(['Qui a la main dessus ?', 'Whose hand is it?', 'يد من هذه؟'], 180, 76, 32, { m: 330, l: 1 }); const J = v.js ?? [], h = Math.min(70, 480 / Math.max(1, J.length) - 8); J.forEach(([i, n, c]: any, k: number) => { const y = 116 + k * (h + 8); g.cible('n' + i, 30, y, 300, h); g.boite(30, y + 4, 300, h, PAL.encre); g.boite(30, y, 300, h, COULEURS[c].mid, { clair: '#ffffff' }); g.pastille(64, y + h / 2, Math.min(18, h * 0.32), c); g.titre(n, 196, y + h / 2, 32, { c: '#ffffff', m: 220, l: 1 }); }); void q;
}

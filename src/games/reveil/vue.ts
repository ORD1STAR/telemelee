import type { G } from '../../client/gfx.ts';
import type { Vue } from '../../client/app.ts';
import { COULEURS, PAL } from '../../shared/colors.ts';
import { noms } from '../bombe/vue.ts';
import { objection } from '../../client/table.ts';
export const sansBandeau = (v: any) => v.ph === 'noir';
export function fond(g: G, v: any) { if (v.ph === 'noir') g.plein('#05030a'); else g.nuitEtoilee(); }
export function dessine(g: G, v: any, q: Vue) {
  if (v.ph === 'noir') { const c = q.app.cap.faceCachee; if (q.m.fc && !c) q.app.envoi.push({ e: 'd', id: 'nuit', p: 9, x: 0, y: 0, t: q.app.net.now } as any); q.m.fc = c; g.cible('nuit', 0, 0, 360, 640); g.txt([`${v.k + 1} sur ${v.nb}`, `${v.k + 1} of ${v.nb}`, `${v.k + 1} من ${v.nb}`], 180, 600, { s: 14, c: '#2a2440' }); if (v.deb) { g.sp('ic_reveil', 180, 210, { s: 4 }); g.titre(['Posez l’écran contre la table', 'Put the phone face down', 'ضعوا الشاشة على الطاولة'], 180, 320, 34, { m: 300 }); g.txt(['Ou laissez-le noir, et touchez celui qui sonne.', 'Or leave it dark and tap the one that rings.', 'أو اتركوه مظلما والمسوا الذي يرن.'], 180, 380, { s: 16, c: PAL.creme, m: 290 }); } return; }
  if (v.ph === 'qui') { if (!v.moi) { g.titre(['Un téléphone a été retourné', 'A phone was flipped', 'قُلب أحد الهواتف'], 180, 300, 34, { m: 300 }); return; } g.titre(v.ju ? ['C’était lui ! +3', 'That’s the one! +3', 'إنه هو! +3'] : ['Raté, il dormait. -1', 'Wrong one, it was asleep. -1', 'خطأ، كان نائما. -1'], 180, 96, 34, { c: v.ju ? PAL.or : '#ff9a8a', m: 320 }); g.titre(['Qui l’a retourné ?', 'Who flipped it?', 'من قلبه؟'], 180, 156, 28); noms(g, v.s, 190, 400); return; }
  g.sp('ic_reveil', 180, 200, { s: 5, r: v.ju && !g.calme ? Math.sin(g.t / 40) * 0.15 : 0 }); g.titre(v.q ? [`${v.q[0]} : ${v.ju ? '+3' : '-1'}`, `${v.q[0]}: ${v.ju ? '+3' : '-1'}`, `${v.q[0]}: ${v.ju ? '+3' : '-1'}`] : ['Personne ?', 'Nobody?', 'لا أحد؟'], 180, 330, 50, { c: v.q ? COULEURS[v.q[1]].light : '#ffffff', m: 330, l: 1 }); v.s.forEach(([n, c, s]: any, i: number) => { const x = 20 + (i % 2) * 164, y = 390 + Math.floor(i / 2) * 50; g.boite(x, y, 156, 42, COULEURS[c].mid, { clair: COULEURS[c].light }); g.txt(`${n} ${s}`, x + 78, y + 21, { f: 'titre', s: 24, c: '#ffffff', o: PAL.encre, m: 146, l: 1 }); });
  if (v.ob) objection(g, 582);
}

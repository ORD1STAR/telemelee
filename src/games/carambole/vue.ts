import type { G } from '../../client/gfx.ts';
import type { Vue } from '../../client/app.ts';
import { COULEURS, PAL } from '../../shared/colors.ts';
import { ecranCarambole } from './arene.ts';
const AR: any[] = [['Le grand disque', 'The big disc', 'القرص الكبير'], ['Les trous jumeaux', 'Twin holes', 'الثقبان التوأم'], ['La ceinture', 'The belt', 'الحزام'], ['Les portails', 'The portals', 'البوابات'], ['La nébuleuse', 'The nebula', 'السديم'], ['Le pulsar', 'The pulsar', 'النجم النابض']];
export function ecran(g: G, v: any, q: Vue) {
  if (!v.ph) return; g.nuitEtoilee('#120a30', '#2a1258'); ecranCarambole(g, v, 480, 290, 2.25, { lisse: v.ph === 'roule' ? q.lisse : undefined }); g.txt(AR[v.arene], 480, 28, { f: 'titre', s: 24, c: '#a89cd8' });
  v.js.forEach((id: string, i: number) => { const j = q.app.joueur(id); if (!j) return; const d = i % 2, x = d ? 852 : 108, y = 92 + Math.floor(i / 2) * 140; g.alpha(v.viv[i] ? 1 : 0.5, () => { g.perso(j.c, x, y + 76, { s: 1.7, face: v.viv[i] ? 'content' : 'ko', ch: j.ch }); g.boite(x - 66, y + 80, 132, 26, COULEURS[j.c].mid); g.txt(j.nom, x, y + 93, { f: 'titre', s: 24, c: '#ffffff', o: PAL.encre, m: 120, l: 1 }); }); for (let k = 0; k < 2; k++) g.etoile(x - 12 + k * 24, y + 118, 9, k < v.et[i] ? PAL.or : '#3a2c58'); });
  if (v.ph === 'choix') { g.boite(290, 250, 380, 80, PAL.encre, { trait: '#ffffff' }); g.titre([`Manche ${v.manche + 1}. Choisissez un pouvoir.`, `Round ${v.manche + 1}. Pick a power.`, `الجولة ${v.manche + 1}. اختاروا قدرة.`], 480, 290, 28, { m: 360, l: 2 }); }
  if (v.ph === 'vise') { const r = Math.max(0, v.t + 7000 - q.gt) / 7000; g.anneau(480, 290, 241, PAL.or, 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * r); g.titre(['Visez sur vos téléphones', 'Aim on your phones', 'صوّبوا على هواتفكم'], 480, 524, 24); }
  if (v.ph === 'manche') { const j = q.app.joueur(v.js[v.g]); if (j) { g.plein(PAL.encre, 0.55); g.perso(j.c, 480, 330, { s: 5, face: 'joie', danse: true, ch: j.ch }); g.logo(j.nom, 480, 390, 36); g.titre(['reste en orbite', 'stays in orbit', 'يبقى في المدار'], 480, 436, 32); } }
}

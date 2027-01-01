// Chaque jeu, à chaque nombre de joueurs, jusqu'à sa vraie fin, avec des robots. Puis des soirées entières.
import { CATALOGUE } from '../src/shared/catalog.ts';
import { REGISTRE } from '../src/server/registre.ts';
import { bareme } from '../src/server/jeu.ts';
import { Rng } from '../src/shared/rng.ts';
import type { Joueur } from '../src/shared/types.ts';
const veut = process.argv.slice(2), L = CATALOGUE.filter(m => REGISTRE[m.id] && (!veut.length || veut.includes(m.id))); let ko = 0;
for (const m of L) {
  const out: string[] = []; const N = [...Array(m.max - m.min + 1).keys()].map(i => i + m.min); if (m.solo === 'record') N.unshift(1);
  for (const n of N) for (let g = 0; g < (veut.length ? 6 : 3); g++) {
    const js: Joueur[] = [...Array(n).keys()].map(i => ({ i, id: 'j' + i, nom: 'J' + i, c: i, co: true, robot: true })), e: any = { joueurs: js, rng: new Rng(`${m.id}${n}${g}`), traitre: n > 2 && g % 2 ? 1 : undefined, solo: n === 1, dessins: {}, pouvoirs: g > 0, difficile: g === 2 };
    try {
      const j = new REGISTRE[m.id](e); j.debut(); let t = 0, oct = 0, k = 0; while (!j.fini && t < 600000) { j.avance(50); t += 50; if (t % 200 === 0) for (let i = 0; i < n; i++) if (!j.hors[i]) j.robot(i); if (g === 1 && n > m.min + 1 && t === 9000) j.parti(n - 1); if (t % 500 === 0) { k++; for (let i = 0; i < n; i++) oct += JSON.stringify(m.mode === 'ecran' ? j.pad(i) : j.vue(i)).length; if (m.mode === 'ecran') oct += JSON.stringify(j.ecran()).length; } if (j.envois.length > 2000) throw new Error('trop d\'effets'); j.envois = []; }
      if (!j.fini) throw new Error('ne finit jamais'); if (j.score.some(x => !Number.isFinite(x)) || j.score.length !== n) throw new Error('score ' + j.score); if (j.points?.some(x => !Number.isFinite(x))) throw new Error('points ' + j.points); const p = j.points ?? bareme(j.score); if (!g) out.push(`${n}j ${Math.round(t / 1000)}s [${n === 1 ? j.record() : j.points ? 'groupe ' + p[0] : j.score.map(x => Math.round(x * 10) / 10)}] ${Math.round(oct / k / n)}o`);
    } catch (x: any) { if (ko++ < 4) out.push(`\n   ÉCHEC ${n}j graine ${g}: ${x.stack?.split('\n').slice(0, 3).join(' ')}`); }
  }
  console.log(m.id.padEnd(11), out.join(' | '));
}
console.log(ko ? `${ko} échecs` : `${L.length} jeux sur ${CATALOGUE.length}, tous finis`); process.exit(ko ? 1 : 0);

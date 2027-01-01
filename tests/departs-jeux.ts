// Chacun des 45 jeux, avec des joueurs qui partent et reviennent au hasard : il doit finir, avec un score propre, et ne jamais planter.
import { CATALOGUE } from '../src/shared/catalog.ts';
import { REGISTRE } from '../src/server/registre.ts';
import { Rng } from '../src/shared/rng.ts';
const NB = +(process.argv[2] ?? 12); let ko = 0;
for (const m of CATALOGUE) { const pb = new Set<string>(); let long = 0;
  for (let n = m.min; n <= m.max; n++) for (let g = 0; g < NB; g++) { const r = new Rng(`dj${m.id}${n}${g}`), js: any = [...Array(n).keys()].map(i => ({ i, id: 'j' + i, nom: 'J' + i, c: i, co: true, robot: true })), j: any = new REGISTRE[m.id]({ joueurs: js, rng: new Rng(`x${m.id}${n}${g}`), traitre: n > 2 && g % 2 ? 1 : undefined, dessins: {}, pouvoirs: true, photos: [] } as any); let t = 0;
    try { j.debut(); const reste = g % 3 === 0 ? 1 : 2; while (!j.fini && t < m.secs * 1000 + 90000) { j.avance(50); t += 50; if (t % 200 === 0) for (let i = 0; i < n; i++) if (!j.hors[i]) j.robot(i); if (t % 1000 === 0) { const v = [...Array(n).keys()].filter(i => !j.hors[i]), h = [...Array(n).keys()].filter(i => j.hors[i]); if (v.length > reste && r.b(0.05)) j.parti(r.pick(v)); if (h.length && r.b(0.05)) j.revenu(r.pick(h)); for (let i = 0; i < n; i++) JSON.stringify(m.mode === 'ecran' ? j.pad(i) : j.vue(i)); if (m.mode === 'ecran') JSON.stringify(j.ecran()); } j.envois = []; }
      if (!j.fini) long++; if (j.score.length !== n || j.score.some((x: number) => !Number.isFinite(x)) || j.points?.some((x: number) => !Number.isFinite(x))) pb.add('score ' + j.score); } catch (e: any) { pb.add(`${n}j : ${e.stack?.split('\n').slice(0, 2).join(' ')}`); } }
  if (pb.size || long) { if (pb.size) ko++; console.log(pb.size ? 'RATÉ ' : 'long ', m.id, long ? `${long} parties arrêtées par le garde-temps` : '', [...pb].slice(0, 2).join(' | ')); } }
console.log(ko ? ko + ' jeux à revoir' : '45 jeux tiennent quand les joueurs partent et reviennent'); process.exit(ko ? 1 : 0);

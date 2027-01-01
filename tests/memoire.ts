// Une longue soirée, deux fois de suite (revanche) : la mémoire du client et du serveur ne doit pas grimper sans fin.
import { Banc } from './banc.ts';
const b = new Banc(6, { ecran: true, seed: 'mem' }); await b.charge(); const s: any = b.s; const M: number[] = [], mb = () => Math.round(process.memoryUsage().heapUsed / 1e6);
for (let soir = 0; soir < 3; soir++) {
  b.avance(1500, 5); s.opts.manches = 7; s.lance(); let t = 0;
  while (s.phase !== 'fin' && t < 3e6) { b.avance(200, 0); b.rends(); t += 200; if (s.phase === 'pose') s.sieges.forEach((p: any) => s.poses.add(p.id)); }
  b.avance(4000, 4); (globalThis as any).gc?.(); M.push(mb()); console.log(`soirée ${soir + 1} : ${s.phase === 'fin' ? 'finie' : 'BLOQUÉE ' + s.phase}, ${Math.round(t / 60000)} min, mémoire ${M.at(-1)} Mo, taille de l'état du salon ${JSON.stringify(s.groupe).length} o`);
  s.act('e', { k: 'salon' }); s.phase = 'salon'; s.joues = [];
}
const e = b.tous.flatMap(a => a.erreurs); console.log(e.length, 'erreurs', e.slice(0, 2)); process.exit(M[2] > M[0] * 1.5 + 40 || e.length ? 1 : 0);

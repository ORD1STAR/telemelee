// Une soirée de sept jeux : Tonton, Mamie, Fax et Bip ne doivent jamais répéter une phrase.
import { Banc } from './banc.ts';
let ko = 0;
for (const [n, g] of [[3, 1], [5, 2], [8, 3], [4, 4]]) {
  const b = new Banc(n, { seed: 'rep' + g }); await b.charge(); const s: any = b.s, vus: string[] = []; let der: any = null;
  b.avance(1500); s.opts.manches = 7; s.lance(); for (let t = 0; s.phase !== 'fin' && t < 3e6; t += 100) { b.avance(100); if (s.phase === 'pose') s.sieges.forEach((p: any) => s.poses.add(p.id)); if (s.tonton && s.tonton !== der) { der = s.tonton; vus.push(s.tonton.t[0]); } }
  const dbl = vus.filter((x, i) => vus.indexOf(x) !== i); if (dbl.length) ko++; console.log(`${n} joueurs : ${vus.length} répliques, ${dbl.length} répétées ${dbl.slice(0, 3).join(' / ')}`);
}
process.exit(ko ? 1 : 0);

// Équilibre : des dizaines de parties entre robots. Aucun siège ne doit être avantagé, et chaque jeu doit durer ce qu'il annonce.
// npx tsx tests/equilibre.ts [parties] [part/sur]
import { CATALOGUE } from '../src/shared/catalog.ts';
import { REGISTRE } from '../src/server/registre.ts';
import { bareme } from '../src/server/jeu.ts';
import { Rng } from '../src/shared/rng.ts';
// TAILLES=3,7,8 pour d'autres nombres de joueurs
const TAILLES = process.env.TAILLES?.split(',').map(Number); const [NB = '30', P = '0/1'] = process.argv.slice(2), [pi, pn] = P.split('/').map(Number), out: string[] = []; let alerte = 0;
for (const [k, m] of CATALOGUE.entries()) { if (k % pn !== pi) continue; for (const n of TAILLES ?? [m.min, Math.min(m.max, Math.max(m.min, 5))].filter((x, i, a) => a.indexOf(x) === i && x >= m.min && x <= m.max)) {
  const sieges = Array(n).fill(0), dur: number[] = [], coop: number[] = []; let nul = 0;
  for (let g = 0; g < +NB; g++) { const js: any = [...Array(n).keys()].map(i => ({ i, id: 'j' + i, nom: 'J' + i, c: i, co: true, robot: true })), j: any = new REGISTRE[m.id]({ joueurs: js, rng: new Rng(`eq${m.id}${n}${g}`), dessins: {}, pouvoirs: g % 2 === 1 } as any); j.debut(); const ordre = new Rng('ordre' + g); let t = 0; while (!j.fini && t < 600000) { j.avance(50); t += 50; if (t % 200 === 0) for (const i of ordre.shuffle([...Array(n).keys()])) j.robot(i); j.envois = []; }
    dur.push(t / 1000); const p = j.points ?? bareme(j.score); if (j.points && new Set(j.points).size === 1) coop.push(p[0]); else { if (new Set(j.score).size === 1) nul++; p.forEach((v: number, i: number) => { sieges[i] += v; }); } }
  const moy = (a: number[]) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length), ps = sieges.map(s => s / Math.max(1, +NB - coop.length)), ec = Math.max(...ps) - Math.min(...ps), d = moy(dur), trop = d > m.secs * 1.35 || d < m.secs * 0.4, biais = coop.length < +NB && ec > 1.6;
  if (trop || biais || nul > +NB / 2) alerte++; out.push(`${(trop || biais || nul > +NB / 2) ? '!! ' : '   '}${m.id.padEnd(10)} ${n}j  ${Math.round(d)}s (annoncé ${m.secs}s)  ${coop.length ? `groupe ${moy(coop).toFixed(1)} pts` : ''}${coop.length < +NB ? `  sièges ${ps.map(x => x.toFixed(1)).join(' ')}  écart ${ec.toFixed(1)}` : ''}${nul ? `  égalités ${nul}` : ''}`);
} }
console.log(out.join('\n')); console.log(alerte, 'alertes'); process.exit(0);

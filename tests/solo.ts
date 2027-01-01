// Jouer seul : chaque record, chaque duel contre les robots, le défi du jour et le mode « un seul téléphone » vont jusqu'à leur résultat.
import { Banc } from './banc.ts';
import { CATALOGUE } from '../src/shared/catalog.ts';
let ko = 0; const jour = new Date().toISOString().slice(0, 10), L: any[] = [...CATALOGUE.filter(m => m.solo === 'record').map(m => ({ type: 'record', jeu: m.id })), ...['carambole', 'chat', 'the', 'quiz'].map(jeu => ({ type: 'robots', jeu, niveau: 1 })), { type: 'defi', jour }, { type: 'un', jeu: 'bombe', n: 4 }, { type: 'un', jeu: 'front', n: 4 }];
for (const o of L) { const b: any = new Banc(1, { seed: 'solo' + o.type + o.jeu, robots: false }); await b.charge(); const a = b.t[0].a, s = b.s; a.act('solo', { o }); let t = 0, fins = 0, av = '';
  while (t < 1.5e6) { b.avance(50, 8); t += 50; if (s.phase !== av) { av = s.phase; if (av === 'solofin') { fins++; if (o.type !== 'defi' || fins === 3) break; } } if (t % 600 === 0) { if (s.phase === 'solofin') a.act('suite'); a.act('pret'); const j = s.jeu; if (j && s.phase === 'jeu' && !j.fini) for (let i = 0; i < j.n; i++) if (!j.hors[i] && i < s.occ.length && !s.occ[i].robot) j.robot(i); if (s.phase === 'solofin') for (const z of a.zonesVues) if (/suite|encore|suiv/.test(z.id)) { z.cb?.({}); break; } } }
  const er = b.t[0].erreurs; const bon = s.phase === 'solofin' && !er.length && (o.type !== 'defi' || fins === 3); if (!bon) ko++; console.log(bon ? 'ok   ' : 'RATÉ ', o.type, o.jeu ?? '', Math.round(t / 1000) + ' s', s.phase, fins, er[0] ?? ''); }
console.log(ko, 'échecs'); process.exit(ko ? 1 : 0);

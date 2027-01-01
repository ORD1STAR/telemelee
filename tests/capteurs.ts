// Les capteurs, simulés : chaque jeu qui s'en sert doit réagir au mouvement, et rester calme quand rien ne bouge.
import { Banc } from './banc.ts';
let ko = 0; const ok = (n: string, b: boolean, d: any = '') => { if (!b) ko++; console.log(b ? 'ok   ' : 'RATÉ ', n, d); };
const b: any = new Banc(4, { seed: 'cap', robots: false }); await b.charge(); b.s.opts.mini = true;
const caps = b.t.map((x: any) => x.a.cap); for (const c of caps) Object.defineProperty(c, 'dispo', { get: () => true });
const pose = (i: number, o: any) => Object.assign(caps[i], o), tous = (o: any) => caps.forEach((_: any, i: number) => pose(i, o));
const lance = (id: string) => { b.s.phase = 'salon'; b.jeu(id); return b.s.jeu as any; }, va = (ms: number, f?: () => void) => { for (let t = 0; t < ms; t += 50) { f?.(); b.avance(50, 1); } };

// Tenu à 45 degrés, le téléphone est au repos. Penché, il dirige.
tous({ alpha: 0, beta: 45, gamma: 0, agit: 0 }); let j = lance('balltrap'); va(500); ok('balltrap : au repos, le viseur est au centre', Math.abs(j.X[0] - 480) < 8 && Math.abs(j.Y[0] - 270) < 8, [j.X[0], j.Y[0]]);
pose(0, { gamma: 20, beta: 60 }); va(400); ok('balltrap : penché, le viseur suit', j.X[0] > 700 && j.Y[0] > 330, [Math.round(j.X[0]), Math.round(j.Y[0])]);
tous({ beta: 50, gamma: 3 }); j = lance('chariots'); va(600); ok('chariots : droit', Math.abs(j.C[0].ix) < 0.05, j.C[0].ix); pose(0, { gamma: 24 }); va(300); ok('chariots : le volant tourne', j.C[0].ix > 0.6, j.C[0].ix);
// Un coup sur la table, et la crêpe se retourne sur tous les téléphones.
j = lance('crepes'); va(300); const s0 = j.S[0].t; while (j.gt < s0 - 40) va(50); caps.forEach((c: any) => c.onChoc?.(0, 3)); va(700); ok('crepes : la table tape pour tout le monde', j.h === 1, `${j.h} retournée`);
// La fuite : un quart de tour compte une fois, un tremblement autour de 45 degrés ne compte pas.
tous({ alpha: 45 }); j = lance('fuite'); va(300); const c0 = j.coups; let k = 0; va(4000, () => pose(0, { alpha: 45 + (k++ % 2 ? 4 : -4) })); ok('fuite : le tremblement ne tourne rien', j.coups === c0, j.coups - c0);
va(600, () => pose(0, { alpha: Math.min(135, caps[0].alpha + 10) })); va(900); ok('fuite : un quart de tour tourne une fois', j.coups === c0 + 1, j.coups - c0);
// Le réveil : écran contre la table, puis retourné.
j = lance('reveil'); tous({ beta: 178, gamma: 0 }); va(7000); while (j.ph === 'noir') va(100); pose(j.ou, { beta: 2 }); va(400); ok('reveil : retourner le bon téléphone', j.ph === 'qui' && j.juste, j.ph);
// Sur le front : tête baissée, trouvé. Tête levée, passé. Entre les deux, rien.
tous({ beta: 88, gamma: 0 }); j = lance('front'); va(300); const q = j.qui; j.go(); va(500); pose(q, { beta: 140 }); va(300); pose(q, { beta: 90 }); va(900); ok('front : tête baissée', j.ok === 1 && j.pas === 0, [j.ok, j.pas]); pose(q, { beta: 30 }); va(300); pose(q, { beta: 90 }); va(900); ok('front : tête levée', j.ok === 1 && j.pas === 1, [j.ok, j.pas]);
// Statues : immobile on garde ses cœurs, agité on en perd.
tous({ beta: 45, agit: 0.1 }); j = lance('statues'); va(200); while (j.ph === 'danse') va(100, () => tous({ agit: 0.1 })); va(1800, () => { pose(0, { agit: 4 }); pose(1, { agit: 0.3 }); }); ok('statues : qui bouge perd un cœur', j.vies[0] === 2 && j.vies[1] === 3, j.vies);
// Le serveur : à plat l'eau reste, penché elle coule.
tous({ beta: 3, gamma: -2, agit: 0 }); j = lance('serveur'); va(4000); pose(0, { gamma: 20 }); va(5000); ok('serveur : penché, l’eau coule', j.eau[0] < 90 && j.eau[1] === 100, j.eau.map(Math.round));
console.log(ko ? `${ko} problème(s)` : 'les capteurs répondent'); process.exit(ko ? 1 : 0);

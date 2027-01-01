import { Appareil, dors, planche, TAILLES } from './appareil.ts';
const U = 'http://localhost:2567', E = new Appareil(U, '', -1, 'fr', TAILLES.pc), T = ['Amine', 'Lina', 'Yanis', 'Sara'].map((n, i) => new Appareil(U, n, i, ['fr', 'en', 'ar', 'fr'][i], [TAILLES.normal, TAILLES.petit, TAILLES.android, TAILLES.large][i]));
const tous = [E, ...T]; setInterval(() => tous.forEach(x => x.image()), 50);
await dors(200); planche('/tmp/ph/0.png', [T[0], T[1], T[2]]); E.photo('/tmp/ph/0e.png');
await E.a.cree(true); await dors(300); const code = E.a.S.code; console.log('code', code); for (const t of T) await t.a.rejoins(code); await dors(1500); planche('/tmp/ph/1.png', T); E.photo('/tmp/ph/1e.png');
T[0].doigt('opt'); T[1].doigt(/^pj/); T[2].doigt('ate'); T[3].doigt('alb'); await dors(700); planche('/tmp/ph/2.png', T); [T[0], T[1], T[2], T[3]].forEach(t => t.doigt('retour')); await dors(200);
console.log(T[0].doigt('lance')); await dors(1200); planche('/tmp/ph/3.png', T); E.photo('/tmp/ph/3e.png'); process.exit(tous.some(x => x.erreurs.length) ? 1 : 0);

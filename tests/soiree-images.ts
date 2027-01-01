// Une image de chaque écran de la soirée, grand écran et deux téléphones. npx tsx tests/soiree-images.ts fr 8 tests/out/soir
import { Banc } from './banc.ts';
import { planche, TAILLES } from './appareil.ts';
const [L='fr', N='8', out='/tmp/soir']=process.argv.slice(2);
const b: any = new Banc(+N, { ecran: true, seed: 'vis'+L+N, robots: false, langues: [L], tailles: [TAILLES.petit, TAILLES.large] }); await b.charge(); if (b.e) b.e.a.prefs.langue = b.e.a.g.lang = L as any;
const im: string[] = []; const T=[b.e,b.t[0],b.t[1]]; const ph=(n:string)=>{ planche(`${out}-${n}.png`, T, 560, false); im.push(n); };
b.avance(4000,4); ph('0salon'); b.s.opts.manches=5; b.s.lance(); b.s.joueurs.forEach((p:any)=>{p.robot=true;}); const vu=new Set(); let c=b.s.temps, av='';
for (let t=0;b.s.phase!=='fin'&&t<2e6;t+=50){ b.avance(50, b.s.phase==='jeu'?0:4); if(b.s.phase!==av){av=b.s.phase;c=b.s.temps;} if(!vu.has(av)&&av!=='jeu'&&b.s.temps-c>(av==='revelation'?8000:av==='podium'?4000:2500)){vu.add(av); ph(vu.size+av);} }
b.avance(5000,4); ph('9fin'); console.log(im.join(' ')); process.exit(0);

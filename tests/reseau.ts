// De vrais clients, un vrai serveur, de vraies WebSockets : ouverture simultanée, soirée courte, coupures, débit et délais.
// npm run build, puis npx tsx tests/reseau.ts [joueurs]
// LENT=150 ajoute 150 ms aux allers-retours, avec de la gigue et 3 % de paquets perdus (TCP les renvoie : la connexion se fige un instant).
// CIBLE=https://… vise un serveur déjà lancé (Docker, VPS) où le groupe GRPE existe ; RELANCE=« docker restart … » le redémarre.
import { execSync, spawn } from 'node:child_process';
import { connect, createServer, type Socket } from 'node:net';
import { writeFileSync } from 'node:fs';
import { groupeVide } from '../src/server/store.ts';
import { Net } from '../src/client/net.ts';
import { Rng } from '../src/shared/rng.ts';
const N = +(process.argv[2] ?? 6), PORT = 2610 + N, LENT = +(process.env.LENT ?? 0), CIBLE = process.env.CIBLE, U = CIBLE ?? `http://localhost:${LENT ? PORT + 100 : PORT}`, F = `/tmp/tm-reseau-${N}.json`, dors = (ms: number) => new Promise(f => setTimeout(f, ms)), r = new Rng('reseau' + N);
const code = 'GRPE'; writeFileSync(F, JSON.stringify({ groupes: { [code]: groupeVide(code) }, defis: [] })); let journal = ''; const lance = () => { if (CIBLE) return { kill() { if (process.env.RELANCE && parti) execSync(process.env.RELANCE); } } as any; const x = spawn(process.execPath, ['dist/server.mjs'], { env: { ...process.env, PORT: String(PORT), DATA_FILE: F }, stdio: ['ignore', 'pipe', 'pipe'] }); x.stderr.on('data', d => { journal += d; }); x.stdout.resume(); return x; }; let parti = false, srv = lance(); parti = true;
if (LENT) { const tuyau = (a: Socket, b: Socket) => { let dernier = 0; a.on('data', d => { const t = Math.max(dernier, Date.now() + LENT / 2 + Math.random() * LENT * 0.3 + (Math.random() < 0.03 ? 250 : 0)); dernier = t; setTimeout(() => b.writable && b.write(d), t - Date.now()); }); a.on('close', () => setTimeout(() => b.destroy(), LENT)); a.on('error', () => b.destroy()); }; createServer(a => { const b = connect(PORT, 'localhost'); tuyau(a, b); tuyau(b, a); }).listen(PORT + 100); }
 process.on('exit', () => { parti = false; srv.kill(); });
let ko = 0; const ok = (n: string, b: boolean, d = '') => { if (!b) ko++; console.log(b ? 'ok   ' : 'RATÉ ', n, d); };
for (let i = 0; i < 60; i++) { try { if ((await fetch(U + '/sante')).ok) break; } catch { /* démarre */ } await dors(100); }

// 1. Un groupe qui existe déjà, rouvert par tout le monde au même instant.
const C = [...Array(N)].map(() => new Net(U)), J = C.map((_, i) => ({ code, jeton: 'jeton-essai-' + i, nom: 'Joueur ' + i, langue: ['fr', 'ar', 'en'][i % 3] })); const E = new Net(U);
const res = await Promise.all([...C.map((c, i) => c.entre(J[i])), E.entre({ code, ecran: true })]); await dors(600);
ok('tous entrent', res.every(Boolean)); ok('dans le même salon', new Set([...C, E].map(c => c.room?.roomId)).size === 1, code); ok('tous visibles', C[0].S.js?.length === N, `${C[0].S.js?.length}`);

// Le premier entré désigne un autre appareil comme écran, puis reprend : les rôles suivent, même après une coupure.
{ const cr = C.find(c => c.S.choix) ?? E, v = C.find(c => c !== cr)!, moi = v.S.moi; cr.act('ecranest', { id: moi }); await dors(400); ok('un téléphone désigné devient l’écran', v.S.role === 'ecran' && C[0].S.js.length >= N - 1 && !v.S.moi); v.infos.ecran = true; (v.room as any)?.connection?.close?.(4001); await dors(1500); ok('coupé, il revient en écran', v.S.role === 'ecran'); v.act('jouer'); for (let k = 0; k < 30 && (v.S.role !== 'joueur' || v.S.js?.length !== N); k++) await dors(100); v.infos.ecran = false; ok('il se remet à jouer', v.S.role === 'joueur' && v.S.js.length === N, v.S.js?.length); }
// 2. Une soirée de trois jeux, tout le monde tape n'importe où.
let octets = 0, paquets = 0, coupes = 0, reprises = 0; const vus = new Set<string>(), jeux = new Set<string>(), erreurs: string[] = [];
for (const c of C) { const f = c.recoit.bind(c); c.recoit = (p: any) => { octets += JSON.stringify(p).length; paquets++; f(p); }; } C.forEach(c => { const b = (c as any).branche.bind(c); (c as any).branche = (x: any) => { reprises++; b(x); }; });
const hote = () => C.find(c => c.S.hote === c.S.moi) ?? C[0]; hote().act('opts', { o: { manches: 3, ecran: true } }); await dors(200); hote().act('lance'); const T0 = Date.now(), DUREE = 32000; let prochaine = T0 + 9000; const lat: number[] = [];
while (Date.now() - T0 < DUREE) {
  await dors(60); for (const c of C) { const S = c.S; if (!c.room || !S.ph) continue; vus.add(S.ph); if (S.jid) jeux.add(S.jid);
    if (r.b(0.2)) { if (S.ph === 'vote' && S.props) c.act('vote', { v: r.pick(S.props as string[]) }); else if (S.ph === 'pose') c.act('pose'); else if (S.ph === 'jeu') { const q = (S.pad?.blocs ?? []).find((b: any) => b.opts); if (q) c.act('pad', { m: { c: q.id, v: r.pick(q.opts as any[]).id } }); else c.act('pad', { m: { b: 'a', e: r.b() ? 'd' : 'u' } }); } else c.act('pret'); } lat.push(c.lat); }
  if (Date.now() > prochaine) { prochaine += 8000; const c = r.pick(C); coupes++; try { (c.room as any)?.connection?.close?.(4001); } catch (e: any) { erreurs.push(e.message); } }
}
await dors(2500); const s = (Date.now() - T0) / 1000, ecart = Math.max(...C.map(c => c.now)) - Math.min(...C.map(c => c.now));
ok('la partie avance', vus.has('jeu') || vus.has('pose'), [...vus].join(' ')); ok('les coupés reviennent', C.every(c => c.room), `${coupes} coupures, ${reprises} retours`); ok('mêmes points partout', new Set(C.map(c => JSON.stringify((c.S.js ?? []).map((j: any) => [j.id, j.pts])))).size === 1);
ok('débit raisonnable', octets / N / s < 30000, `${(octets / N / s / 1024).toFixed(1)} Ko/s et ${(paquets / N / s).toFixed(1)} messages/s par téléphone`); ok('horloges d’accord', ecart < 15 + LENT / 2, `${ecart.toFixed(1)} ms d’écart, aller-retour ${lat.sort((x, y) => x - y)[lat.length >> 1]?.toFixed(1)} ms`); journal = journal.split(/\n(?=\S)/).filter(l => !/^Error: ouvert/.test(l)).join('\n'); ok('aucune erreur au serveur', !journal.trim() && !erreurs.length, (journal + erreurs.join()).slice(0, 600));
// 3. Le serveur redémarre en pleine partie : tout le monde se retrouve, sans rien toucher.
srv.kill('SIGKILL'); await dors(800); srv = lance(); await dors(9000);
ok('après un redémarrage, tous reviennent', C.every(c => c.room), C.map(c => c.statut).join(' ')); ok('et dans le même salon', new Set(C.map(c => c.room?.roomId)).size === 1); ok('avec leur nom', C[0].S.js?.length === N && C[0].S.js.every((j: any) => /^Joueur/.test(j.nom)), (C[0].S.js ?? []).map((j: any) => j.nom).join(', '));
console.log('jeux joués :', [...jeux].join(' ')); console.log(ko ? `${ko} problème(s)` : 'le réseau tient'); process.exit(ko ? 1 : 0);

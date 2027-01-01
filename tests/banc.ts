// Un salon complet et de vrais clients, sans réseau et sans attendre : le temps est simulé.
import { Salon } from '../src/server/salon.ts';
import { Appareil, TAILLES } from './appareil.ts';
import { VUES } from '../src/client/registre.ts';
export const NOMS = ['Amine', 'Lina', 'Yanis', 'Sara', 'Nour', 'Rayan', 'Inès', 'Karim'];
export class Banc {
  s: Salon; t: Appareil[] = []; e: Appareil | null = null; cid = new Map<Appareil, string>();
  constructor(public n: number, o: { ecran?: boolean; langues?: string[]; tailles?: any[]; seed?: any; robots?: boolean } = {}) {
    this.s = new Salon('TEST', null, null, o.seed ?? 7); for (let i = 0; i < n; i++) { const a = new Appareil('http://x', NOMS[i], i, o.langues?.[i % o.langues.length] ?? 'fr', o.tailles?.[i % o.tailles.length] ?? TAILLES.android); this.t.push(a); this.lie(a, 'c' + i); this.s.rejoint('c' + i, { kind: 'joueur', jeton: 'j' + i, nom: NOMS[i], c: i }); }
    if (o.ecran) { this.e = new Appareil('http://x', 'écran', -1, 'fr', [960, 540]); this.e.a.grandEcran = true; this.lie(this.e, 'e'); this.s.rejoint('e', { kind: 'ecran' }); } if (o.robots !== false) this.s.joueurs.forEach(p => { p.robot = true; });
    void VUES;
  }
  private lie(a: Appareil, id: string) { this.cid.set(a, id); const s = this.s; (a.a.net as any).room = { send: (k: string, m: any) => { if (k === 'a') s.act(id, m); }, leave() {} }; a.a.net.statut = 'ok'; Object.defineProperty(a.a.net, 'now', { get: () => s.temps }); }
  get tous() { return this.e ? [this.e, ...this.t] : this.t; }
  envoie() { for (const a of this.tous) { const p = this.s.paquet(this.cid.get(a)!); if (p) a.a.net.recoit(JSON.parse(JSON.stringify(p))); } }
  avance(ms: number, rendu = 0) { for (let t = 0; t < ms; t += 50) { this.s.tick(50); this.envoie(); if (rendu && Math.round(this.s.temps / 50) % rendu === 0) this.rends(); } }
  rends() { for (const a of this.tous) a.image(this.s.temps + 1000); }
  jeu(id: string) { this.s.echauffement = true; this.s.choisit(id); this.s.sieges.forEach(p => this.s.poses.add(p.id)); let k = 0; while (this.s.phase !== 'jeu' && k++ < 1000) this.avance(50); }
  async charge() { for (const [k, f] of Object.entries(VUES)) { const m = await f(); for (const a of this.tous) a.a.vues[k] = m; } this.envoie(); this.rends(); for (let i = 0; i < 20; i++) await new Promise(r => setTimeout(r, 15)); }
}

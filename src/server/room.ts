// Le lien entre Colyseus et le salon. Toutes les règles sont dans salon.ts.
import { randomUUID } from 'node:crypto';
import { Room, type AuthContext, type Client } from '@colyseus/core';
import { Salon } from './salon.ts';
import { ouvreStore } from './store.ts';
export const store = ouvreStore();
export const ouverts = new Map<string, SalonRoom>();
/** Codes en train de s'ouvrir : si deux téléphones rouvrent le même lien au même instant, un seul salon naît. */
const reserves = new Set<string>();
const LETTRES = 'ABCDEFGHJKLMNPRSTUVWXYZ';
const MAX = Number(process.env.MAX_SALONS ?? 300);
const ENTREES = Number(process.env.MAX_ENTREES ?? 90), entrees = new Map<string, number>(); setInterval(() => entrees.clear(), 60000).unref();
const PAS = 50;     // 20 images d'état par seconde

export function codeLibre(): string { for (;;) { let c = ''; for (let i = 0; i < 4; i++) c += LETTRES[Math.floor(Math.random() * LETTRES.length)]; if (!ouverts.has(c) && !reserves.has(c)) return c; } }

export class SalonRoom extends Room {
  s!: Salon; private der = 0; /** Pas de jeu plantés. Au-delà de deux secondes, tout le monde revient au salon. */ private rates = 0; maxClients = 24; private vide = 0;
  /** Par adresse : quelqu'un ne peut ni ouvrir des salons à la chaîne, ni essayer tous les codes. */
  static async onAuth(_t: string, o: any, x: AuthContext) {
    const ip = String((Array.isArray(x?.ip) ? x.ip[0] : x?.ip) ?? ''), k = (entrees.get(ip) ?? 0) + 1; entrees.set(ip, k); if (k > ENTREES) throw new Error('doucement'); void o; return true;
  }
  async onCreate(o: any) {
    if (ouverts.size >= MAX) throw new Error('complet');
    const veut = typeof o?.code === 'string' && /^[A-Z]{4}$/.test(o.code) ? o.code : null; if (veut && (ouverts.has(veut) || reserves.has(veut))) throw new Error('ouvert');
    let code = veut ?? codeLibre(); reserves.add(code); let g = await store.groupe(code).catch(() => null);
    if (!veut) for (let i = 0; i < 20 && g; i++) { reserves.delete(code); code = codeLibre(); reserves.add(code); g = await store.groupe(code).catch(() => null); }
    this.roomId = code; ouverts.set(code, this); reserves.delete(code); this.s = new Salon(code, store, g); this.autoDispose = false; this.patchRate = null; this.maxMessagesPerSecond = 120;
    this.onMessage('a', (c: Client, m: any) => { try { this.s.act(c.sessionId, m); } catch (e: any) { console.error(`[${code}] action`, e); } });
    this.onMessage('h', (c: Client, m: any) => c.send('h', { c: typeof m?.c === 'number' ? m.c : 0, s: this.maintenant() }));   // réglage des horloges
    this.der = performance.now();
    this.setSimulationInterval(() => this.pas(), PAS);
  }
  private maintenant() { return this.s.temps + Math.min(200, performance.now() - this.der); }
  private pas() {
    const n = performance.now(), dt = Math.min(250, n - this.der); this.der = n;
    try { this.s.tick(dt); this.rates = 0; } catch (e) { console.error(`[${this.s.code}] ${this.s.phase} ${this.s.jeuId}`, e); if (this.s.jeu) this.s.jeu.fin(); this.rates += 1; if (this.rates > 40) { this.rates = 0; this.s.secours(); } }
    for (const c of this.clients) { const p = this.s.paquet(c.sessionId); if (p) c.send('s', p); }
    this.vide = this.clients.length ? 0 : this.vide + dt; if (this.vide > 180000 || (this.s.solo && this.vide > 20000)) this.disconnect();
  }
  onJoin(c: Client, o: any) {
    const r = this.s.rejoint(c.sessionId, { kind: o?.ecran ? 'ecran' : 'joueur', jeton: typeof o?.jeton === 'string' && /^[\w-]{12,40}$/.test(o.jeton) ? o.jeton : randomUUID(), nom: typeof o?.nom === 'string' ? o.nom : undefined, c: Number.isInteger(o?.c) ? o.c : undefined, langue: o?.langue });
    if (!r.ok) throw new Error(r.err);
  }
  onLeave(c: Client) { this.s.quitte(c.sessionId); }
  onDispose() { this.s?.sauve(); if (this.s) ouverts.delete(this.s.code); }
}

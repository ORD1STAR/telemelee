import { Client, type Room } from '@colyseus/sdk';
/** Liaison avec le salon : connexion, horloge commune, reprise automatique. */
export class Net {
  room: Room | null = null; S: any = {}; off = 0; private echs: { rtt: number; off: number }[] = []; private t: any; ferme = false; statut: 'libre' | 'connexion' | 'ok' | 'coupe' | 'plein' | 'absent' = 'libre'; fxs: any[] = []; infos: any = null; essais = 0; private c: Client; lat = 0; surMaj: () => void = () => {};
  constructor(public url = location.origin) { this.c = new Client(url.replace(/^http/, 'ws')); }
  get now() { return performance.now() + this.off; }
  /** Temps du jeu en cours, en millisecondes, avancé localement entre deux messages. */
  get gt() { const g = this.S.g; return g ? g.gt + Math.max(0, this.now - g.at) * g.rate : 0; }
  async entre(o: { code?: string; cree?: boolean; ecran?: boolean; jeton?: string; nom?: string; c?: number; langue?: string; connu?: boolean }): Promise<boolean> {
    this.infos = o; this.statut = 'connexion'; this.ferme = false;
    try {
      const op = { ecran: o.ecran, jeton: o.jeton, nom: o.nom, c: o.c, langue: o.langue, code: o.code };
      let r: Room;
      if (o.cree) r = await this.c.create('salon', op);
      else {
        // Un salon où l'on était déjà se rouvre même s'il n'a encore rien gardé, par exemple après une mise à jour du serveur.
        // Salon déjà ouvert : on entre. Sinon on le rouvre, et si quelqu'un vient de le faire, on entre chez lui.
        let q: any = null, x: Room | null = null;
        for (let k = 0; k < 5 && !x; k++) {
          try { x = await this.c.joinById(o.code!, op); break; } catch (e: any) { if (/plein/.test(e?.message ?? '')) { this.statut = 'plein'; return false; } }
          q = await fetch(`${this.url}/api/salon/${o.code}`).then(y => y.json()).catch(() => null); if (!q?.ok && !(q && o.connu)) { this.statut = q ? 'absent' : 'coupe'; return false; }
          if (!q.ouvert) try { x = await this.c.create('salon', op); break; } catch { /* un autre a été plus rapide */ }
          await new Promise(f => setTimeout(f, 150 + k * 200));
        }
        if (!x) { this.statut = 'coupe'; return false; } r = x;
      }
      this.branche(r); return true;
    } catch (e: any) { this.statut = /plein/.test(e?.message ?? '') ? 'plein' : 'coupe'; return false; }
  }
  private branche(r: Room) {
    this.room = r; this.S = {}; this.statut = 'ok'; this.essais = 0; this.infos = { ...this.infos, code: r.roomId, cree: false, connu: true }; (r as any).reconnection && ((r as any).reconnection.enabled = false);
    r.onMessage('s', (p: any) => this.recoit(p));
    r.onMessage('h', (m: any) => { const n = performance.now(), rtt = n - m.c; this.lat = rtt; this.echs.push({ rtt, off: m.s + rtt / 2 - n }); if (this.echs.length > 12) this.echs.shift(); const b = this.echs.slice().sort((a, c) => a.rtt - c.rtt)[0]; this.off = this.echs.length < 3 ? b.off : this.off + (b.off - this.off) * (Math.abs(b.off - this.off) > 200 ? 1 : 0.3); });
    r.onLeave(() => { if (this.room !== r) return; this.room = null; clearInterval(this.t); if (!this.ferme) { this.statut = 'coupe'; this.reprend(); } });
    const h = () => { try { r.send('h', { c: performance.now() }); } catch { /* fermé */ } }; this.echs = []; h(); setTimeout(h, 120); setTimeout(h, 300); setTimeout(h, 600); clearInterval(this.t); this.t = setInterval(h, 3000);
  }
  /** Applique un paquet de différences à l'état local. */
  recoit(p: any) { const fx = p.fx; delete p.fx; if (p.v === null) this.S.v = null; else if (p.v) { const v = this.S.v ? { ...this.S.v } : {}; for (const k in p.v) { if (p.v[k] === null) delete v[k]; else v[k] = p.v[k]; } this.S.v = v; } delete p.v; for (const k in p) { if (p[k] === null) delete this.S[k]; else this.S[k] = p[k]; } if (fx) this.fxs.push(...fx); this.surMaj(); }
  private reprend() { if (this.ferme || this.statut === 'connexion') return; const d = Math.min(5000, 300 * 1.6 ** this.essais++); setTimeout(async () => { if (this.ferme || this.room) return; const o = this.infos; await this.entre(o); if (!this.room && !this.ferme && this.statut === 'coupe') this.reprend(); }, d); }
  act(k: string, m: any = {}) { try { this.room?.send('a', { k, ...m }); } catch { /* coupé */ } }
  quitte(voulu = true) { this.ferme = true; clearInterval(this.t); if (voulu) this.act('quitte'); const r = this.room; this.room = null; this.S = {}; this.statut = 'libre'; try { r?.leave(); } catch { /* déjà parti */ } }
}

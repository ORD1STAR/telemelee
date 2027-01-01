// La mémoire du groupe : albums, titres, dessins de l'atelier, défis du jour.
// PostgreSQL si DATABASE_URL est donné, sinon un fichier JSON dans data/.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import pg from 'pg';

export interface Soiree { date: string; vainqueur: string; c: number; scores: { nom: string; c: number; pts: number }[]; jeux: string[]; traitre?: { nom: string; mission: number; reussie: boolean; demasque: boolean } | null; trahison?: string; dessin?: any; titres?: { nom: string; t: number }[] }
export interface Groupe { code: string; cree: string; vu: string; soirees: Soiree[]; stats: Record<string, Record<string, number>>; titres: Record<string, number[]>; dessins: Record<string, string>; tonton: { antenne: number; moustache: number }; the: number; deja?: Record<string, string[]> }
export interface Defi { jour: string; nom: string; pts: number }
export const groupeVide = (code: string): Groupe => ({ code, cree: new Date().toISOString(), vu: new Date().toISOString(), soirees: [], stats: {}, titres: {}, dessins: {}, tonton: { antenne: 0, moustache: 0 }, the: 0 });

export interface Store { groupe(code: string): Promise<Groupe | null>; garde(g: Groupe): Promise<void>; defi(d: Defi): Promise<void>; defis(jour: string): Promise<Defi[]>; fin(): Promise<void> }

class Fichier implements Store {
  private d: { groupes: Record<string, Groupe>; defis: Defi[] } = { groupes: {}, defis: [] }; private t: any = null;
  constructor(private f: string) { try { this.d = JSON.parse(readFileSync(f, 'utf8')); } catch { /* premier lancement */ } }
  private ecrit() {
    if (this.t) return;
    this.t = setTimeout(() => { this.t = null; this.tout(); }, 400);
  }
  private tout() { mkdirSync(dirname(this.f), { recursive: true }); writeFileSync(this.f + '.tmp', JSON.stringify(this.d)); renameSync(this.f + '.tmp', this.f); }
  async groupe(c: string) { const g = this.d.groupes[c]; return g ? structuredClone(g) : null; }
  async garde(g: Groupe) { this.d.groupes[g.code] = structuredClone(g); this.ecrit(); }
  async defi(d: Defi) { this.d.defis.push(d); this.d.defis = this.d.defis.slice(-2000); this.ecrit(); }
  async defis(jour: string) { return this.d.defis.filter(d => d.jour === jour).sort((a, b) => b.pts - a.pts).slice(0, 20); }
  async fin() { if (this.t) { clearTimeout(this.t); this.t = null; this.tout(); } }
}

class Postgres implements Store {
  private p: pg.Pool; private pret: Promise<any>;
  constructor(url: string) {
    this.p = new pg.Pool({ connectionString: url, max: 5 }); this.p.on('error', e => console.error('base de données :', e.message));
    this.pret = this.p.query(`
      create table if not exists groupes (code text primary key, vu timestamptz not null default now(), donnees jsonb not null);
      create table if not exists defis (id bigserial primary key, jour date not null, nom text not null, pts int not null, le timestamptz not null default now());
      create index if not exists defis_jour on defis (jour, pts desc);`); this.pret.catch(e => console.error('base de données injoignable, les albums ne seront pas gardés :', e.message));
  }
  async groupe(c: string) { await this.pret; const r = await this.p.query('select donnees from groupes where code=$1', [c]); return r.rows[0]?.donnees ?? null; }
  async garde(g: Groupe) { await this.pret; await this.p.query('insert into groupes(code,donnees) values($1,$2) on conflict(code) do update set donnees=$2, vu=now()', [g.code, JSON.stringify(g)]); }
  async defi(d: Defi) { await this.pret; await this.p.query('insert into defis(jour,nom,pts) values($1,$2,$3)', [d.jour, d.nom, d.pts]); }
  async defis(jour: string) { await this.pret; const r = await this.p.query('select nom, pts from defis where jour=$1 order by pts desc limit 20', [jour]); return r.rows.map(x => ({ jour, ...x })); }
  async fin() { await this.p.end(); }
}
export class Memoire extends Fichier { constructor() { super('/dev/null'); } async garde() {} async defi() {} }
export function ouvreStore(): Store {
  const url = process.env.DATABASE_URL;
  return url ? new Postgres(url) : new Fichier(process.env.DATA_FILE ?? 'data/telemelee.json');
}

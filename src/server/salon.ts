// Le salon : une soirée complète, du QR code à la revanche. Aucune dépendance au réseau,
// ce qui permet de simuler des soirées entières dans les tests.
import { randomBytes } from 'node:crypto';
import { temporise, type Evt, type Fx, type Joueur, type Pad, type T3 } from '../shared/types.ts';
import { CATALOGUE, META } from '../shared/catalog.ts';
import { plan as faitPlan, type Ecart, type Plan, type Dir, local, OPP } from '../shared/layout.ts';
import { MISSIONS, PIM, PIMENTS } from '../shared/piment.ts';
import { Rng } from '../shared/rng.ts';
import { bareme, type Jeu } from './jeu.ts';
import { cree } from './registre.ts';
import { groupeVide, type Groupe, type Soiree, type Store } from './store.ts';
import { REPLIQUES, replique, type Hote } from './repliques.ts';

export type Phase = 'salon' | 'attente' | 'vote' | 'pose' | 'mission' | 'regle' | 'jeu' | 'podium' | 'entracte' | 'repos' | 'proces' | 'declaration' | 'revelation' | 'fin' | 'solofin';
export interface P extends Joueur { jeton: string; pts: number; joker: boolean; vole: number; passe: boolean; absent: number; virt?: boolean; batterie?: number; petit?: boolean; dernierGeste: number; permis?: boolean; langue?: string }
export interface Opts { ecran: 'avec' | 'sans'; lent: boolean; rapides: boolean; ecart: Ecart; manches: number; traitre: boolean; mini: boolean; difficile: boolean; famille: boolean }
export interface SoloOpt { type: 'record' | 'robots' | 'defi' | 'un'; jeu?: string; niveau?: number; jour?: string; n?: number }
export interface Arrivee { kind: 'joueur' | 'ecran'; jeton?: string; nom?: string; c?: number; langue?: string }
interface Client { id: string; kind: 'joueur' | 'ecran'; jeton: string; o: Arrivee; p?: P; fx: Fx[]; der: Record<string, string>; derV: Record<string, string>; aV?: boolean }

/** Les jeux qui demandent de bien lire, d'écrire ou de bluffer : hors du vote en Mode Famille. */
const GRANDS = new Set(['fil', 'coffre', 'pacte', 'the', 'dessin', 'quiz', 'combien', 'quiadit', 'encheres', 'tribunal', 'bombe', 'front']);
/** Le nom du fichier principal servi aux téléphones. Un téléphone resté ouvert pendant une mise à jour voit la différence et se recharge. */
export const VERSION = { v: '' };
const D = { vote: 12000, mission: 9000, regle: 7000, podium: 10000, entracte: 16000, repos: 30000, proces: 25000, declaration: 12000, revelation: 15000 };

export class Salon {
  temps = 0; phase: Phase = 'salon'; pt = 0; pe = 0;
  joueurs: P[] = []; clients = new Map<string, Client>(); hote = ''; /** Le maître du jeu choisi. S'il se déconnecte, un autre tient le rôle jusqu'à son retour. */ titulaire = '';
  opts: Opts = { ecran: 'sans', lent: false, rapides: true, ecart: 'normal', manches: 5, traitre: true, mini: false, difficile: false, famille: false };
  manche = 0; joues: string[] = []; props: string[] = []; votes: Record<string, string> = {}; rng: Rng;
  jeu: Jeu | null = null; jeuId = ''; sieges: P[] = []; plan: Plan | null = null; posee = ''; poses = new Set<string>(); ponts: { i: number; bord: Dir; t: number }[] = [];
  piment: { id: string; reste: number; txt?: string; par?: string } | null = null; pimentRefuse = false; valid: Record<string, boolean> = {};
  traitre: P | null = null; mission = -1; etoile = ''; derniers: string[] = []; suivi = { dernierGagne: false, traitreDernier: false, voteReussi: false, jokerAutre: false, trahi: false };
  soupcons: Record<string, string> = {}; declare: boolean | null = null; private annonce = false; private chute = 0; objections: Record<string, boolean> = {}; verdict: any = null;
  res: any = null; denonce: Record<string, string> = {}; tonton: { h: Hote; t: T3; at: number } = { h: 'tonton', t: ['', '', ''], at: 0 };
  pause: { par: string; raison: 'bouton' | 'deco' | 'cache'; t: number } | null = null; prets = new Set<string>();
  echauffement = false; stats: Record<string, Record<string, number>> = {}; depuisRepos = 0; entracteDernier = ''; memo: { k: string; a: string; b: string }[] = []; souvenirs: { k: string; d: any }[] = [];
  solo: (SoloOpt & { etape: number; pts: number[]; jeux: string[] }) | null = null; defis: any[] = [];
  groupe: Groupe; seq = 0; private robotT = 0; finiLe = 0;

  constructor(public code: string, public store: Store | null = null, groupe?: Groupe | null, seed?: number | string) {
    this.groupe = groupe ?? groupeVide(code); this.rng = new Rng(seed ?? undefined); this.dit('accueil');
  }

  // ───────────── connexions ─────────────
  rejoint(cid: string, o: Arrivee): { ok: boolean; err?: string; i?: number } {
    const jeton = o.jeton || 'x' + cid; if (!this.createur) this.createur = jeton; const c: Client = { id: cid, kind: o.kind, jeton, o, fx: [], der: {}, derV: {} };
    if (o.kind === 'ecran') { this.clients.set(cid, c); if (this.phase === 'salon' && !this.solo) this.opts.ecran = 'avec'; return { ok: true }; }
    let p = this.joueurs.find(x => x.jeton === jeton && !x.robot && !x.virt);
    if (!p) {
      if (this.joueurs.length >= 8) return { ok: false, err: 'plein' };
      p = this.entre(jeton, o); this.tous({ s: 'arrivee' + (this.joueurs.length - 1) });
      if (this.phase === 'salon') this.dit('arrivee', { a: p.nom });
    } else {
      for (const [k, x] of this.clients) if (x.p === p && k !== cid) this.clients.delete(k);
      const avant = p.co; p.co = true; p.absent = 0;
      if (!avant && this.jeu) { const s = this.sieges.indexOf(p); if (s >= 0) this.jeu.revenu(s); }
      if (this.pause?.raison === 'deco' && this.pause.par === p.id) this.pause = null;
    }
    this.assure(p); c.p = p; this.clients.set(cid, c);
    return { ok: true, i: p.i };
  }
  /** Un joueur de plus, ou un écran qui redevient le joueur qu'il était. */
  private entre(jeton: string, o: Arrivee): P {
    const av = this.coulisses.get(jeton), libres = [...Array(8).keys()].filter(c => !this.joueurs.some(x => x.c === c)), v = av?.p.c ?? o.c; this.coulisses.delete(jeton);
    const c = libres.includes(v as number) ? v! : libres[0], nom = this.nomLibre(av?.p.nom ?? o.nom);
    const p: P = av ? Object.assign(av.p, { c, nom, co: true, absent: 0, dernierGeste: this.temps }) : { i: 0, id: 'j' + this.seq++, jeton, nom, c, co: true, pts: 0, joker: true, vole: 0, passe: false, absent: 0, dernierGeste: this.temps, chapeau: 0, coque: 0, danse: 0, langue: o.langue };
    this.joueurs.push(p); this.renum(); if (av?.tit) this.hote = this.titulaire = p.id; return p;
  }
  /** Il y a toujours un maître du jeu présent : le premier arrivé, ou celui qui tient le rôle en attendant son retour. */
  private assure(p: P) {
    if (!this.joueurs.some(x => x.id === this.titulaire)) this.titulaire = this.joueurs.some(x => x.id === this.hote) ? this.hote : '';
    if (!this.titulaire) this.hote = this.titulaire = p.id; else if (p.id === this.titulaire) this.hote = p.id; else if (!this.joueurs.some(x => x.id === this.hote && x.co)) this.hote = p.id;
  }

  // ───────────── qui est l'écran ─────────────
  /** Celui qui a ouvert le salon. Il choisit l'écran, même si un autre est le maître du jeu. */
  createur = '';
  /** Les joueurs dont l'appareil sert d'écran : ils retrouvent leur nom et leur couleur en revenant. */
  coulisses = new Map<string, { p: P; tit: boolean }>();
  /** Le créateur choisit l'écran. S'il est parti, c'est le maître du jeu. */
  choisitEcran(c: Client) { return !this.solo && (c.jeton === this.createur || (!!c.p && c.p.id === this.hote && ![...this.clients.values()].some(x => x.jeton === this.createur))); }
  /** L'appareil désigné devient l'écran et ne joue plus. L'ancien écran, s'il est au créateur ou à un joueur, se met à jouer. */
  designe(c: Client) {
    if (c.kind === 'ecran') return; const av = [...this.clients.values()].filter(x => x.kind === 'ecran' && (x.jeton === this.createur || this.coulisses.has(x.jeton)));
    const p = c.p!; this.coulisses.set(c.jeton, { p, tit: this.titulaire === p.id }); this.sors(p); c.kind = 'ecran'; c.p = undefined; this.opts.ecran = 'avec';
    c.fx.push({ s: 'rideau', dis: ['Cet appareil est l’écran. Pose-le bien en vue.', 'This device is the screen. Put it where everyone can see it.', 'هذا الجهاز هو الشاشة. ضعه حيث يراه الجميع.'] });
    for (const x of av) this.faitJouer(x);
  }
  /** Un écran se remet à jouer. Refusé si les huit places sont prises. */
  faitJouer(c: Client) {
    if (c.kind !== 'ecran') return; if (this.joueurs.length >= 8) { c.fx.push({ dis: ['Les huit places sont prises : cet appareil reste l’écran.', 'All eight seats are taken: this device stays the screen.', 'المقاعد الثمانية مشغولة: يبقى هذا الجهاز هو الشاشة.'] }); return; }
    const p = this.entre(c.jeton, c.o); c.kind = 'joueur'; c.p = p; this.assure(p); c.fx.push({ s: 'arrivee' + p.c, dis: ['Tu joues maintenant avec cet appareil.', 'You’re now playing on this device.', 'أنت تلعب الآن بهذا الجهاز.'] });
  }
  private sors(p: P) { for (const [k, v] of this.photos) if (v.de === p.id) this.photos.delete(k); this.joueurs = this.joueurs.filter(x => x !== p); this.renum(); if (this.hote === p.id) this.changeHote(); if (this.hote === p.id) this.hote = ''; if (this.titulaire === p.id) this.titulaire = this.hote; }
  private nomLibre(n?: string) {
    let b = (n || 'Joueur').replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, 12) || 'Joueur', k = 2; if (b in {}) b = b.slice(0, 11) + '!'; let r = b;
    while (this.joueurs.some(x => x.nom.toLowerCase() === r.toLowerCase())) r = b.slice(0, 10) + ' ' + k++;
    return r;
  }
  private renum() { this.joueurs.forEach((p, i) => { p.i = i; }); }
  quitte(cid: string, voulu = false) {
    const c = this.clients.get(cid); if (!c) return; this.clients.delete(cid);
    const p = c.p; if (!p || [...this.clients.values()].some(x => x.p === p)) return;
    p.co = false; p.absent = this.temps;
    if (voulu || this.phase === 'salon') { if (voulu) this.retire(p); }
    else if (this.phase === 'jeu' && !this.pause && this.sieges.includes(p)) this.pause = { par: p.id, raison: 'deco', t: this.temps };
    if (this.hote === p.id) this.changeHote();
  }
  private changeHote() { const h = this.joueurs.find(x => x.co && !x.robot && !x.virt); if (h) this.hote = h.id; }
  /** Les photos du groupe, avec l'accord de chacun : une par personne, effacées à la fin de la soirée. */
  photos = new Map<string, { de: string; d: Uint8Array }>();
  photo(jeton: string, d: Uint8Array | null) {
    const p = jeton && this.joueurs.find(x => x.jeton === jeton && !x.robot); if (!p || this.phase === 'fin') return false; for (const [k, v] of this.photos) if (v.de === p.id) this.photos.delete(k);
    if (!d) return true; if (!photoSure(d)) return false; this.photos.set('p' + randomBytes(12).toString('hex'), { de: p.id, d }); return true;
  }
  retire(p: P) {
    for (const [k, v] of this.photos) if (v.de === p.id) this.photos.delete(k);
    if (this.jeu) { const s = this.sieges.indexOf(p); if (s >= 0) this.jeu.parti(s); }
    if (this.phase === 'salon') { this.joueurs = this.joueurs.filter(x => x !== p); this.renum(); }
    if (this.pause?.par === p.id) this.pause = null;
    if (this.hote === p.id) this.changeHote(); if (this.titulaire === p.id) this.titulaire = this.hote === p.id ? '' : this.hote;
  }
  ajouteRobot(nom: string, c?: number) {
    const libres = [...Array(8).keys()].filter(k => !this.joueurs.some(x => x.c === k)); if (!libres.length) return null;
    const p: P = { i: 0, id: 'r' + this.seq++, jeton: 'robot' + this.seq, nom, c: c ?? libres[0], co: true, robot: true, pts: 0, joker: true, vole: 0, passe: false, absent: 0, dernierGeste: 0, danse: this.seq % 4, chapeau: 0, coque: 0 };
    this.joueurs.push(p); this.renum(); return p;
  }
  get presents() { return this.joueurs.filter(p => p.co || (this.temps - p.absent < 20000)); }
  get humains() { return this.joueurs.filter(p => !p.robot && !p.virt && p.co); }
  get nEcrans() { return [...this.clients.values()].filter(c => c.kind === 'ecran').length; }
  get f() { return temporise(this.opts); }

  // ───────────── effets et répliques ─────────────
  tous(fx: Fx) { for (const c of this.clients.values()) c.fx.push(fx); }
  vers(p: P | undefined, fx: Fx) { for (const c of this.clients.values()) if (c.p === p) c.fx.push(fx); }
  ecrans(fx: Fx) { for (const c of this.clients.values()) if (c.kind === 'ecran') c.fx.push(fx); }
  private cats = new Set<string>();
  /** Une réplique propre à un jeu ne sert qu'une fois par soirée. */
  dejaDit(c: string) { if (!REPLIQUES[c] || this.cats.has(c)) return true; this.cats.add(c); return false; }
  dit(cat: string, v: Record<string, string | number> = {}) { const r = replique(cat, this.rng, v); if (r) this.tonton = { ...r, at: this.temps }; }
  private phaseA(ph: Phase, duree = 0) { this.phase = ph; this.pt = this.temps; this.pe = duree ? this.temps + duree * this.f : 0; this.prets.clear(); }

  // ───────────── la soirée ─────────────
  lance() {
    const pr = this.presents.filter(p => !p.robot); if (pr.length < 2 && !this.joueurs.some(p => p.robot)) return;
    this.joueurs = this.joueurs.filter(p => p.co); this.renum();
    this.joueurs.forEach(p => { p.pts = 0; p.joker = true; p.vole = 0; p.passe = false; });
    this.manche = 0; this.joues = []; this.piment = null; this.stats = {}; this.memo = []; this.souvenirs = []; this.derniers = []; this.verdict = null; this.soupcons = {}; this.declare = null; this.objections = {}; this.etoile = ''; this.entracteDernier = '';
    this.suivi = { dernierGagne: false, traitreDernier: false, voteReussi: false, jokerAutre: false, trahi: false };
    this.traitre = null; this.mission = -1;
    if (this.opts.traitre && this.joueurs.length >= 3 && !this.rng.b(0.2)) {
      const avant = this.groupe.soirees.at(-1)?.traitre?.nom;      // le traître change à chaque soirée
      const cand = this.joueurs.filter(p => p.nom !== avant); this.traitre = this.rng.pick(cand.length ? cand : this.joueurs);
      this.mission = this.rng.i(MISSIONS.length);
    }
    this.vaVote();
  }
  /** Les jeux possibles pour les présents. Si les réglages, la carte piment et les jeux déjà vus ne laissent rien, on les lève un par un. Vide seulement s'il manque du monde. */
  eligibles(): string[] {
    const n = this.presents.filter(p => !p.passe).length, pi = this.piment ? PIM[this.piment.id] : null, ecranOk = this.opts.ecran === 'avec' || this.opts.mini || this.nEcrans > 0;
    const tous = CATALOGUE.filter(m => m.min <= n && n <= m.max), F: ((m: (typeof CATALOGUE)[number]) => boolean)[] = [m => m.mode !== 'ecran' || ecranOk, m => !(this.opts.famille && GRANDS.has(m.id)), m => this.opts.rapides || !m.rapide, m => !(pi && pi.exclut.includes(m.id)), m => !this.joues.includes(m.id)];
    const garde = (k: number) => tous.filter(m => F.slice(0, k).every(f => f(m))).map(m => m.id); let L = garde(F.length); if (L.length >= 3) return L;
    for (let k = F.length - 1; k >= 0; k--) { L = garde(k); if (L.length) return L; } return [];
  }
  propose() {
    let el = this.eligibles();
    // variété : on préfère les modes et les genres pas encore vus, et la Table d'abord
    const vus = this.joues.map(id => META[id]), w = (id: string) => {
      const m = META[id]; let s = 1; if (!vus.some(v => v.genre === m.genre)) s *= 2; if (vus.at(-1)?.mode === m.mode && m.mode !== 'table') s *= 0.5;
      if (m.mode === 'main') s *= 0.6; if (m.mode === 'table' && !vus.some(v => v.mode === 'table')) s *= 3; if (this.manche === this.opts.manches - 1 && (m.genre === 'cooperation')) s *= 0.3; return s;
    };
    const out: string[] = [];
    while (out.length < 3 && el.length) { const tot = el.reduce((a, b) => a + w(b), 0); let r = this.rng.f() * tot, k = el[0]; for (const id of el) { r -= w(id); if (r <= 0) { k = id; break; } } out.push(k); el = el.filter(x => x !== k && !(META[x].genre === META[k].genre && el.length > 4)); }
    return out;
  }
  vaVote() {
    if (this.depuisRepos >= 6) { this.depuisRepos = 0; this.dit('repos'); return this.phaseA('repos', D.repos / this.f); }
    this.joueurs.forEach(p => { p.passe = false; }); this.props = this.propose(); this.votes = {}; this.etoile = ''; if (!this.props.length) return this.vaAttente();
    this.phaseA('vote', D.vote); this.dit(this.manche === this.opts.manches - 1 ? 'finale' : 'vote', { a: this.meneur()?.nom ?? '' });
  }
  meneur() { const s = this.joueurs.slice().sort((a, b) => b.pts - a.pts); return s.length > 1 && s[0].pts > s[1].pts ? s[0] : null; }
  dernier() { const s = this.joueurs.filter(p => p.co).sort((a, b) => a.pts - b.pts); return s.length > 1 && s[0].pts < s[1].pts ? s[0] : s.length ? s[0] : null; }
  /** Trop peu de monde pour continuer : on attend, et la soirée reprend dès que quelqu'un revient. */
  private vaAttente() { this.jeu = null; this.phaseA('attente'); }
  /** Un jeu choisi ne peut plus se jouer, parce que des joueurs sont partis entre-temps. */
  private annule() { this.posee = ''; if (this.echauffement || this.solo) { this.echauffement = false; this.phaseA('salon'); return; } this.vaVote(); }
  /** Dernier recours, si une phase plante en boucle : le salon reste ouvert et tout le monde y revient. */
  secours() { this.jeu = null; this.pause = null; this.echauffement = false; this.chute = 0; this.piment = null; if (this.humains.length) { this.joueurs = this.joueurs.filter(p => p.co); this.renum(); } this.phaseA('salon'); }
  private depouille() {
    let n = this.presents.filter(p => !p.passe).length; if (n < 2) { this.joueurs.forEach(p => { p.passe = false; }); n = this.presents.length; }
    const jouable = (id: string) => META[id].min <= n && n <= META[id].max; if (!this.props.some(jouable)) this.props = this.propose(); else this.props = this.props.filter(jouable); if (!this.props.length) return this.vaAttente();
    const c: Record<string, number> = {}; for (const v of Object.values(this.votes)) c[v] = (c[v] ?? 0) + 1;
    const max = Math.max(0, ...this.props.map(p => c[p] ?? 0)); const id = this.rng.pick(this.props.filter(p => (c[p] ?? 0) === max));
    if (this.etoile && this.etoile === id) this.suivi.voteReussi = true;
    this.choisit(id);
  }
  choisit(id: string) {
    const m = META[id]; if (!m || (!this.solo && this.presents.filter(p => !p.passe).length < m.min)) return this.annule(); this.jeuId = id;
    let part = this.presents.filter(p => !p.passe); if (part.length > m.max) part = part.slice(0, m.max);
    this.sieges = part;
    if (m.mode === 'table' && !this.solo) {
      const cle = part.map(p => p.id).join() + this.opts.ecart;
      if (this.posee !== cle) { this.plan = faitPlan(part.length, this.opts.ecart); this.poses.clear(); this.posee = ''; part.forEach(p => { if (p.robot) this.poses.add(p.id); }); this.phaseA('pose'); this.dit('pose'); return; }
    } else if (!this.solo) this.posee = '';
    this.apresPose();
  }
  private apresPose() {
    if (META[this.jeuId].mode === 'table') { this.posee = this.sieges.map(p => p.id).join() + this.opts.ecart; if (!this.plan || this.plan.n !== this.sieges.length) this.plan = faitPlan(this.sieges.length, this.opts.ecart); }
    if (this.manche === 0 && !this.echauffement && !this.solo && this.joueurs.length >= 3 && this.opts.traitre) { this.phaseA('mission', D.mission); this.dit('mission'); return; }
    this.vaRegle();
  }
  vaRegle() { this.phaseA('regle', META[this.jeuId].son ? D.regle + 2500 : D.regle); this.dit(this.dejaDit('avant_' + this.jeuId) ? 'regle' : 'avant_' + this.jeuId, {}); }
  vaJeu() {
    const sg = this.sieges; let occ = sg;
    if (!this.solo) { const mi = META[this.jeuId].min; if (sg.filter(p => this.presents.includes(p)).length < mi) return this.annule(); if (sg.filter(p => p.co).length < mi) return; }   // coupé à l'instant : la règle reste affichée vingt secondes au plus
    if (this.piment?.id === 'chaise' && !this.echauffement) occ = sg.map((_, i) => sg[(i - 1 + sg.length) % sg.length]);   // le siège i est joué par son voisin
    this.occ = occ;
    const js: Joueur[] = sg.map((p, i) => ({ i, id: p.id, nom: p.nom, c: p.c, co: p.co, robot: occ[i].robot, chapeau: p.chapeau, coque: p.coque, danse: p.danse }));
    const tr = this.traitre ? sg.indexOf(this.traitre) : -1;
    this.jeu = cree(this.jeuId, {
      joueurs: js, plan: this.plan && this.plan.n === sg.length ? this.plan : faitPlan(sg.length, this.opts.ecart), traitre: tr >= 0 ? tr : undefined, solo: !!this.solo,
      rng: new Rng(this.solo?.type === 'defi' ? `${this.solo.jour}-${this.solo.etape}` : this.rng.i(2 ** 30)), difficile: this.opts.difficile, pouvoirs: this.groupe.the > 0, un: this.solo?.type === 'un', dessins: this.groupe.dessins, photos: [...this.photos.keys()], niveau: this.solo?.niveau, deja: this.solo?.type === 'defi' ? undefined : (this.groupe.deja ??= {}),
    } as any);
    this.chute = 0; for (const c of this.clients.values()) delete (c as any).img; this.phaseA('jeu'); this.joueurs.forEach(p => { p.dernierGeste = this.temps; }); this.jeu.debut();
    sg.forEach((p, i) => { if (!p.co) this.jeu!.parti(i); });
  }
  occ: P[] = [];
  get vitesse() { return (this.opts.lent ? 0.5 : this.opts.famille ? 0.7 : 1) * (this.piment?.id === 'accelere' && !this.echauffement ? 1.5 : 1); }

  private finJeu() {
    this.chute = 0;
    const j = this.jeu!; const m = j.meta;
    for (const s of j.stats) this.compte(this.occ[s.i], s.k, s.v);
    if (j.album) this.souvenirs.push(j.album);
    if (m.id === 'the') this.groupe.the++;
    if (m.bouge || m.mode !== 'table') this.posee = '';
    if (this.solo) return this.finSolo(j);
    if (this.echauffement) { this.echauffement = false; this.jeu = null; this.phaseA('salon'); this.dit('echauffement'); return; }
    const final = this.manche === this.opts.manches - 1;
    let pts = j.points ? j.points.map(x => x * (final ? 2 : 1)) : bareme(j.score, final);
    const brut = j.score.slice(), pi = this.piment?.id;
    if (pi === 'envers' && !j.points) { const hi = pts.indexOf(Math.max(...pts)), lo = brut.indexOf(Math.min(...brut)); if (hi !== lo) [pts[hi], pts[lo]] = [pts[lo], pts[hi]]; }
    const gains: Record<string, number> = {}; this.occ.forEach((p, i) => { gains[p.id] = pts[i]; });
    const chef = this.meneur();
    if (pi === 'tete' && chef && !j.points) { const c = this.occ.indexOf(chef); if (c >= 0) this.occ.forEach((p, i) => { if (brut[i] > brut[c]) gains[p.id] += 3; }); }
    if (pi === 'binomes' && !j.points) for (let i = 0; i + 1 < this.occ.length; i += 2) { const g = this.occ.slice(i, this.occ.length - i === 3 ? i + 3 : i + 2), moy = Math.ceil(g.reduce((a, p) => a + gains[p.id], 0) / g.length); g.forEach(p => { gains[p.id] = moy; }); if (g.length === 3) break; }
    if (this.opts.famille && !j.points) this.occ.forEach(p => { if (p.petit) gains[p.id] += final ? 4 : 2; });      // le coup de pouce des petits
    this.joueurs.forEach(p => { if (p.passe && p.co) gains[p.id] = 1; });      // passer un jeu ne coûte rien
    const avant = Object.fromEntries(this.joueurs.map(p => [p.id, p.pts]));
    const basAvant = this.manche > 0 ? this.dernier() : null;
    for (const p of this.joueurs) p.pts += gains[p.id] ?? 0;
    const mx = Math.max(...brut), mn = Math.min(...brut), coop = !!j.points && new Set(j.points).size === 1;
    const nul = !j.points && brut.length > 1 && mx === mn, gagnants = coop || nul ? [] : this.occ.filter((_, i) => brut[i] === mx), perdants = coop || mx === mn ? [] : this.occ.filter((_, i) => brut[i] === mn);
    if (perdants.length === 1) this.derniers.push(perdants[0].id);
    if (this.traitre) {
      if (basAvant && gagnants.includes(basAvant as P) && basAvant !== this.traitre) this.suivi.dernierGagne = true;
      if (perdants.includes(this.traitre)) this.suivi.traitreDernier = true;
      if (j.stats.some(s => s.k === 'trahis' && this.occ[s.i] === this.traitre)) this.suivi.trahi = true;
    }
    this.res = { jeu: this.jeuId, gains, avant, scores: Object.fromEntries(this.occ.map((p, i) => [p.id, brut[i]])), coop: coop ? j.points![0] : 0, gagnants: gagnants.map(p => p.id), final };
    this.joues.push(this.jeuId); this.manche++; this.depuisRepos++; this.jeu = null; this.denonce = {};
    const g = gagnants[0]?.nom ?? '', l = perdants[0]?.nom ?? '', ec = Math.max(...this.joueurs.map(p => p.pts)) - Math.min(...this.joueurs.map(p => p.pts));
    if (nul) this.dit('egalite'); else if ((g || coop && j.points![0] >= 3) && this.rng.b(0.6) && !this.dejaDit('apres_' + this.res.jeu)) this.dit('apres_' + this.res.jeu, { a: g || this.joueurs[0].nom }); else if (coop) this.dit(j.points![0] >= 3 ? 'groupeOk' : 'groupeRate'); else if (this.rng.b(0.25) && ec >= 8) this.dit('ecart', { n: ec }); else if (this.rng.b(0.5) && l) this.dit('moquerie', { a: l, b: g }); else this.dit('bravo', { a: g, b: l });
    this.phaseA('podium', D.podium); this.tous({ s: 'fanfare' }); gagnants.forEach(p => this.vers(p, { s: 'victoire' }));
    if (this.piment && --this.piment.reste < 0) this.piment = null;
  }
  compte(p: P | undefined, k: string, v = 1) { if (!p) return; const s = (this.stats[p.nom] ??= {}); if (k.startsWith('max:')) s[k] = Math.max(s[k] ?? 0, v); else s[k] = (s[k] ?? 0) + v; }
  private apresPodium() {
    const d = this.piment && PIM[this.piment.id].denonce ? this.comptage(this.denonce) : null;
    if (d && d.top && d.max >= Math.max(2, this.humains.length / 2)) { const p = this.joueurs.find(x => x.id === d.top); if (p) p.pts = Math.max(0, p.pts - 1); }
    if (this.piment && this.piment.reste === 0) this.piment = null;
    if (this.manche >= this.opts.manches) return this.vaProces();
    if (this.manche === Math.min(2, this.opts.manches - 1)) return this.vaEntracte();
    this.vaVote();
  }
  private comptage(v: Record<string, string>) { const c: Record<string, number> = {}; for (const x of Object.values(v)) c[x] = (c[x] ?? 0) + 1; const e = Object.entries(c).sort((a, b) => b[1] - a[1]); return { c, max: e[0]?.[1] ?? 0, top: e[0] && (!e[1] || e[1][1] < e[0][1]) ? e[0][0] : '' }; }
  vaEntracte() {
    this.entracteDernier = this.dernier()?.nom ?? ''; this.pimentRefuse = false; this.tirePiment(); this.valid = {};
    this.phaseA('entracte', D.entracte); this.dit('entracte', { a: this.meneur()?.nom ?? '', b: this.entracteDernier }); this.tous({ s: 'rideau' });
  }
  tirePiment(sauf = '') {
    const ok = PIMENTS.filter(c => c.id !== sauf && !(c.id === 'tete' && !this.meneur()) && !(c.id === 'roi' && !this.meneur()) && !(c.id === 'binomes' && this.presents.length < 4));
    const c = this.rng.pick(ok); this.piment = { id: c.id, reste: 2, par: this.dernier()?.id }; if (c.id === 'blanche') this.piment.txt = '';
  }

  // ───────────── procès ─────────────
  vaProces() {
    if (this.joueurs.length < 3 || !this.opts.traitre) return this.vaFin();
    this.soupcons = {}; this.phaseA('proces', D.proces); this.dit('proces'); this.tous({ s: 'gong' });
  }
  private finProces() {
    if (this.traitre && this.manuelle()) { this.declare = null; this.objections = {}; return this.phaseA('declaration', D.declaration); }
    this.vaRevelation();
  }
  /** Ce que le jeu ne peut pas voir, le traître le déclare, et le groupe peut dire « Objection ». */
  private manuelle() { return MISSIONS[this.mission]?.manuel && !(this.mission === 5 && this.suivi.trahi); }
  private reussie(): boolean {
    const t = this.traitre!, s = this.suivi, contre = this.comptage(this.soupcons);
    switch (this.mission) {
      case 0: { const c: Record<string, number> = {}; this.derniers.filter(x => x !== t.id).forEach(x => { c[x] = (c[x] ?? 0) + 1; }); return Object.values(c).some(x => x >= 2); }
      case 2: return s.dernierGagne;
      case 3: return s.traitreDernier && !contre.c[t.id];
      case 4: return Object.entries(contre.c).some(([k, v]) => k !== t.id && k !== 'personne' && v >= 2);
      case 6: return s.voteReussi;
      case 7: return s.jokerAutre;
      case 5: if (s.trahi) return true;
    }
    const obj = Object.values(this.objections).filter(Boolean).length; return !!this.declare && obj <= (this.humains.length - 1) / 2;
  }
  vaRevelation() {
    const c = this.comptage(this.soupcons), t = this.traitre, gains: Record<string, number> = {};
    let reussie = false, demasque = false;
    if (t) {
      demasque = c.top === t.id; reussie = this.reussie();
      if (demasque) { for (const [q, v] of Object.entries(this.soupcons)) if (v === t.id && q !== t.id) gains[q] = 1; } else if (reussie) gains[t.id] = 3;
      if (!demasque && c.top && c.top !== 'personne') for (const [q, v] of Object.entries(this.soupcons)) if (v === c.top) this.compte(this.joueurs.find(p => p.id === q), 'condamnes');
      if (reussie) this.memo.push({ k: 'mission', a: t.nom, b: '' });
    } else for (const [q, v] of Object.entries(this.soupcons)) if (v === 'personne') gains[q] = 1;
    for (const p of this.joueurs) p.pts += gains[p.id] ?? 0;
    this.verdict = { traitre: t?.id ?? '', mission: t ? MISSIONS[this.mission].t : null, reussie, demasque, gains, votes: c.c };
    this.phaseA('revelation', D.revelation); this.annonce = true; this.dit('suspense'); this.tous({ s: 'fax' });
  }
  vaFin() {
    const s = this.joueurs.slice().sort((a, b) => b.pts - a.pts), v = s[0], V = s.filter(p => p.pts === v.pts), noms = V.map(p => p.nom).join(' & ');
    const gagnes: { nom: string; t: number }[] = [], g = this.groupe;
    for (const p of this.joueurs) {
      const st = this.stats[p.nom] ?? {}, cu = (g.stats[p.nom] ??= {}), av = (k: string) => cu[k] ?? 0;
      const avant = { vols: av('volsok'), colle: av('colle'), trahis: av('trahis'), cond: av('condamnes') };
      for (const [k, x] of Object.entries(st)) cu[k] = k.startsWith('max:') ? Math.max(av(k), x) : av(k) + x;
      cu.soirees = av('soirees') + 1; if (V.includes(p)) cu.victoires = av('victoires') + 1; if (p === this.traitre) cu.traitre = av('traitre') + 1;
      const T = (t: number, ok: boolean) => { const l = (g.titres[p.nom] ??= []); if (ok && !l.includes(t)) { l.push(t); gagnes.push({ nom: p.nom, t }); } };
      T(0, av('volsok') >= 20); T(1, av('colle') >= 3); T(3, av('trahis') >= 5); T(4, (st.bombes ?? 0) >= 5); T(5, av('dessins') >= 3 && !av('reconnu')); T(6, av('condamnes') >= 3);
      T(7, (st.sieste ?? 0) > 0); T(8, V.includes(p) && this.entracteDernier === p.nom && this.joueurs.length > 2); T(9, av('max:crepes') >= 10); void avant;
    }
    const ail = this.joueurs.map(p => [p, this.stats[p.nom]?.ailleurs ?? 0] as const).sort((a, b) => b[1] - a[1])[0];
    if (ail && ail[1] >= 15) { const l = (g.titres[ail[0].nom] ??= []); if (!l.includes(2)) { l.push(2); gagnes.push({ nom: ail[0].nom, t: 2 }); } }
    const so: Soiree = {
      date: new Date().toISOString(), vainqueur: noms, c: v?.c ?? 0, scores: s.map(p => ({ nom: p.nom, c: p.c, pts: p.pts })), jeux: this.joues.slice(),
      traitre: this.traitre ? { nom: this.traitre.nom, mission: this.mission, reussie: !!this.verdict?.reussie, demasque: !!this.verdict?.demasque } : null,
      trahison: this.memo.length ? JSON.stringify(this.memo.at(-1)) : undefined, dessin: this.souvenirs.find(x => x.k === 'dessin')?.d, titres: gagnes,
    };
    g.soirees.push(so); g.soirees = g.soirees.slice(-60); g.vu = so.date; this.store?.garde(g).catch(e => console.error('album', e.message));
    this.res = { titres: gagnes, vainqueur: v?.id };
    this.photos.clear(); this.phaseA('fin'); this.dit('fin', { a: noms }); this.tous({ s: 'generique' });
  }

  // ───────────── solo ─────────────
  lanceSolo(s: SoloOpt) {
    const jeux = s.type === 'defi' ? new Rng('defi' + s.jour).sample(CATALOGUE.filter(m => m.solo === 'record' && m.id !== 'serveur').map(m => m.id), 3) : [META[s.jeu ?? '']?.id ?? 'taupe'];
    this.solo = { ...s, etape: 0, pts: [], jeux };
    if (s.type === 'robots' || (META[jeux[0]].min > 1 && s.type !== 'record' && s.type !== 'un' && s.type !== 'defi')) { const noms = ['Bzzt', 'Grille-pain', 'Minitel', 'Cafetière']; const n = META[jeux[0]].id === 'the' ? 4 : 3; while (this.joueurs.length < n + 1) this.ajouteRobot(noms[this.joueurs.length - 1]); }
    if (s.type === 'un') { const n = Math.max(3, Math.min(8, s.n ?? 4)); while (this.joueurs.length < n) { const p = this.ajouteRobot('')!; p.robot = false; p.virt = true; } this.joueurs.forEach((p, i) => { p.nom = `${i + 1}`; }); }
    this.choisit(jeux[0]);
  }
  private finSolo(j: Jeu) {
    const s = this.solo!; // au défi, les trois jeux pèsent pareil : 100 points pour une bonne partie
    const bon: Record<string, number> = { balltrap: 60, court: 60, echo: 10, memory: 200, mur: 50, peinture: 480, photo: 14, taupe: 40 }, r = Math.max(0, j.record()), pts = s.type === 'defi' ? Math.min(200, Math.round(r / (bon[this.jeuId] ?? 50) * 100)) : s.type === 'record' ? Math.round(r) : j.score[0];
    s.pts.push(pts); const cl = j.points ? j.points : j.score;
    this.res = { jeu: this.jeuId, pts, tot: s.pts.reduce((a, b) => a + b, 0), liste: s.pts.slice(), jeux: s.jeux, type: s.type, suite: s.type === 'defi' && s.etape < 2, classement: this.sieges.map((p, i) => ({ nom: p.nom, c: p.c, s: Math.round(cl[i] * 10) / 10 })).sort((a, b) => b.s - a.s), rang: 1 + cl.filter(x => x > cl[0]).length };
    this.jeu = null; this.phaseA('solofin'); this.dit(pts > 0 ? 'bravo' : 'moquerie', { a: this.joueurs[0].nom, b: '' }); this.tous({ s: 'fanfare' });
    if (s.type === 'defi' && s.etape === 2 && this.store) { const d = { jour: s.jour!, nom: this.joueurs[0].nom, pts: this.res.tot }; this.store.defi(d).then(() => this.store!.defis(s.jour!)).then(l => { this.defis = l; }).catch(() => {}); }
  }

  // ───────────── actions des téléphones ─────────────
  act(cid: string, m: any) {
    const c = this.clients.get(cid); if (!c || !m || typeof m !== 'object') return; const p = c.p, k = m.k;
    const hote = !!p && p.id === this.hote || (c.kind === 'ecran' && !this.humains.length);
    if (k === 'opts' && hote && m.o && typeof m.o === 'object') { for (const q of ['ecran', 'lent', 'rapides', 'ecart', 'traitre', 'mini', 'difficile', 'famille', 'manches'] as const) if (q in m.o) { const v = m.o[q]; if (q === 'ecran' ? v === 'avec' || v === 'sans' : q === 'ecart' ? ['serre', 'normal', 'large'].includes(v) : q === 'manches' ? [3, 5, 7].includes(v) : typeof v === 'boolean') { (this.opts as any)[q] = v; if (q === 'ecran' && v === 'sans' && this.phase === 'salon') for (const x of [...this.clients.values()]) if (x.kind === 'ecran' && this.coulisses.has(x.jeton)) this.faitJouer(x); if (q === 'famille' && v) { this.opts.traitre = false; this.opts.difficile = false; } } } return; }
    if (k === 'ecranest' && this.phase === 'salon' && this.choisitEcran(c)) { const q = m.id === 'moi' ? c : [...this.clients.values()].find(x => x.p && x.p.id === m.id && !x.p.robot && !x.p.virt); if (q) this.designe(q); return; }
    if (k === 'jouer' && this.phase === 'salon' && c.kind === 'ecran' && !this.solo && (this.coulisses.has(c.jeton) || c.jeton === this.createur)) { this.faitJouer(c); return; }
    if (c.kind === 'ecran') { if (k === 'danse') return; if (k === 'pause' && this.pause) { this.pause = null; } return; }
    if (!p) return; p.dernierGeste = this.temps;
    switch (k) {
      case 'moi': {
        if (typeof m.nom === 'string' && this.phase === 'salon') { const av = p.nom; p.nom = ''; p.nom = this.nomLibre(m.nom || av); }
        if (Number.isInteger(m.c) && m.c >= 0 && m.c < 8 && !this.joueurs.some(x => x.c === m.c) && this.phase === 'salon') p.c = m.c;
        const nv = (this.groupe.stats[p.nom]?.soirees ?? 0);
        if (Number.isInteger(m.chapeau) && m.chapeau >= 0 && m.chapeau <= Math.min(8, 1 + nv)) p.chapeau = m.chapeau;
        if (Number.isInteger(m.coque) && m.coque >= 0 && m.coque <= Math.min(5, nv)) p.coque = m.coque;
        if (Number.isInteger(m.danse) && m.danse >= 0 && m.danse <= Math.min(4, 1 + nv)) p.danse = m.danse;
        if (typeof m.petit === 'boolean' && ['salon', 'fin', 'vote', 'entracte'].includes(this.phase)) p.petit = m.petit; if (typeof m.batterie === 'number') p.batterie = m.batterie; if (typeof m.permis === 'boolean') p.permis = m.permis; return;
      }
      case 'danse': { const q = this.joueurs.find(x => x.id === m.id) ?? p; if (this.temps - ((q as any).saute ?? -1e9) < 250) return; this.tous({ s: 'saut' }); (q as any).saute = this.temps; return; }
      case 'tonton': if (hote) { const nv = this.groupe.soirees.length; if (Number.isInteger(m.antenne)) this.groupe.tonton.antenne = Math.max(0, Math.min(3, nv, m.antenne)); if (Number.isInteger(m.moustache)) this.groupe.tonton.moustache = Math.max(0, Math.min(3, nv, m.moustache)); this.aGarder ||= this.temps + 1500; } return;
      case 'atelier': if (['taupe', 'crepe', 'mouton'].includes(m.q) && typeof m.px === 'string' && /^[0-9a-g.]{576}$/.test(m.px)) { this.groupe.dessins[m.q] = m.px; this.aGarder ||= this.temps + 1500; } else if (m.px === null && typeof m.q === 'string') { delete this.groupe.dessins[m.q]; this.aGarder ||= this.temps + 1500; } return;
      case 'hote': if (hote && this.joueurs.some(x => x.id === m.id && x.co && !x.robot && !x.virt)) this.hote = this.titulaire = m.id; return;
      case 'vire': if (hote && this.phase === 'salon') { const q = this.joueurs.find(x => x.id === m.id); if (q && q !== p) this.joueurs = this.joueurs.filter(x => x !== q); this.renum(); } return;
      case 'robot': if (hote && this.phase === 'salon') this.ajouteRobot(['Bzzt', 'Grille-pain', 'Minitel', 'Cafetière', 'Radiateur', 'Mixeur', 'Fer à friser'].find(n => !this.joueurs.some(x => x.nom === n)) ?? 'Robot'); return;
      case 'lance': if (hote && (this.phase === 'salon' || this.phase === 'fin')) this.lance(); return;
      case 'echauffe': if (hote && this.phase === 'salon' && Object.hasOwn(META, String(m.id)) && this.joueurs.length >= META[m.id].min && this.joueurs.length <= META[m.id].max) { this.echauffement = true; this.choisit(m.id); } return;
      case 'solo': if (this.phase === 'salon' && this.joueurs.length === 1 && m.o && ['record', 'robots', 'defi', 'un'].includes(m.o.type)) this.lanceSolo({ type: m.o.type, jeu: Object.hasOwn(META, String(m.o.jeu)) ? String(m.o.jeu) : undefined, jour: /^\d{4}-\d\d-\d\d$/.test(String(m.o.jour)) && Math.abs(Date.parse(m.o.jour) - Date.now()) < 2 * 864e5 ? String(m.o.jour) : new Date().toISOString().slice(0, 10), n: Number.isInteger(m.o.n) ? m.o.n : 4 } as SoloOpt); return;
      case 'solosuite': if (this.phase === 'solofin' && this.solo) { if (this.res.suite && !m.rejoue) { this.solo.etape++; this.choisit(this.solo.jeux[this.solo.etape]); } else { if (this.solo.type === 'defi') { this.solo.etape = 0; this.solo.pts = []; } else this.solo.pts = []; this.choisit(this.solo.jeux[0]); } } return;
      case 'revanche': if (this.phase === 'fin') { this.prets.add(p.id); if (hote || this.prets.size >= Math.ceil(this.humains.length / 2)) this.lance(); } return;
      case 'rejoue': if (this.phase === 'fin' && hote && Object.hasOwn(META, String(m.id)) && this.joueurs.length >= META[m.id].min && this.joueurs.length <= META[m.id].max) { this.echauffement = true; this.choisit(m.id); } return;
      case 'salon': if (hote) { this.jeu = null; this.pause = null; this.echauffement = false; this.phaseA('salon'); this.joueurs = this.joueurs.filter(x => x.co); this.renum(); this.dit('accueil'); } return;
      case 'vote': if (this.phase === 'vote' && this.props.includes(m.id)) this.votes[p.id] = m.id; return;
      case 'etoile': if (this.phase === 'vote' && p === this.traitre && this.mission === 6 && this.props.includes(m.id)) this.etoile = m.id; return;
      case 'pose': if (this.phase === 'pose' && this.sieges.includes(p)) { if (!this.poses.has(p.id)) { this.poses.add(p.id); this.tous({ s: 'domino' }); } } return;
      case 'pont': if (this.phase === 'pose' && ['N', 'S', 'E', 'O'].includes(m.bord)) this.pont(this.sieges.indexOf(p), m.bord); return;
      case 'ecart': if (hote && this.phase === 'pose' && ['serre', 'normal', 'large'].includes(m.v)) { this.opts.ecart = m.v; this.plan = faitPlan(this.sieges.length, m.v, this.plan?.order); } return;
      case 'passe': if (['vote', 'regle', 'pose'].includes(this.phase) && !this.solo) { p.passe = !!m.v; const reste = this.presents.filter(x => !x.passe).length; if (this.phase !== 'vote') { if (reste < META[this.jeuId].min) { p.passe = false; return; } this.sieges = this.sieges.filter(x => x !== p); if (!p.passe) this.sieges = this.joueurs.filter(x => this.sieges.includes(x) || x === p); this.posee = ''; this.choisit(this.jeuId); } } return;
      case 'pret': this.prets.add(p.id); return;
      case 'finir': if (hote && this.phase === 'attente') { if (this.manche) this.vaFin(); else this.secours(); } return;
      case 'suite': if (hote && ['podium', 'entracte', 'regle', 'mission', 'repos', 'revelation'].includes(this.phase) && this.temps - this.pt > 1500) this.pe = this.temps; return;
      case 'joker': this.joker(p, m.sur); return;
      case 'denonce': if (this.phase === 'podium' && this.joueurs.some(x => x.id === m.id)) this.denonce[p.id] = m.id; return;
      case 'refuse': if (this.phase === 'entracte' && !this.pimentRefuse && this.piment?.par === p.id) { this.pimentRefuse = true; this.tirePiment(this.piment.id); this.piment!.par = p.id; this.valid = {}; this.pe = Math.max(this.pe, this.temps + 9000 * this.f); this.tous({ s: 'carte' }); } return;
      case 'regleblanche': if (this.phase === 'entracte' && this.piment?.id === 'blanche' && this.piment.par === p.id && typeof m.t === 'string') { this.piment.txt = m.t.replace(/[<>]/g, '').slice(0, 70); this.valid = {}; this.pe = this.temps + 12000 * this.f; } return;
      case 'valide': if (this.phase === 'entracte') this.valid[p.id] = !!m.v; return;
      case 'soupcon': if (this.phase === 'proces' && (m.id === 'personne' || (this.joueurs.some(x => x.id === m.id) && m.id !== p.id))) this.soupcons[p.id] = m.id; return;
      case 'declare': if (this.phase === 'declaration' && p === this.traitre && this.declare === null) { this.declare = !!m.v; this.pe = this.temps + (m.v ? 9000 : 500) * this.f; } return;
      case 'objection': if (this.phase === 'declaration' && p !== this.traitre) this.objections[p.id] = !!m.v; return;
      case 'pause': if (this.pause) this.pause = null; else if (this.phase === 'jeu') this.pause = { par: p.id, raison: m.cache ? 'cache' : 'bouton', t: this.temps }; return;
      case 'stop': if (hote && this.jeu) { this.pause = null; this.jeu.fin(); } return;
      case 't': { if (!this.jeu || this.pause || this.chute || !Array.isArray(m.e)) return; const s = this.sieges.indexOf(p); if (s < 0) return; for (const e of m.e.slice(0, 20)) this.touche(s, e); return; }
      case 'pad': { if (!this.jeu || this.pause || this.chute) return; const s = this.occ.indexOf(p); if (s >= 0 && m.m && typeof m.m === 'object') this.jeu.manette(s, { ...m.m, t: this.versJeu(m.m.t) }); return; }
      case 'quitte': this.retire(p); return;
    }
  }
  /** L'heure du geste, pas son heure d'arrivée, avec 300 ms de tolérance au plus. */
  private versJeu(t: any) { const g = this.jeu!.gt; if (typeof t !== 'number' || !isFinite(t)) return g; const ret = Math.max(0, Math.min(300, this.temps - t)); return g - ret * this.vitesse; }
  private touche(s: number, e: any) {
    if (!e || (e.e !== 'd' && e.e !== 'u') || typeof e.id !== 'string') return; const N = (v: any, d = 0) => (typeof v === 'number' && isFinite(v) ? v : d);
    const ev: Evt = { e: e.e, id: e.id.slice(0, 24), p: N(e.p) | 0, x: Math.max(0, Math.min(360, N(e.x))), y: Math.max(0, Math.min(640, N(e.y))), vx: N(e.vx), vy: N(e.vy), t: this.versJeu(e.t) };
    this.jeu!.touche(s, ev);
  }
  /** Deux doigts, deux téléphones, en même temps : ils sont voisins. On échange les places du plan. */
  pont(i: number, bord: Dir) {
    if (i < 0 || !this.plan) return; this.ponts = this.ponts.filter(x => this.temps - x.t < 900 && x.i !== i); const a = this.ponts[0];
    if (!a) { this.ponts.push({ i, bord, t: this.temps }); return; }
    this.ponts = []; const pl = this.plan, dir = local(pl.places[a.i], a.bord); // côté de la table
    const v = pl.voisins[a.i].find(x => x.dir === dir); if (!v || v.d === i) { this.tous({ s: 'domino' }); return; }
    const o = pl.order.slice(), x = o.indexOf(i), y = o.indexOf(v.d); [o[x], o[y]] = [o[y], o[x]]; this.plan = faitPlan(pl.n, pl.ecart, o); this.tous({ s: 'domino' }); void OPP;
  }
  private joker(p: P, sur: string) {
    const q = this.joueurs.find(x => x.id === sur), ok = ['vote', 'podium', 'entracte', 'regle', 'pose'].includes(this.phase) && this.manche >= 2 && !(this.manche >= this.opts.manches - 1 && this.phase !== 'vote' && this.phase !== 'podium') && this.manche < this.opts.manches;
    if (!ok || !q || q === p || !p.joker || q.vole >= 2) return;
    const v = Math.min(2, q.pts); p.joker = false; q.vole++; q.pts -= v; p.pts += v; this.memo.push({ k: 'joker', a: p.nom, b: q.nom });
    if (p !== this.traitre) this.suivi.jokerAutre = true; this.dit('joker', { a: p.nom, b: q.nom }); this.tous({ s: 'joker' }); this.vers(q, { flash: '#e5484d', vib: 200 });
  }

  // ───────────── horloge ─────────────
  /** Les dessins et la moustache s'écrivent au plus une fois par seconde et demie, quoi que fassent les doigts. */
  private aGarder = 0;
  sauve() { if (this.aGarder) { this.aGarder = 0; this.store?.garde(this.groupe).catch(() => {}); } }
  tick(dt: number) {
    this.temps += dt; if (this.aGarder && this.temps > this.aGarder) this.sauve();
    if (this.pause) {
      this.pe += this.pe ? dt : 0;
      if (this.pause.raison === 'deco' && this.temps - this.pause.t > 20000 && this.humains.length) { const p = this.joueurs.find(x => x.id === this.pause!.par); this.pause = null; if (p && this.jeu) { const s = this.sieges.indexOf(p); if (s >= 0) this.jeu.parti(s); } }
      else if (this.pause.raison === 'cache' && this.temps - this.pause.t > 25000 && this.humains.length) this.pause = null;
      return;
    }
    this.robots(dt);
    const hum = this.humains, tousPrets = hum.length > 0 && hum.every(p => this.prets.has(p.id)), fini = this.pe > 0 && this.temps >= this.pe;
    switch (this.phase) {
      case 'vote': { const v = this.presents.filter(p => !p.passe); if (fini || (v.length && v.every(p => this.votes[p.id]) && this.temps - this.pt > 2500)) this.depouille(); break; }
      case 'pose': if (this.sieges.every(p => this.poses.has(p.id) || !p.co) || this.temps - this.pt > 60000) { this.sieges = this.sieges.filter(p => p.co || this.poses.has(p.id)); if (this.sieges.length < META[this.jeuId].min) { this.annule(); break; } this.dit('posee'); this.apresPose(); } break;
      case 'mission': if (fini || (tousPrets && this.temps - this.pt > 3000)) this.vaRegle(); break;
      case 'regle': if (fini || (tousPrets && this.temps - this.pt > 1500)) this.vaJeu(); break;
      case 'jeu': if (this.jeu && this.chute) { if (this.temps - this.chute > 1700) this.finJeu(); } else if (this.jeu) {
        const g = dt * this.vitesse, avant = this.jeu.gt; this.jeu.avance(g);
        for (const e of this.jeu.envois) { if (e.to === 'tous') this.tous(e.fx); else if (e.to === 'ecran') { this.ecrans(e.fx); if (this.mini) for (const c of this.clients.values()) if (c.p) c.fx.push(e.fx); } else this.vers(this.jeu.meta.mode === 'ecran' ? this.occ[e.to] : this.sieges[e.to], e.fx); }
        this.jeu.envois = [];
        if (this.jeu.dire) { this.dit(this.jeu.dire); this.jeu.dire = null; }
        const r = this.jeu.reste, ra = this.jeu.secs * 1000 - avant; if (r < 10000 && ra >= 10000 && this.jeu.secs > 20) this.dit('bip10');
        for (const p of this.sieges) if (!p.robot && this.temps - p.dernierGeste > 10000 && this.jeu.meta.mode === 'ecran' && this.jeu.meta.genre === 'rapidite') { this.compte(p, 'sieste'); p.dernierGeste = this.temps; }
        if (this.jeu.fini || this.jeu.gt > this.jeu.secs * 1000 + 90000 || this.sieges.filter((p, i) => !this.jeu!.hors[i]).length === 0) { this.chute = this.temps; this.tous({ s: 'fin_' + this.jeuId }); }
      } break;
      case 'podium': if (fini || (tousPrets && this.temps - this.pt > 2500)) this.apresPodium(); break;
      case 'entracte': if (fini || (tousPrets && this.temps - this.pt > 4000 && this.piment?.id !== 'blanche')) { if (this.piment?.id === 'blanche') { const non = Object.values(this.valid).filter(v => !v).length; if (!this.piment.txt || non > this.humains.length / 2) this.piment = null; } this.vaVote(); } break;
      case 'attente': if (this.temps - this.pt > 1000 && this.eligibles().length) this.vaVote(); else if (this.humains.length && this.temps - this.pt > 180000) { if (this.manche) this.vaFin(); else this.secours(); } break;
      case 'repos': if (fini) { this.vaVote(); } break;
      case 'proces': { const v = this.joueurs.filter(p => p.co); if (fini || (v.every(p => this.soupcons[p.id]) && this.temps - this.pt > 4000)) this.finProces(); break; }
      case 'declaration': if (fini || (this.declare !== null && hum.filter(p => p !== this.traitre).every(p => p.id in this.objections))) this.vaRevelation(); break;
      case 'revelation': if (this.annonce && this.temps - this.pt > 5200 * this.f) { this.annonce = false; const t = this.traitre, d = this.verdict?.demasque; this.dit(t ? (d ? 'demasque' : 'impuni') : 'aucun', { a: t?.nom ?? '' }); this.tous({ s: !t ? 'bravo' : d ? 'marteau' : 'huees' }); } if (fini) this.vaFin(); break;
    }
  }
  /** Les robots votent, posent, parient et jouent comme tout le monde. */
  private robots(dt: number) {
    this.robotT += dt; if (this.robotT < 220) return; this.robotT = 0; const rob = this.joueurs.filter(p => p.robot); if (!rob.length) return; const r = this.rng;
    for (const p of r.shuffle(rob)) switch (this.phase) {
      case 'vote': if (!this.votes[p.id] && r.b(0.15)) { this.votes[p.id] = r.pick(this.props); if (p === this.traitre && this.mission === 6) this.etoile = this.votes[p.id]; } break;
      case 'pose': this.poses.add(p.id); break;
      case 'podium': if (p.joker && this.manche >= 2 && this.manche < this.opts.manches && r.b(0.006)) { const c = this.joueurs.filter(q => q !== p && q.vole < 2).sort((a, b) => b.pts - a.pts)[0]; if (c) this.joker(p, c.id); } break;
      case 'proces': if (!this.soupcons[p.id] && r.b(0.05)) this.soupcons[p.id] = r.b(0.2) ? 'personne' : r.pick(this.joueurs.filter(q => q !== p)).id; break;
      case 'declaration': if (p === this.traitre && this.declare === null) { this.declare = r.b(0.6); this.pe = this.temps + 3000; } else if (p !== this.traitre && !(p.id in this.objections)) this.objections[p.id] = r.b(0.4); break;
      case 'jeu': { const s = this.occ.indexOf(p); if (this.jeu && !this.chute && s >= 0 && !this.jeu.fini && !this.jeu.hors[s]) this.jeu.robot(s); break; }
    }
  }
  /** Sans grand écran, chaque téléphone affiche l'écran en petit au-dessus de sa manette. */
  get mini() { return this.nEcrans === 0; }

  // ───────────── ce que chacun voit ─────────────
  /** Rien de secret ne part d'ici vers quelqu'un d'autre que son propriétaire. */
  vuePour(cid: string): any {
    const c = this.clients.get(cid); if (!c) return null; const p = c.p, ph = this.phase, j = this.jeu;
    const o: any = {
      code: this.code, ph, pt: this.pt, pe: this.pe, hote: this.hote, opts: this.opts, ecr: this.nEcrans, tonton: this.tonton, antenne: this.groupe.tonton,
      manche: this.manche, pause: this.pause && { par: this.pause.par, raison: this.pause.raison }, moi: p?.id ?? '', solo: this.solo && { type: this.solo.type, etape: this.solo.etape }, chauffe: this.echauffement,
      js: this.joueurs.map(x => ({ id: x.id, nom: x.nom, c: x.c, co: x.co, r: x.robot ? 1 : 0, v: x.virt ? 1 : 0, pts: x.pts, jk: x.joker ? 1 : 0, vole: x.vole, passe: x.passe, ch: x.chapeau, cq: x.coque, da: x.danse, pe: x.petit && this.opts.famille ? 1 : 0, bat: x.batterie !== undefined && x.batterie < 0.15 ? 1 : 0, saute: (x as any).saute ?? 0 })),
      ver: VERSION.v, role: c.kind, choix: ph === 'salon' && this.choisitEcran(c) ? 1 : 0, ecs: [...this.clients.values()].filter(x => x.kind === 'ecran').map(x => this.coulisses.get(x.jeton)?.p.nom ?? ''), rejoue: ph === 'salon' && c.kind === 'ecran' && this.coulisses.has(c.jeton) ? 1 : 0,
      cible: this.manche >= 2 && ph !== 'fin' ? this.meneur()?.id ?? '' : '', piment: this.piment && { id: this.piment.id, txt: this.piment.txt, par: this.piment.par },
    };
    if (ph === 'salon' || ph === 'fin') { o.niv = p ? this.groupe.stats[p.nom]?.soirees ?? 0 : 0; o.nsoir = this.groupe.soirees.length; o.titres = this.groupe.titres; }
    if (p) o.maph = [...this.photos.values()].some(x => x.de === p.id) ? 1 : 0;
    if (this.jeuId === 'puzzle' && (ph === 'regle' || ph === 'pose')) o.phs = [...this.photos.keys()];
    if (ph === 'salon' || j) o.dess = this.groupe.dessins;
    if (ph === 'vote') { o.props = this.props; o.nv = Object.keys(this.votes).length; o.qv = Object.keys(this.votes); o.vote = p ? this.votes[p.id] ?? '' : ''; }
    if (['pose', 'regle', 'mission', 'jeu'].includes(ph)) { o.jid = this.jeuId; o.sg = this.sieges.map(x => x.id); if (META[this.jeuId]?.mode === 'table') { o.plan = this.plan; } }
    if (ph === 'pose') o.poses = [...this.poses];
    if (['regle', 'mission', 'podium', 'entracte', 'fin'].includes(ph)) o.prets = [...this.prets];
    if (p && !this.solo && !this.echauffement && this.traitre !== undefined && !['salon', 'fin', 'revelation'].includes(ph) && this.opts.traitre && this.joueurs.length >= 3) {
      o.sec = p === this.traitre ? { tr: 1, t: MISSIONS[this.mission].t, et: this.mission === 6 ? this.etoile || '?' : '' } : { tr: 0 };
    }
    if (ph === 'podium' || ph === 'solofin') { o.res = this.res; if (p) o.denonce = this.denonce[p.id] ?? ''; }
    if (ph === 'solofin') o.defis = this.defis;
    if (ph === 'entracte') { o.refuse = this.pimentRefuse; o.valid = p ? this.valid[p.id] ?? null : null; }
    if (ph === 'proces') { o.nv = Object.keys(this.soupcons).length; o.qv = Object.keys(this.soupcons); o.vote = p ? this.soupcons[p.id] ?? '' : ''; }
    if (ph === 'declaration') { o.dec = this.declare; o.traitre = this.traitre?.id; o.mis = MISSIONS[this.mission].t; o.obj = p ? this.objections[p.id] ?? null : null; }
    if (ph === 'revelation' || ph === 'fin') o.verdict = this.verdict;
    if (ph === 'fin') { o.res = this.res; o.jeux = this.joues; }
    if (ph === 'jeu' && j) {
      o.g = { gt: Math.round(j.gt), rate: this.pause || this.chute ? 0 : this.vitesse, secs: j.secs, mus: j.mus }; if (this.chute) o.chute = this.chute; const mode = j.meta.mode;
      // Un jeu fini garde sa dernière image : son état peut déjà pointer après la dernière manche.
      if (this.chute) { const x = (c as any).img ?? {}; for (const k of Object.keys(x)) o[k] = x[k]; }
      else { if (c.kind === 'ecran') { if (mode === 'ecran') o.v = j.ecran(); else o.v = {}; }
      else if (mode === 'ecran') { const s = this.occ.indexOf(p!); o.pad = s >= 0 ? j.pad(s) : null; o.sgc = s >= 0 ? this.sieges[s].id : ''; if (this.mini) o.v = j.ecran(); }
      else { const s = this.sieges.indexOf(p!); if (s >= 0) { o.d = s; o.v = j.vue(s); } }
        (c as any).img = { v: o.v, pad: o.pad, sgc: o.sgc, d: o.d }; for (const k of ['v', 'pad', 'sgc', 'd']) if (o[k] === undefined) delete (c as any).img[k]; }
    }
    return o;
  }
  /** Seulement ce qui a changé depuis le dernier envoi. */
  paquet(cid: string): any | null {
    const c = this.clients.get(cid); if (!c) return null; const o = this.vuePour(cid); const out: any = {}; let n = 0;
    const gt = o.g; if (gt) { const s = JSON.stringify([gt.rate, gt.secs, gt.mus]); if (c.der.g !== s || Math.abs((c as any).gref - (gt.gt - this.temps * gt.rate)) > 30) { out.g = { ...gt, at: this.temps }; c.der.g = s; (c as any).gref = gt.gt - this.temps * gt.rate; n++; } } else if (c.der.g) { out.g = null; delete c.der.g; n++; }
    delete o.g; const v = o.v; delete o.v;
    for (const k of Object.keys(o)) { const s = JSON.stringify(o[k] ?? null); if (c.der[k] !== s) { c.der[k] = s; out[k] = o[k] ?? null; n++; } }
    for (const k of Object.keys(c.der)) if (k !== 'g' && !(k in o)) { delete c.der[k]; out[k] = null; n++; }
    if (v) { const dv: any = {}; let m = 0; const neuf = !c.aV; c.aV = true; for (const k of Object.keys(v)) { const s = JSON.stringify(v[k] ?? null); if (c.derV[k] !== s) { c.derV[k] = s; dv[k] = v[k] ?? null; m++; } } for (const k of Object.keys(c.derV)) if (!(k in v)) { delete c.derV[k]; dv[k] = null; m++; } if (m || neuf) { out.v = dv; n++; } }
    else if (c.aV) { c.aV = false; c.derV = {}; out.v = null; n++; }
    if (c.fx.length) { out.fx = c.fx; c.fx = []; n++; }
    return n ? out : null;
  }
  /** Renvoie tout au prochain paquet (après une reconnexion). */
  oublie(cid: string) { const c = this.clients.get(cid); if (c) { c.der = {}; c.derV = {}; c.aV = false; } }
}
/** Une vraie photo JPEG, petite en octets et en pixels : une image de 65 000 points de côté figerait les téléphones. */
export function photoSure(d: Uint8Array) {
  if (d.length > 200_000 || d.length < 100 || d[0] !== 0xff || d[1] !== 0xd8) return false;
  for (let i = 2; i + 9 < d.length;) {
    if (d[i] !== 0xff) return false; const m = d[i + 1]; if (m === 0xff) { i++; continue; }
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) { const h = d[i + 5] << 8 | d[i + 6], w = d[i + 7] << 8 | d[i + 8]; return w > 0 && h > 0 && w <= 1024 && h <= 1024; }
    if (m === 0xda || m === 0xd9) return false; i += 2 + (d[i + 2] << 8 | d[i + 3]);
  }
  return false;
}

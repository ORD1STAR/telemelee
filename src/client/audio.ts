// Tout le son est fabriqué ici : pas de fichier à charger. En mode Table, chaque téléphone joue une partie.
import { Rng } from '../shared/rng.ts';
type Partie = 'batterie' | 'basse' | 'guitare' | 'cuivres' | 'melodie' | 'mains' | 'cloche' | 'choeur';
interface Style { bpm: number; gamme: number[]; suite: number[]; swing?: number; temps?: number; bat: [string, string, string]; basse: string; accords: string; lead: 'pulse' | 'corde' | 'celesta' | 'cuivre' | 'sifflet'; grave?: number }
const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], DOR = [0, 2, 3, 5, 7, 9, 10], MIX = [0, 2, 4, 5, 7, 9, 10], HIJ = [0, 1, 4, 5, 7, 8, 10], BLU = [0, 3, 5, 6, 7, 10, 12];
// Motifs de 16 doubles croches : grosse caisse, caisse claire, charleston. Basse et accords en degrés.
const S: Record<string, Style> = {
  funk: { bpm: 112, gamme: MIX, suite: [0, 0, 3, 0, 4, 3, 0, 4], bat: ['x..x..x...x..x..', '....x..o....x..o', 'x.xxx.xxx.xxx.xo'], basse: '0..0..7.0.6.5.4.', accords: '..x..x....x.x...', lead: 'cuivre' },
  disco: { bpm: 118, gamme: MIN, suite: [0, 0, 5, 5, 3, 3, 4, 4], bat: ['x...x...x...x...', '....x.......x...', '..x...x...x...x.'], basse: '0.7.0.7.0.7.0.7.', accords: 'x...x.x...x.x...', lead: 'pulse' },
  chaabi: { bpm: 126, gamme: HIJ, suite: [0, 0, 3, 0, 6, 0, 1, 0], bat: ['x.....x.x.......', '...x..x.....x.x.', 'x.x.x.x.x.x.x.x.'], basse: '0...0.4.0...4...', accords: 'x..x..x.x..x..x.', lead: 'corde' },
  valse: { bpm: 104, gamme: MIN, suite: [0, 0, 3, 3, 4, 4, 0, 0], temps: 12, bat: ['x...........', '....o...o...', '....x...x...'], basse: '0...........', accords: '....x...x...', lead: 'celesta' },
  tension: { bpm: 132, gamme: MIN, suite: [0, 0, 0, 1, 0, 0, 5, 4], bat: ['x.......x.......', '............x...', 'x.x.x.x.x.x.x.x.'], basse: '0.0.0.0.0.0.0.0.', accords: 'x.......x.......', lead: 'sifflet', grave: -12 },
  ska: { bpm: 138, gamme: MAJ, suite: [0, 3, 4, 3, 0, 5, 3, 4], bat: ['x.......x.......', '....x.......x...', 'x.x.x.x.x.x.x.x.'], basse: '0...2...4...2...', accords: '..x...x...x...x.', lead: 'cuivre' },
  marche: { bpm: 108, gamme: MIN, suite: [0, 4, 0, 4, 3, 0, 4, 0], bat: ['x.......x.......', 'x.xxx.x.x.xxx.xx', '................'], basse: '0.......4.......', accords: '....x.......x...', lead: 'cuivre' },
  reve: { bpm: 84, gamme: MAJ, suite: [0, 5, 3, 4, 0, 2, 3, 4], bat: ['x...............', '................', '....o.......o...'], basse: '0.......4.......', accords: 'x...............', lead: 'celesta' },
  ferme: { bpm: 126, gamme: MAJ, suite: [0, 0, 4, 4, 0, 0, 4, 0], bat: ['x...x...x...x...', '..x...x...x...x.', 'x.x.x.x.x.x.x.x.'], basse: '0...4...0...4...', accords: '..x...x...x...x.', lead: 'corde' },
  rock: { bpm: 134, gamme: BLU, suite: [0, 0, 2, 2, 0, 0, 4, 2], bat: ['x..x..x.x.x.....', '....x.......x...', 'x.x.x.x.x.x.x.x.'], basse: '0.0.0.0.0.0.2.3.', accords: 'x..x..x.........', lead: 'pulse' },
  bossa: { bpm: 120, gamme: DOR, suite: [0, 0, 3, 3, 1, 4, 0, 0], bat: ['x..x....x..x....', '..x..x....x..x..', 'x.x.x.x.x.x.x.x.'], basse: '0.....4.0.....4.', accords: 'x..x..x...x..x..', lead: 'sifflet' },
  train: { bpm: 144, gamme: MIX, suite: [0, 0, 0, 0, 3, 3, 0, 4], bat: ['x...x...x...x...', 'o.xxo.xxo.xxo.xx', '................'], basse: '0...4...0...4...', accords: '..x...x...x...x.', lead: 'corde' },
};
// Une boucle propre à chaque jeu : style, tonique, tempo. La mélodie vient du nom du jeu.
const JEUX: Record<string, [string, number, number?]> = {
  taupe: ['ska', 48], patate: ['tension', 45, 128], serpent: ['chaabi', 50, 112], doigts: ['bossa', 46], fil: ['tension', 43, 104], coffre: ['disco', 45, 96], mur: ['rock', 43], palet: ['disco', 48, 130], puzzle: ['bossa', 50, 100], echo: ['reve', 48, 96], fuite: ['tension', 47, 116], pickpocket: ['funk', 43, 104], pacte: ['bossa', 45, 92], bonneteau: ['ska', 46, 152], orchestre: ['funk', 48, 110],
  chariots: ['chaabi', 45, 140], carambole: ['disco', 45, 118], chat: ['chaabi', 50, 132], the: ['valse', 50, 104], dessin: ['bossa', 48, 112], quiz: ['funk', 45, 120], combien: ['ska', 43, 124], court: ['rock', 45, 150], corde: ['marche', 48, 120], balltrap: ['ferme', 46, 136], laby: ['reve', 45, 90], sumo: ['marche', 43, 132], quiadit: ['funk', 50, 98], photo: ['disco', 43, 122], encheres: ['valse', 45, 132],
  crepes: ['ferme', 48, 116], chaises: ['ska', 48, 144], reveil: ['reve', 43, 72], memory: ['reve', 50, 104], tunnel: ['train', 48], moutons: ['ferme', 43, 140], peinture: ['disco', 50, 138], portrait: ['bossa', 43, 88], oeil: ['tension', 50, 92], tribunal: ['marche', 45, 92], bombe: ['rock', 48, 140], front: ['funk', 46, 128], serveur: ['valse', 48, 120], cache: ['bossa', 47, 84], statues: ['funk', 45, 122],
};
const PARTIES: Record<number, Partie[][]> = {
  1: [['batterie', 'basse', 'guitare', 'cuivres', 'melodie']], 2: [['batterie', 'basse'], ['melodie', 'guitare', 'cuivres']], 3: [['batterie'], ['basse'], ['melodie', 'cuivres']], 4: [['batterie'], ['basse'], ['guitare'], ['cuivres', 'melodie']],
};
const SUP: Partie[][] = [['mains'], ['cloche'], ['choeur'], ['melodie']];
export const partiesDe = (i: number, n: number): Partie[] => (n <= 4 ? PARTIES[Math.max(1, n)][i] : i < 4 ? [PARTIES[4][i][0]] : SUP[i - 4]) ?? ['batterie'];

/** Volume de chaque bruit, réglé à la mesure pour un haut-parleur de téléphone (voir tests/son.ts petit). */
const NIVEAUX: Record<string, number> = { boum: 0.66, meche: 2.26, fax: 4.27, rideau: 3.05, pouf: 3.13, reveil: 2.19, carte: 2.24, train: 2.40, tic: 1.53, the: 1.66, eau: 1.82, fanfare: 2.66, clic: 1.17, huees: 2.09, rate: 1.64, gorgee: 1.64, pose: 1.50, crepe: 1.46, faux: 1.68, bip: 1.50, renverse: 1.45, mouton: 1.45, generique: 1.70, bravo: 1.68, coupe: 1.26, choc: 1.32, juste: 1.26, victoire: 1.41, alarme: 1.23, gong: 1.24, avale: 0.64, arrivee7: 0.65 };
/** Seule sur un téléphone, une partie discrète doit quand même s'entendre. */
const SEULE: Partial<Record<Partie, number>> = { batterie: 1.25, guitare: 2, cuivres: 1.9, mains: 2, melodie: 1.15 };

export class Son {
  c: AudioContext | null = null; sortie!: GainNode; mus!: GainNode; bruits!: GainNode; muet = false; volM = 0.43; volS = 0.9; private bruit!: AudioBuffer; private boucle: any = null;
  morceau = ''; private pas = 0; private prochain = 0; private parties: Partie[] | null = null; private tempo = 1; private arret = false; private motif: number[] = []; private double = false; horloge: () => number = () => performance.now(); private debut = 0; private lancers = 0;
  constructor() { try { this.muet = localStorage.getItem('tm-muet') === '1'; } catch { /* privé */ } }
  /** Doit être appelé dans un geste : les navigateurs l'exigent. */
  reveille() {
    if (!this.c) { const A = (globalThis as any).AudioContext ?? (globalThis as any).webkitAudioContext; if (!A) return; try { const c: AudioContext = new A({ latencyHint: 'interactive' }); this.c = c; const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; this.sortie = c.createGain(); this.sortie.gain.value = this.muet ? 0 : 1; this.sortie.connect(comp); comp.connect(c.destination); this.mus = c.createGain(); this.mus.gain.value = this.volM; this.mus.connect(this.sortie); this.bruits = c.createGain(); this.bruits.gain.value = this.volS; this.bruits.connect(this.sortie); const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.bruit = b; this.boucle = setInterval(() => this.planifie(), 40); } catch { this.c = null; } }
    try { const s = (navigator as any).audioSession; if (s && s.type !== 'playback') s.type = 'playback'; } catch { /* iPhone récent : le son passe même en silencieux */ }
    if (this.c && this.c.state !== 'running') this.c.resume().catch(() => {});
  }
  get pret() { return !!this.c && this.c.state === 'running'; }
  coupe(m: boolean) { this.muet = m; try { localStorage.setItem('tm-muet', m ? '1' : '0'); } catch { /* privé */ } if (this.c) this.sortie.gain.setTargetAtTime(m ? 0 : 1, this.c.currentTime, 0.02); }

  // ───────── petits instruments ─────────
  private osc(type: OscillatorType, f: number, t: number, d: number, v: number, o: { f1?: number; a?: number; lp?: number; lp1?: number; q?: number; det?: number; vib?: number; dest?: AudioNode; hp?: number } = {}) {
    const c = this.c!, s = c.createOscillator(), g = c.createGain(); s.type = type; s.frequency.setValueAtTime(f, t); if (o.f1) s.frequency.exponentialRampToValueAtTime(Math.max(10, o.f1), t + d); if (o.det) s.detune.value = o.det; const a = o.a ?? 0.004; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    let n: AudioNode = s; if (o.lp) { const l = c.createBiquadFilter(); l.type = 'lowpass'; l.Q.value = o.q ?? 1; l.frequency.setValueAtTime(o.lp, t); if (o.lp1) l.frequency.exponentialRampToValueAtTime(o.lp1, t + d * 0.7); n.connect(l); n = l; } if (o.hp) { const l = c.createBiquadFilter(); l.type = 'highpass'; l.frequency.value = o.hp; n.connect(l); n = l; }
    if (o.vib) { const l = c.createOscillator(), h = c.createGain(); l.frequency.value = 5.5; h.gain.value = o.vib; l.connect(h); h.connect(s.detune); l.start(t); l.stop(t + d + 0.05); } n.connect(g); g.connect(o.dest ?? this.bruits); s.start(t); s.stop(t + d + 0.05);
  }
  private souffle(t: number, d: number, v: number, o: { type?: BiquadFilterType; f?: number; f1?: number; q?: number; dest?: AudioNode; a?: number } = {}) { const c = this.c!, s = c.createBufferSource(), g = c.createGain(), l = c.createBiquadFilter(); s.buffer = this.bruit; s.loop = true; l.type = o.type ?? 'highpass'; l.frequency.setValueAtTime(o.f ?? 6000, t); if (o.f1) l.frequency.exponentialRampToValueAtTime(o.f1, t + d); l.Q.value = o.q ?? 0.8; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.a ?? 0.002)); g.gain.exponentialRampToValueAtTime(0.0008, t + d); s.connect(l); l.connect(g); g.connect(o.dest ?? this.bruits); s.start(t, Math.random()); s.stop(t + d + 0.03); }
  private hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
  private joue(p: Partie, quoi: string, t: number, m = 60, v = 1, lead: Style['lead'] = 'pulse', d = 0.2) {
    const D = this.mus; if (this.parties && this.parties.length === 1) v *= SEULE[p] ?? 1; switch (p) {
      case 'batterie': if (quoi === 'k') { this.osc('sine', 150, t, 0.16, 0.9 * v, { f1: 42, dest: D }); this.osc('triangle', 900, t, 0.035, 0.3 * v, { f1: 260, dest: D }); } else if (quoi === 's') { this.souffle(t, 0.13, 0.35 * v, { type: 'bandpass', f: 1900, q: 0.6, dest: D }); this.osc('triangle', 210, t, 0.08, 0.3 * v, { f1: 130, dest: D }); } else this.souffle(t, quoi === 'o' ? 0.12 : 0.035, 0.13 * v, { f: 8500, dest: D }); break;
      case 'basse': this.osc('sawtooth', this.hz(m), t, d, 0.36 * v, { lp: 1500, lp1: 220, q: 6, dest: D }); this.osc('square', this.hz(m), t, d * 0.9, 0.12 * v, { lp: 500, dest: D }); break;
      case 'guitare': for (const x of [0, 4, 7]) this.osc('square', this.hz(m + x), t, 0.07, 0.055 * v, { hp: 700, lp: 3500, dest: D }); break;
      case 'cuivres': for (const x of [0, 4, 7]) for (const e of [-7, 7]) this.osc('sawtooth', this.hz(m + x), t, d, 0.045 * v, { a: 0.02, lp: 700, lp1: 2600, det: e, dest: D }); break;
      case 'mains': for (const e of [0, 0.011, 0.023]) this.souffle(t + e, 0.07, 0.3 * v, { type: 'bandpass', f: 1400, q: 1.4, dest: D }); break;
      case 'cloche': this.osc('square', 587, t, 0.1, 0.11 * v, { dest: D, hp: 400 }); this.osc('square', 845, t, 0.12, 0.1 * v, { dest: D, hp: 400 }); break;
      case 'choeur': for (const x of [0, 4, 7]) this.osc('triangle', this.hz(m + x), t, d, 0.09 * v, { a: 0.12, vib: 12, dest: D }); break;
      case 'melodie': if (lead === 'corde') { this.osc('triangle', this.hz(m), t, d * 1.4, 0.26 * v, { dest: D }); this.osc('sawtooth', this.hz(m), t, d * 0.6, 0.1 * v, { lp: 4200, lp1: 700, dest: D }); } else if (lead === 'celesta') { this.osc('sine', this.hz(m + 12), t, d * 2, 0.17 * v, { dest: D }); this.osc('sine', this.hz(m + 24), t, d, 0.06 * v, { dest: D }); } else if (lead === 'sifflet') this.osc('sine', this.hz(m + 12), t, d, 0.15 * v, { a: 0.02, vib: 25, dest: D }); else if (lead === 'cuivre') for (const e of [-6, 6]) this.osc('sawtooth', this.hz(m), t, d, 0.09 * v, { a: 0.015, lp: 900, lp1: 3000, det: e, dest: D }); else this.osc('square', this.hz(m), t, d, 0.1 * v, { lp: 3200, vib: 10, dest: D }); break;
    }
  }

  // ───────── séquenceur ─────────
  /** Lance un morceau : « theme », ou le nom d'un jeu. Sans effet s'il joue déjà. */
  musique(nom: string, o: { parties?: Partie[] | null; tempo?: number; arret?: boolean; fin?: boolean } = {}) {
    this.parties = o.parties ?? null; this.tempo = o.tempo ?? 1; this.double = !!o.fin; const ar = !!o.arret; if (this.arret && !ar) this.prochain = 0; this.arret = ar; if (nom === this.morceau) return; this.morceau = nom; this.pas = 0; this.prochain = 0; this.debut = this.horloge(); this.lancers++;
    const r = new Rng('tm' + nom), st = this.style(nom).s, n = st.temps ?? 16; this.motif = [];
    // une phrase de deux mesures, répétée, puis variée : A A B A
    const ph = (s: number) => { const q = new Rng(nom + s), o: number[] = []; let d = q.pick([0, 2, 4, 7]); for (let i = 0; i < n * 2; i++) { const fort = i % 4 === 0, p = fort ? 0.72 : i % 2 === 0 ? 0.42 : 0.12; if (q.b(p)) { d = Math.max(-2, Math.min(9, d + q.pick([-2, -1, -1, 0, 1, 1, 2, 3]))); o.push(d); } else o.push(99); } o[0] = q.pick([0, 2, 4]); return o; }; const A = ph(1), B = ph(2); this.motif = [...A, ...A, ...B, ...A]; void r;
  }
  private style(nom: string): { s: Style; root: number } { if (nom === 'theme' || nom === 'salon' || nom === 'podium') return { s: { ...S.funk, bpm: 124, suite: [0, 0, 3, 3, 0, 0, 4, 3] }, root: 43 }; if (nom === 'proces') return { s: { ...S.marche, bpm: 76 }, root: 43 }; if (nom === 'vote') return { s: { ...S.funk, bpm: 124, accords: '..x...x...x...x.' }, root: 45 }; const j = JEUX[nom] ?? ['funk', 45]; const s = S[j[0]]; return { s: { ...s, bpm: j[2] ?? s.bpm }, root: j[1] }; }
  private planifie() {
    const c = this.c; if (!c || c.state !== 'running' || !this.morceau || this.arret) return; const { s, root } = this.style(this.morceau), n = s.temps ?? 16, dur = 60 / (s.bpm * this.tempo) / 4;
    if (!this.prochain) {       // calé sur l'horloge du salon pour que les téléphones jouent ensemble
      const t = this.horloge() / 1000, reste = dur - (t % dur); this.pas = Math.floor(t / dur) + 1; if (this.tempo !== 1) this.pas = this.pas % (n * 8); this.prochain = c.currentTime + reste; if (this.prochain < c.currentTime + 0.03) { this.prochain += dur; this.pas++; } }
    if (this.prochain < c.currentTime - 0.3) { this.prochain = 0; return; }
    while (this.prochain < c.currentTime + 0.16) { this.unPas(s, root, n, this.pas, this.prochain, dur); this.pas++; this.prochain += dur; }
  }
  private unPas(s: Style, root: number, n: number, p: number, t: number, dur: number) {
    const i = p % n, mes = Math.floor(p / n) % 8, deg = s.suite[mes], on = (q: Partie) => !this.parties || this.parties.includes(q), N = (d: number, o = 0) => { const g = s.gamme, k = g.length; return root + g[((d % k) + k) % k] + 12 * (Math.floor(d / k) + o); }; const break_ = mes === 7 && i >= n - 4;
    if (on('batterie')) { if (s.bat[0][i] === 'x' && !break_) this.joue('batterie', 'k', t); const e = s.bat[1][i]; if (e === 'x' || break_) this.joue('batterie', 's', t, 0, break_ ? 0.6 + (i - n + 4) * 0.12 : 1); else if (e === 'o') this.joue('batterie', 's', t, 0, 0.35); const h = s.bat[2][i]; if (h !== '.' || this.double) this.joue('batterie', h === 'o' ? 'o' : 'h', t, 0, i % 4 === 0 ? 1 : 0.7); if (this.double && i % 4 === 2) this.joue('batterie', 'k', t, 0, 0.6); }
    const b = s.basse[i]; if (on('basse') && b && b !== '.') this.joue('basse', '', t, N(deg + +b, 0) + (+b === 7 && s.gamme.length === 7 ? 0 : 0) + (s.grave ? 0 : 0), 1, 'pulse', dur * 1.7);
    if (s.accords[i] === 'x') { if (on('guitare')) this.joue('guitare', '', t, N(deg, 2)); if (on('cuivres') && (mes % 2 === 1 || n === 12)) this.joue('cuivres', '', t, N(deg, 1), 0.9, 'pulse', dur * 1.8); }
    if (on('choeur') && i === 0) this.joue('choeur', '', t, N(deg, 2), 1, 'pulse', dur * n * 0.95); if (on('mains') && (i === 4 || i === 12)) this.joue('mains', '', t); if (on('cloche') && ('x.x.xx.x.x.xx.x.'[i] === 'x')) this.joue('cloche', '', t, 0, i % 4 ? 0.6 : 1);
    if (on('melodie')) { const m = this.motif[p % this.motif.length]; if (m !== 99 && m !== undefined) { let l = 1; while (l < 4 && this.motif[(p + l) % this.motif.length] === 99) l++; this.joue('melodie', '', t, N(m + (i % 8 === 0 ? 0 : 0), 2), 1, s.lead, dur * l * 0.92); } }
  }
  /** Note d'instrument pour L'orchestre : 0 à 7. */
  instrument(i: number, n: number, faux = false) { if (!this.c) return; const t = this.c.currentTime, P: [Partie, string, Style['lead']][] = [['batterie', 'k', 'pulse'], ['basse', '', 'pulse'], ['melodie', '', 'corde'], ['cuivres', '', 'cuivre'], ['mains', '', 'pulse'], ['cloche', '', 'pulse'], ['choeur', '', 'pulse'], ['melodie', '', 'celesta']]; const [p, q, l] = P[i % 8], deg = [0, 2, 4, 5, 7, 9, 12][n % 7] + (faux ? 1 : 0), D = this.mus; this.mus = this.bruits; this.joue(p, i === 0 ? (n % 2 ? 's' : 'k') : q, t, (i === 1 ? 36 : 60) + deg, i === 0 ? 0.72 : 1.2, l, i === 6 ? 0.6 : 0.3); if (faux) this.osc('sawtooth', 90, t, 0.18, 0.2, { f1: 60, lp: 600 }); this.mus = D; }

  // ───────── bruitages ─────────
  bruitage(n: string, v = 1) {
    const k = NIVEAUX[n]; if (!k || !this.c || this.c.state !== 'running') return this.fait(n, v);
    const B = this.bruits, G = this.c.createGain(); G.gain.value = k; G.connect(B); this.bruits = G; try { this.fait(n, v); } finally { this.bruits = B; }
  }
  private fait(n: string, v: number) {
    if (!this.c || this.c.state !== 'running') return; const t = this.c.currentTime + 0.001, o = this.osc.bind(this), b = this.souffle.bind(this), h = this.hz;
    if (n.startsWith('arrivee')) { const i = +n.slice(7) || 0, m = [55, 59, 62, 65, 67, 71, 74, 79][i % 8]; o('triangle', h(m), t, 0.9, 0.35); o('square', h(m + 12), t, 0.25, 0.08, { lp: 3000 }); if (i === 7) [55, 59, 62, 65, 67, 71, 74, 79].forEach((x, k) => o('triangle', h(x), t + 0.35 + k * 0.02, 1.6, 0.14)); return; }
    if (n.startsWith('miaou')) { const i = +n.slice(5) || 0, f = [520, 410, 640, 460, 700, 560, 360, 600][i % 8], d = [0.5, 0.65, 0.34, 0.55, 0.3, 0.45, 0.75, 0.4][i % 8]; o('sawtooth', f * 0.8, t, 0.09, 0.1, { f1: f * 1.15, lp: 2200 }); o(i % 2 ? 'square' : 'sawtooth', f * 1.1, t + 0.08, d, i % 2 ? 0.1 : 0.14, { f1: f * 0.72, lp: 2400, lp1: 900, a: 0.05, vib: 20 + i * 8 }); return; }
    switch (n) {
      case 'clic': o('square', 900, t, 0.04, 0.12, { f1: 500 }); break;
      case 'toc': o('sine', 240, t, 0.12, 0.6, { f1: 70 }); b(t, 0.05, 0.25, { type: 'bandpass', f: 1200 }); o('square', 660, t + 0.02, 0.08, 0.1, { f1: 990 }); break;
      case 'casque': o('square', 1300, t, 0.14, 0.14, { f1: 1200 }); o('square', 1870, t, 0.18, 0.1); break;
      case 'or': case 'piece': o('square', h(n === 'or' ? 83 : 79), t, 0.08, 0.14); o('square', h(n === 'or' ? 88 : 84), t + 0.07, 0.3, 0.14); if (n === 'or') o('square', h(95), t + 0.15, 0.4, 0.1); break;
      case 'rate': o('sawtooth', 160, t, 0.28, 0.22, { f1: 70, lp: 900 }); break;
      case 'faux': o('sawtooth', 196, t, 0.16, 0.2, { lp: 1200 }); o('sawtooth', 185, t + 0.15, 0.3, 0.22, { lp: 1000 }); break;
      case 'juste': [76, 80, 83].forEach((m, i) => o('square', h(m), t + i * 0.07, 0.18, 0.12)); break;
      case 'gong': o('triangle', 523, t, 1.1, 0.12); o('triangle', 698, t, 0.8, 0.07); o('sine', 98, t, 2.4, 0.5); o('sine', 147, t, 1.9, 0.25); o('triangle', 233, t, 1.4, 0.16); b(t, 1.2, 0.14, { type: 'bandpass', f: 700, f1: 200 }); break;
      case 'echange': o('sine', 400, t, 0.18, 0.25, { f1: 900 }); o('sine', 900, t + 0.18, 0.2, 0.25, { f1: 400 }); break;
      case 'saut': o('sine', 300, t, 0.2, 0.3, { f1: 760 }); break;
      case 'lance': o('sine', 420, t, 0.34, 0.22, { f1: 880 }); b(t, 0.3, 0.07, { type: 'bandpass', f: 900, f1: 2400 }); break;
      case 'pose': o('sine', 180, t, 0.1, 0.4, { f1: 90 }); o('triangle', 620, t, 0.06, 0.22, { f1: 380 }); break;
      case 'boum': b(t, 0.9, 0.8, { type: 'lowpass', f: 2400, f1: 90 }); o('sine', 110, t, 0.7, 0.9, { f1: 28 }); o('square', 60, t, 0.35, 0.25, { f1: 30 }); break;
      case 'meche': b(t, 0.06, 0.05, { f: 5000 }); break;
      case 'tic': o('square', 1100, t, 0.03, 0.1); break;
      case 'bip': o('square', 1760, t, 0.07, 0.13); break;
      case 'alarme': for (let i = 0; i < 4; i++) o('square', i % 2 ? 740 : 988, t + i * 0.11, 0.1, 0.2); break;
      case 'eclair': b(t, 0.22, 0.4, { type: 'bandpass', f: 3000, f1: 600, q: 2 }); o('sawtooth', 80, t, 0.2, 0.3, { f1: 900, lp: 3000 }); break;
      case 'coupe': b(t, 0.06, 0.4, { type: 'bandpass', f: 4000, q: 2 }); o('square', 1400, t, 0.05, 0.14, { f1: 300 }); break;
      case 'eau': for (let i = 0; i < 6; i++) o('sine', 500 + Math.random() * 500, t + i * 0.06, 0.07, 0.12, { f1: 900 + Math.random() * 600 }); break;
      case 'bulle': o('sine', 420, t, 0.09, 0.3, { f1: 1300 }); b(t + 0.05, 0.09, 0.15, { type: 'bandpass', f: 900 }); break;
      case 'mouton': o('sawtooth', 430, t, 0.42, 0.14, { f1: 360, lp: 1400, vib: 110 }); break;
      case 'miaou': o('sawtooth', 520, t, 0.5, 0.14, { f1: 380, lp: 2200, lp1: 900, a: 0.08, vib: 20 }); break;
      case 'crepe': b(t, 0.25, 0.2, { type: 'bandpass', f: 500, f1: 1700 }); o('sine', 260, t, 0.25, 0.2, { f1: 620 }); break;
      case 'carte': b(t, 0.07, 0.22, { type: 'bandpass', f: 2600 }); break;
      case 'domino': o('sine', 1250, t, 0.05, 0.35, { f1: 820 }); o('sine', 420, t, 0.07, 0.3); break;
      case 'train': for (let i = 0; i < 4; i++) b(t + i * 0.1, 0.07, 0.34 * (i % 2 ? 0.6 : 1), { type: 'bandpass', f: 800 }); break;
      case 'sifflet': o('square', 740, t, 0.5, 0.08); o('square', 932, t, 0.5, 0.08); break;
      case 'marteau': for (const d of [0, 0.22]) { o('sine', 300, t + d, 0.1, 0.6, { f1: 110 }); b(t + d, 0.05, 0.3, { type: 'bandpass', f: 1500 }); } break;
      case 'reveil': for (let i = 0; i < 6; i++) o('square', i % 2 ? 1568 : 1319, t + i * 0.06, 0.05, 0.06 * v); break;
      case 'choc': o('square', 520, t, 0.05, 0.1, { f1: 200 }); o('sine', 190, t, 0.16, 0.7, { f1: 60 }); b(t, 0.07, 0.3, { type: 'bandpass', f: 900 }); break;
      case 'avale': o('sine', 500, t, 0.7, 0.35, { f1: 40 }); break;
      case 'tir': b(t, 0.14, 0.5, { type: 'lowpass', f: 3500, f1: 300 }); o('square', 300, t, 0.09, 0.2, { f1: 60 }); break;
      case 'klaxon': o('square', 311, t, 0.24, 0.13, { lp: 1800 }); o('square', 392, t, 0.24, 0.13, { lp: 1800 }); break;
      case 'the': for (let i = 0; i < 5; i++) o('sine', 700 + i * 60, t + i * 0.05, 0.05, 0.1, { f1: 900 + i * 90 }); break;
      case 'gorgee': for (let i = 0; i < 3; i++) { o('sine', 220, t + i * 0.16, 0.1, 0.35, { f1: 130 }); o('triangle', 560, t + i * 0.16, 0.08, 0.14, { f1: 420 }); } break;
      case 'renverse': b(t, 0.3, 0.25, { type: 'bandpass', f: 1400, f1: 500 }); o('sine', 1900, t, 0.15, 0.1); break;
      case 'fax': for (let i = 0; i < 9; i++) { b(t + i * 0.13, 0.09, 0.13, { type: 'bandpass', f: 1700 + (i % 3) * 500, q: 5 }); o('square', 1000 + (i % 4) * 160, t + i * 0.13, 0.05, 0.03); } break;
      case 'fanfare': [[67, 0], [67, 0.11], [67, 0.22], [72, 0.33], [71, 0.55], [72, 0.66], [76, 0.77]].forEach(([m, d]) => { for (const e of [0, 4, 7]) o('sawtooth', h(m + e - 12), t + d, 0.2, 0.06, { a: 0.01, lp: 1000, lp1: 3000 }); }); break;
      case 'victoire': [72, 76, 79, 84, 79, 84].forEach((m, i) => { for (const e of [-6, 6]) o('sawtooth', h(m), t + 0.9 + i * 0.12, 0.3, 0.1, { a: 0.01, lp: 1200, lp1: 3500, det: e }); }); break;
      case 'generique': [55, 59, 62, 67].forEach((m, i) => o('sawtooth', h(m), t + i * 0.06, 1.2, 0.1, { lp: 2500 })); break;
      case 'joker': [84, 80, 77, 72].forEach((m, i) => o('triangle', h(m), t + i * 0.08, 0.16, 0.3)); break;
      case 'rideau': b(t, 0.9, 0.14, { type: 'bandpass', f: 400, f1: 1600 }); break;
      case 'huees': for (let i = 0; i < 4; i++) o('sawtooth', 150 + i * 23, t, 0.8, 0.07, { f1: 110 + i * 15, lp: 800, a: 0.1 }); break;
      case 'bravo': for (let i = 0; i < 22; i++) b(t + Math.random() * 0.9, 0.05, 0.3, { type: 'bandpass', f: 1000 + Math.random() * 1200 }); break;
      case 'pouf': b(t, 0.3, 0.2, { type: 'lowpass', f: 900, f1: 200 }); break;
      case 'trouve': [60, 64, 67, 72, 76].forEach((m, i) => o('triangle', h(m), t + i * 0.06, 0.3, 0.22)); break;
      default: o('square', 600, t, 0.05, 0.08);
    }
  }
}

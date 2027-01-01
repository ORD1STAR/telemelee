// Le chef d'orchestre du téléphone et du grand écran : entrées tactiles, pages, effets, son.
import type { Evt, Lang, T3 } from '../shared/types.ts';
import { COULEURS, PAL } from '../shared/colors.ts';
import { META } from '../shared/catalog.ts';
import { Effets, G, type PtrE, type TxtO, type Zone } from './gfx.ts';
import { Net } from './net.ts';
import { partiesDe, Son } from './audio.ts';
import { bruitDeFin, clap } from './clap.ts';
import { Capteurs } from './capteurs.ts';
import { VUES } from './registre.ts';
import { pages } from './pages.ts';
import { telephone } from './telephone.ts';
import { grand } from './grand.ts';
import { dessinePad } from './manettes.ts';

export interface Js { id: string; nom: string; c: number; co: boolean; r: number; v: number; pts: number; jk: number; vole: number; passe: boolean; ch: number; cq: number; da: number; pe: number; bat: number; saute: number }
/** Ce que reçoit la vue d'un mini-jeu. */
export interface Vue { d: number; gt: number; secs: number; reste: number; js: Js[]; S: any; app: App; m: any; lisse: (id: string, x: number, y: number, k?: number) => { x: number; y: number }; moi: Js | undefined; plan: any }
interface Ptr extends PtrE { z: Zone | null; px: number; py: number; h: { t: number; x: number; y: number }[] }

export class App {
  g = new G(); net: Net; son = new Son(); fx = new Effets(); cap = new Capteurs(); page = 'accueil'; pageT = 0; grandEcran = false; w = 0; h = 0; dpr = 1;
  prefs: { nom: string; c: number; lang: Lang; jeton: string; aide: boolean } = { nom: '', c: -1, lang: 'fr', jeton: '', aide: false };
  /** L'adresse à montrer aux autres. Sur un PC ouvert en localhost, c'est celle du réseau local. */
  urlPub = '';
  ptrs = new Map<number, Ptr>(); vues: Record<string, any> = {}; enCharge = ''; memo: any = {}; cleJeu = ''; envoi: Evt[] = []; champs = new Map<string, { el: HTMLInputElement; vu: number }>(); defile = 0; defileMax = 0; menu = ''; local: any = {}; toast: { t: T3; at: number; c?: string } | null = null; phase = ''; veille: any = null; rideauT = -9999; bipS = -1; dernierPret = ''; private tEnvoi = 0; code0 = ''; anonce = '';
  constructor(public url: string, langue?: string) {
    this.net = new Net(url); this.son.horloge = () => this.net.now; const L = (langue ?? (typeof navigator !== 'undefined' ? navigator.language : 'fr')).slice(0, 2);
    try { const p = JSON.parse(localStorage.getItem('tm-prefs') ?? '{}'); Object.assign(this.prefs, { lang: L === 'ar' ? 'ar' : L === 'fr' ? 'fr' : 'en' }, p); } catch { /* mémoire fermée */ }
    if (!this.prefs.jeton) this.prefs.jeton = Array.from(crypto.getRandomValues(new Uint8Array(24)), v => 'abcdefghijkmnpqrstuvwxyz23456789'[v % 32]).join(''); this.garde(); this.g.lang = this.prefs.lang;
    const m = location.pathname.match(/^\/([A-Za-z]{4})$/); if (m) { this.code0 = m[1].toUpperCase(); this.va('entrer'); }
    this.g.calme = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  garde() { try { localStorage.setItem('tm-prefs', JSON.stringify(this.prefs)); } catch { /* mémoire fermée */ } }
  get S() { return this.net.S; }
  get moi(): Js | undefined { return this.S.js?.find((j: Js) => j.id === this.S.moi); }
  /** Un ordinateur, une télé ou une tablette couchée : ouvrir un salon en fait l'écran, quelle que soit la taille de la fenêtre. Un téléphone couché reste un téléphone. */
  get estEcran() { return (typeof matchMedia !== 'undefined' && !!matchMedia('(hover: hover) and (pointer: fine)')?.matches) || (this.w > this.h * 1.15 && this.h / this.dpr >= 500); }
  get hote() { return !!this.S.moi && this.S.hote === this.S.moi; } private etaitHote = false;
  /** Le jeu a été mis à jour pendant que cette page était ouverte : ses anciens fichiers n'existent plus. On recharge, une seule fois par version. */
  private perime(v: string) { const m = typeof document !== 'undefined' && document.querySelector?.('script[src*="/assets/"]')?.getAttribute('src'); if (!m || m === v) return; try { if (sessionStorage.getItem('tm-ver') === v) return; sessionStorage.setItem('tm-ver', v); this.recharge(); } catch { /* privé */ } }
  recharge = () => location.reload();
  joueur(id: string): Js | undefined { return this.S.js?.find((j: Js) => j.id === id); }
  va(p: string) { this.page = p; this.pageT = this.g.t; this.defile = 0; this.menu = ''; this.local = {}; }
  dis(t: T3, c?: string) { this.toast = { t, at: this.g.t, c }; }
  act(k: string, m: any = {}) { this.net.act(k, m); }
  langue(l: Lang) { this.prefs.lang = l; this.g.lang = l; this.garde(); document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr'; }

  // ───────── salon ─────────
  async cree(ecran: boolean) { this.grandEcran = ecran; this.local.attend = true; const ok = await this.net.entre({ cree: true, ecran, jeton: this.prefs.jeton, nom: this.prefs.nom, c: this.prefs.c, langue: this.prefs.lang }); this.local.attend = false; if (!ok) this.dis(['Le salon ne répond pas. Réessaie.', 'The room isn’t answering. Try again.', 'الصالون لا يستجيب. حاول مجددا.'], PAL.rideau); else this.adresse(); return ok; }
  async rejoins(code: string, ecran = false) {
    this.grandEcran = ecran; this.local.attend = true; const ok = await this.net.entre({ code, ecran, jeton: this.prefs.jeton, nom: this.prefs.nom, c: this.prefs.c, langue: this.prefs.lang }); this.local.attend = false; if (ok) { this.adresse(); return true; }
    this.dis(this.net.statut === 'plein' ? ['Le salon est plein : huit joueurs, pas un de plus.', 'The room is full: eight players, no more.', 'الصالون ممتلئ: ثمانية لاعبين فقط.'] : this.net.statut === 'absent' ? ['Aucun salon avec ce code.', 'No room with that code.', 'لا يوجد صالون بهذا الرمز.'] : ['Pas de connexion. Réessaie.', 'No connection. Try again.', 'لا يوجد اتصال. حاول مجددا.'], PAL.rideau); return false;
  }
  private adresse() { try { history.replaceState(null, '', '/' + this.net.infos.code + (this.grandEcran ? '?ecran=1' : '')); if (!this.garde0) { this.garde0 = true; history.pushState({ tm: 1 }, ''); } sessionStorage.setItem('tm-salon', this.net.infos.code); } catch { /* rien */ } this.reste(); }
  /** Les capteurs ne se demandent qu'une fois, au premier doigt levé dans le salon. */
  private capT = false;
  private garde0 = false; private tRetour = -9999;
  /** Le geste « retour » du téléphone ferme le menu ouvert. Il faut le faire deux fois pour quitter le salon. */
  retourTel() {
    if (!this.net.room) { this.garde0 = false; return; }
    if (this.menu) { this.menu = ''; this.defile = 0; this.local = {}; } else if (performance.now() - this.tRetour < 3000) { this.garde0 = false; this.sort(); return; }
    else { this.tRetour = performance.now(); this.dis(['Encore une fois pour quitter le salon', 'Once more to leave the room', 'مرة أخرى لمغادرة الغرفة']); }
    try { history.pushState({ tm: 1 }, ''); } catch { /* rien */ }
  }
  sort() { this.net.quitte(); this.grandEcran = false; this.va('accueil'); this.son.musique('theme'); try { history.replaceState(null, '', '/'); sessionStorage.removeItem('tm-salon'); } catch { /* rien */ } }
  /** Bloque la mise en veille pendant la partie. */
  private film: HTMLVideoElement | null = null;
  /** Sans HTTPS, pas de verrou de veille. Une petite vidéo muette, cachée derrière le jeu, garde l'écran allumé. */
  private filme() {
    try {
      if (this.film) { void this.film.play()?.catch?.(() => {}); return; } const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 16; if (!x || !(c as any).captureStream) return;
      const v = document.createElement('video'); v.muted = true; (v as any).playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:-1;pointer-events:none'; v.srcObject = (c as any).captureStream(2); document.body.prepend(v);
      let k = 0; setInterval(() => { x.fillStyle = k++ % 2 ? '#1b1030' : '#1b1031'; x.fillRect(0, 0, 16, 16); }, 500); this.film = v; void v.play()?.catch?.(() => {});
    } catch { /* tant pis, l'écran s'éteindra */ }
  }
  async reste() { if (!('wakeLock' in navigator)) this.filme(); try { this.veille = await (navigator as any).wakeLock?.request('screen'); } catch { /* refusé */ } try { const b = await (navigator as any).getBattery?.(); if (b) { const f = () => this.act('moi', { batterie: b.charging ? 1 : b.level }); f(); b.addEventListener('levelchange', f); } } catch { /* absent */ } }
  pleinEcran() { const e: any = document.documentElement; try { if (!document.fullscreenElement) (e.requestFullscreen ?? e.webkitRequestFullscreen)?.call(e)?.then?.(() => { if (!this.grandEcran) (screen as any).orientation?.lock?.('portrait')?.catch?.(() => {}); }).catch(() => {}); } catch { /* refusé */ } }
  cache(oui: boolean) { if (!this.net.room) return; if (oui) { if (this.S.ph === 'jeu' && !this.grandEcran && !this.S.pause) this.act('pause', { cache: true }); } else { this.reste(); this.son.reveille(); if (this.S.pause?.raison === 'cache' && this.S.pause.par === this.S.moi) this.act('pause'); } }

  // ───────── doigts ─────────
  private versLog(z: Zone | null, px: number, py: number) { const m = z?.m; if (!m) return { x: px, y: py }; const d = m.a * m.d - m.b * m.c; const X = px - m.e, Y = py - m.f; return { x: (m.d * X - m.c * Y) / d, y: (m.a * Y - m.b * X) / d }; }
  bas(id: number, px: number, py: number) {
    px *= this.dpr; py *= this.dpr; this.son.reveille(); let z: Zone | null = null; const L = this.zonesVues; for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; if (px >= q.x && px <= q.x + q.w && py >= q.y && py <= q.y + q.h) { z = q; break; } }
    if ((!z || (z.id === 'fond' && !this.defileMax)) && this.S.opts?.famille) { let m = 30 * this.g.k; for (const q of L) { if (q.id === 'fond' || !(q.cb || q.jeu)) continue; const d = Math.hypot(Math.max(q.x - px, 0, px - q.x - q.w), Math.max(q.y - py, 0, py - q.y - q.h)); if (d < m) { m = d; z = q; } } }   // les petits doigts visent à côté
    if (!z) { let b = 26 * this.dpr; for (const q of L) if (q.jeu) { const dx = Math.max(q.x - px, 0, px - q.x - q.w), dy = Math.max(q.y - py, 0, py - q.y - q.h), e = Math.hypot(dx, dy); if (e < b) { b = e; z = q; } } }   // un doigt un peu à côté compte quand même
    const l = this.versLog(z, px, py), t = performance.now(), p: Ptr = { p: id, z, px, py, x: l.x, y: l.y, x0: l.x, y0: l.y, t0: t, t, vx: 0, vy: 0, h: [{ t, x: l.x, y: l.y }] }; this.ptrs.set(id, p);
    if (!z) return; this.g.enfonce.add(z.id); if (z.jeu) this.emet('d', p); else { z.glisse?.(p); if (z.cb) this.son.bruitage('clic'); }
  }
  bouge(id: number, px: number, py: number) { const p = this.ptrs.get(id); if (!p) return; px *= this.dpr; py *= this.dpr; const l = this.versLog(p.z, px, py), t = performance.now(); p.px = px; p.py = py; p.x = l.x; p.y = l.y; p.t = t; p.h.push({ t, x: l.x, y: l.y }); if (p.h.length > 8) p.h.shift();
    if (p.z?.jeu && p.z.gl) { const n = this.zonesVues.find(q => q.gl && px >= q.x && px <= q.x + q.w && py >= q.y && py <= q.y + q.h); if (n && n.id !== p.z.id) { this.emet('u', p); this.g.enfonce.delete(p.z.id); p.z = n; this.g.enfonce.add(n.id); this.emet('d', p); } return; } const z = p.z && this.zonesVues.find(q => q.id === p.z!.id); if (z) { p.z = z; z.glisse?.(p); } if (!p.z || p.z.id === 'fond') { if (this.defileMax > 0) this.defile = Math.max(0, Math.min(this.defileMax, this.defile - (p.y - (p.h.at(-2)?.y ?? p.y)))); } }
  haut(id: number, annule = false) { if (!this.capT && this.net.room && !this.grandEcran) { this.capT = true; if (!('wakeLock' in navigator)) this.filme(); if (!this.cap.actif && !this.cap.refuse) void this.cap.demande(); }
    const p = this.ptrs.get(id); if (!p) return; this.ptrs.delete(id); const z = p.z; if (!z) return; if (![...this.ptrs.values()].some(q => q.z?.id === z.id)) this.g.enfonce.delete(z.id);
    const a = p.h.find(q => performance.now() - q.t < 130) ?? p.h[0], dt = Math.max(16, performance.now() - a.t) / 1000; p.vx = (p.x - a.x) / dt; p.vy = (p.y - a.y) / dt;
    if (z.jeu) { this.emet('u', p); this.vide(); return; } const f = this.zonesVues.find(q => q.id === z.id) ?? z; f.fin?.(p); const mg = (this.S.opts?.famille ? 34 : 14) * this.dpr; if (!annule && f.cb && p.px >= f.x - mg && p.px <= f.x + f.w + mg && p.py >= f.y - mg && p.py <= f.y + f.h + mg) f.cb(p);
  }
  zonesVues: Zone[] = [];
  private emet(e: 'd' | 'u', p: Ptr) { this.envoi.push({ e, id: p.z!.id, p: p.p, x: Math.round(p.x), y: Math.round(p.y), vx: Math.round(p.vx), vy: Math.round(p.vy), t: this.net.now }); if (e === 'd') this.vide(); }
  private vide() { if (this.envoi.length) { this.act('t', { e: this.envoi }); this.envoi = []; } }
  pad(m: any) { this.act('pad', { m: { ...m, t: this.net.now } }); }

  // ───────── photos du groupe ─────────
  private phs = new Map<string, HTMLImageElement>();
  /** L'image d'une photo prêtée, dès qu'elle est arrivée. */
  photo(id: string): HTMLImageElement | null { let i = this.phs.get(id); if (!i) { i = new Image(); i.src = `${this.url}/api/photo/${this.S.code}/${id}`; this.phs.set(id, i); } return i.complete && i.width > 0 ? i : null; }
  /** Choisir une photo : elle est réduite ici, avant de partir. */
  prete() {
    if (this.S.maph) { this.envoiePhoto(null); return; } const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.style.display = 'none'; document.body.appendChild(f); f.addEventListener('cancel', () => f.remove());
    f.onchange = () => { const x = f.files?.[0]; f.remove(); if (!x) return; const u = URL.createObjectURL(x), i = new Image(); i.onload = () => { const k = Math.min(1, 720 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(i.width * k)); c.height = Math.max(1, Math.round(i.height * k)); c.getContext('2d')!.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(b => { if (b) this.envoiePhoto(b); }, 'image/jpeg', 0.8); }; i.onerror = () => { URL.revokeObjectURL(u); this.dis(['Cette image ne s’ouvre pas.', 'That image won’t open.', 'تعذر فتح هذه الصورة.']); }; i.src = u; }; f.click();
  }
  private envoiePhoto(b: Blob | null) { fetch(`${this.url}/api/photo/${this.S.code}`, { method: 'PUT', headers: { 'Content-Type': 'image/jpeg', 'X-Jeton': this.prefs.jeton }, body: b ?? new Blob([], { type: 'image/jpeg' }) }).then(r => r.json()).then(r => this.dis(r?.ok ? (b ? ['Photo prêtée pour ce soir', 'Photo lent for tonight', 'أُعيرت الصورة لهذه الليلة'] : ['Photo retirée', 'Photo removed', 'أُزيلت الصورة']) : ['La photo n’est pas partie.', 'The photo didn’t go through.', 'لم تُرسل الصورة.'], r?.ok ? PAL.sarcelle : PAL.rideau)).catch(() => this.dis(['La photo n’est pas partie.', 'The photo didn’t go through.', 'لم تُرسل الصورة.'], PAL.rideau)); }

  // ───────── champ de texte ─────────
  /** Le texte est dessiné sur le canvas ; un vrai champ transparent par-dessus reçoit le clavier. */
  champ(id: string, x: number, y: number, w: number, h: number, val: string, o: { max?: number; ph?: T3; num?: boolean; code?: boolean; s?: number; cb?: (v: string) => void; ok?: () => void }) {
    const g = this.g; let c = this.champs.get(id); if (!c) { const el = document.createElement('input'); el.className = 'champ'; el.type = 'text'; el.autocomplete = 'off'; el.spellcheck = false; el.setAttribute('autocorrect', 'off'); el.setAttribute('autocapitalize', o.code ? 'characters' : o.num ? 'off' : 'sentences'); el.setAttribute('aria-label', g.L(o.ph ?? ['', '', ''])); if (o.num) el.inputMode = 'numeric'; el.maxLength = o.max ?? 40; el.value = val; document.body.appendChild(el); c = { el, vu: 0 }; this.champs.set(id, c); }
    const el = c.el as any; c.vu = g.t; el.oninput = () => { let v = el.value as string; if (o.num) v = v.replace(/[^\d]/g, ''); if (o.code) v = v.toUpperCase().replace(/[^A-Z]/g, ''); if (v !== el.value) el.value = v; o.cb?.(v); }; el.onkeydown = (e: any) => { if (e.key === 'Enter') { el.blur(); o.ok?.(); } }; if (document.activeElement !== el && el.value !== val) el.value = val;
    const m = g.ctx.getTransform(), sx = (m.a * x + m.e) / this.dpr, sy = (m.d * y + m.f) / this.dpr, k = m.a / this.dpr, st = `left:${sx}px;top:${sy}px;width:${w * k}px;height:${h * k}px;font-size:${Math.max(16, (o.s ?? 20) * k)}px`; if (el._st !== st) { el.style.cssText = st; el._st = st; }
    const act = document.activeElement === el; g.boite(x, y, w, h, '#ffffff', { ombre: '#d8ccb8', n: 4 }); if (act) g.cadreSel(x, y, w, h); g.txt(val || g.L(o.ph ?? ['', '', '']), x + w / 2, y + h / 2, { f: o.code ? 'logo' : 'corps', s: o.s ?? 20, c: val ? PAL.encre : '#a89c8c', m: w - 16, l: 1 });
  }
  focus(id: string) { this.champs.get(id)?.el.focus(); }

  // ───────── une image ─────────
  image(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, dpr: number) {
    const g = this.g; g.dt = Math.min(100, t - g.t); g.t = t; this.w = w; this.h = h; this.dpr = dpr; g.zones = []; this.defileMax = 0; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    for (const f of this.net.fxs.splice(0)) this.effet(f);
    if (this.net.room || (this.net.statut === 'coupe' && this.S.code)) { this.suivi(); if (this.grandEcran) grand(this, ctx, w, h); else telephone(this, ctx, w, h); } else pages(this, ctx, w, h);
    this.parDessus(ctx, w, h); this.zonesVues = g.zones; if (t - this.tEnvoi > 50) { this.tEnvoi = t; this.vide(); }
    for (const [k, c] of this.champs) if (c.vu !== t) { c.el.blur(); c.el.remove(); this.champs.delete(k); }
  }
  private effet(f: any) { if (f.dis) this.dis(f.dis, PAL.plateauC); if (f.s) { if (f.s === 'fanfare' && !(this.S.solo || this.grandEcran || this.S.ecr === 0)) { /* la fanfare part du grand écran */ } this.son.bruitage(f.s.startsWith('fin_') ? bruitDeFin(f.s.slice(4)) : f.s, f.v); } if (f.note) { const [i, n, q] = f.note; this.son.instrument(i, n, q === 'faux'); } if (f.pop || f.eclat || f.flash || f.secousse) this.fx.ajoute(f, this.g.t); if (f.vib) { try { navigator.vibrate?.(f.vib); } catch { /* iPhone */ } if (!f.flash) this.fx.ajoute({ flash: '#ffffff' }, this.g.t); } }
  private suivi() {
    const S = this.S, ph = S.ph; if (S.role && (S.role === 'ecran') !== this.grandEcran) { this.grandEcran = S.role === 'ecran'; if (this.net.infos) this.net.infos.ecran = this.grandEcran; this.adresse(); this.local = {}; this.memo = {}; this.defile = 0; this.rideauT = this.g.t; this.menu = ph === 'salon' && !this.grandEcran && !this.prefs.nom ? 'profil' : ''; }
    if (S.js && this.hote !== this.etaitHote) { this.etaitHote = this.hote; if (this.hote && !S.solo) { this.dis(ph !== 'salon' ? ['Tu es le maître du jeu maintenant.', 'You’re the game master now.', 'أنت مدير اللعبة الآن.'] : ['Tu es le maître du jeu : règle la soirée et lance-la.', 'You’re the game master: set up the evening and start it.', 'أنت مدير اللعبة: اضبط السهرة وابدأها.'], PAL.plateauC); this.son.bruitage('joker'); } } if (ph !== this.phase) { const av = this.phase; this.phase = ph; this.local = {}; this.menu = ph === 'salon' && !this.grandEcran && !this.prefs.nom && !S.solo ? 'profil' : ''; this.defile = 0; this.rideauT = this.g.t; this.memo = {}; if (ph === 'fin') this.fx.confettis(this.g, 120); if (ph === 'podium') this.fx.confettis(this.g, 50); if (av === 'pose' && ph !== 'pose') this.son.bruitage('domino'); this.lecture(); }
    if (S.jid && !this.vues[S.jid] && this.enCharge !== S.jid && VUES[S.jid]) { const id = S.jid; this.enCharge = id; VUES[id]().then(m => { this.vues[id] = m; }).catch(() => { this.enCharge = ''; }); }
    const cle = ph === 'jeu' ? S.jid + S.pt : ''; if (cle !== this.cleJeu) { this.cleJeu = cle; this.memo = {}; this.bipS = -1; }
    if (S.phs) for (const id of S.phs) this.photo(id); if (ph === 'fin' && this.phs.size) this.phs.clear();
    // musique
    if (ph === 'jeu' && S.g) { const n = S.sg?.length ?? 1, m = META[S.jid], i = S.d ?? 0, reste = S.g.secs * 1000 - this.net.gt, fin = reste < 10500 && S.g.secs > 20; const seul = m.mode === 'ecran' ? !(this.grandEcran || S.ecr === 0) : m.mode === 'table' && this.grandEcran; this.son.musique(S.jid, { parties: seul ? [] : m.mode === 'table' && !S.solo ? partiesDe(i, n) : (S.g.mus?.p as any) ?? null, tempo: (S.g.mus?.rate ?? 1) * (S.piment?.id === 'accelere' ? 1.15 : 1), arret: !S.g.mus?.on || !!S.pause || !!S.chute, fin }); const s = Math.ceil(reste / 1000); if (fin && s !== this.bipS && s >= 0 && s <= 10 && !S.pause) { this.bipS = s; if (!seul) this.son.bruitage('bip'); } }
    else if (ph === 'proces' || ph === 'declaration' || ph === 'revelation') this.son.musique('proces', { arret: this.S.ecr > 0 && !this.grandEcran }); else this.son.musique(ph === 'vote' ? 'vote' : 'salon', { arret: S.ecr > 0 && !this.grandEcran });
  }
  private lecture() { const e = typeof document !== 'undefined' && document.getElementById('lecture'); if (!e) return; const g = this.g, S = this.S, m = META[S.jid]; const t = S.ph === 'regle' && m ? g.L(m.nom) + '. ' + g.L(m.regle) : S.tonton ? g.L(S.tonton.t) : ''; if (t && t !== this.anonce) { this.anonce = t; e.textContent = t; } }
  vue(d: number): Vue {
    const S = this.S, m = this.memo; m.L ??= {}; const js = (S.sg ?? []).map((id: string) => this.joueur(id)!).filter(Boolean), gt = this.net.gt;
    return { d, gt, secs: S.g?.secs ?? 0, reste: Math.max(0, (S.g?.secs ?? 0) * 1000 - gt), js, S, app: this, m, moi: this.moi, plan: S.plan, lisse: (id, x, y, k = 14) => { const q = (m.L[id] ??= { x, y }); const a = 1 - Math.exp(-this.g.dt / 1000 * k); if (Math.hypot(x - q.x, y - q.y) > 220) { q.x = x; q.y = y; } q.x += (x - q.x) * a; q.y += (y - q.y) * a; return q; } };
  }
  brouillard() { return this.S.piment?.id === 'brouillard' && this.S.ph === 'jeu' && this.net.gt % 10000 > 7800; }

  // ───────── par-dessus tout ─────────
  private parDessus(ctx: CanvasRenderingContext2D, w: number, h: number) {
    const g = this.g, S = this.S; const pc = this.grandEcran || (w > h && !this.net.room); if (pc) g.cadre(ctx, 0, 0, w, h, 960, 540); else g.cadre(ctx, 0, 0, w, h, 360, 600, true);
    if (this.net.statut === 'coupe' && this.net.room === null && S.code) { g.plein(PAL.encre, 0.75); g.zone('coupe', g.X0, g.Y0, g.XW, g.YH); g.sp('ic_court', g.W / 2, g.H / 2 - 70, { s: 3 }); g.titre(['Connexion perdue', 'Connection lost', 'انقطع الاتصال'], g.W / 2, g.H / 2, 30, { m: g.W - 40, l: 1 }); g.txt(['On te rebranche tout seul…', 'Reconnecting you…', 'نعيد توصيلك…'], g.W / 2, g.H / 2 + 34, { c: PAL.creme, s: 16 }); }
    else if (S.pause && this.net.room) this.pauseUi();
    if (S.ph === 'jeu' && S.chute) clap(this);
    if (this.toast) { const u = g.t - this.toast.at; if (u > 3200) this.toast = null; else { const y = g.Y0 + (u < 200 ? -50 + u / 200 * 84 : 34), m = Math.min(g.W - 30, 420); const t = g.L(this.toast.t), tw = Math.min(m - 20, g.mesure(t, { s: 15 })); g.boite(g.W / 2 - tw / 2 - 12, y - 20, tw + 24, 40, this.toast.c ?? PAL.encre, { trait: PAL.encre }); g.txt(t, g.W / 2, y, { s: 15, c: '#ffffff', m: m - 20, l: 2, lh: 1.1 }); } }
  }
  private pauseUi() {
    const g = this.g, S = this.S, p = this.joueur(S.pause.par), x = g.W / 2, y = g.H / 2; g.plein(PAL.encre, 0.8); g.zone('pause-fond', g.X0, g.Y0, g.XW, g.YH); g.hote('mamie', x, y - 70, { s: 2 });
    g.titre(['Pause', 'Paused', 'استراحة'], x, y - 40, 40); const r = S.pause.raison; g.txt(r === 'bouton' ? [`Demandée par ${p?.nom}`, `Asked by ${p?.nom}`, `بطلب من ${p?.nom}`] : r === 'deco' ? [`${p?.nom} a perdu la connexion. On attend un peu.`, `${p?.nom} lost connection. Hold on a moment.`, `انقطع ${p?.nom}. ننتظر قليلا.`] : [`${p?.nom} a quitté l’écran. Un appel ?`, `${p?.nom} left the screen. A call?`, `غادر ${p?.nom} الشاشة. مكالمة؟`], x, y - 6, { s: 16, c: PAL.creme, m: 300, l: 2 });
    g.bouton('reprendre', x - 130, y + 30, 260, 54, ['Reprendre', 'Resume', 'متابعة'], { c: PAL.sarcelle }, () => this.act('pause'));
    if (this.hote) { g.bouton('finir', x - 130, y + 98, 260, 42, ['Arrêter ce jeu', 'End this game', 'إنهاء هذه اللعبة'], { c: PAL.plateauC, s: 20 }, () => this.act('stop')); } if (!this.grandEcran) g.bouton('partir', x - 130, y + 152, 260, 42, ['Quitter le salon', 'Leave the room', 'مغادرة الصالون'], { c: '#5a5678', s: 20 }, () => this.sort());
  }
  /** Le nom et la couleur du joueur, toujours visibles en haut. */
  bandeau(j: Js | undefined, o: { droite?: string; c?: string; y?: number; pause?: boolean } = {}) {
    if (!j) return; const g = this.g, y = o.y ?? 12, C = COULEURS[j.c]; g.boite(14, y, 332, 40, PAL.encre, { trait: null, n: 4 }); g.pastille(g.rtl ? 326 : 34, y + 20, 12, j.c); g.txt(j.nom, 180, y + 20, { f: 'titre', s: 24, c: C.light, m: 200, l: 1 }); if (this.S.cible === j.id) g.sp('ic_balltrap', g.rtl ? 290 : 66, y + 20, { s: 0.9 });
    if (o.droite) g.txt(o.droite, g.rtl ? 30 : 330, y + 20, { f: 'titre', s: 24, c: o.c ?? PAL.or, al: g.rtl ? 'l' : 'r' });
  }
  nomJoueur(id: string) { return this.joueur(id)?.nom ?? ''; }
  tonton(x: number, y: number, o: { s?: number; large?: number; haut?: boolean } = {}) {
    const g = this.g, T = this.S.tonton; if (!T) return; const u = this.net.now - T.at, s = o.s ?? 1.2, parle = u < 2600, txt = g.L(T.t), L = o.large ?? 250; g.hote(T.h, x, y, { s, parle, antenne: this.S.antenne?.antenne, moustache: this.S.antenne?.moustache });
    if (u < 9000 && txt) { const n = this.g.rtl ? txt.length : Math.min(txt.length, Math.floor(u / 22)), v = txt.slice(0, Math.max(1, n)); const sz = o.s && o.s > 2 ? 22 : g.W === 960 ? 19 : 15, ls = g.coupe(txt, { s: sz }, L - 24).length, hh = ls * sz * 1.25 + 16, w = g.taille('h_' + T.h).w * s, bx = o.haut ? x - L / 2 : x + w / 2 + 12, by = o.haut ? y - g.taille('h_' + T.h).h * s - hh - 14 : y - g.taille('h_' + T.h).h * s * 0.72 - hh / 2; g.boite(bx, by, L, hh, '#ffffff', { ombre: '#e4d8c4' }); if (o.haut) g.poly([x - 8, by + hh, x + 8, by + hh, x, by + hh + 10], '#ffffff'); else g.poly([bx, by + hh / 2 - 7, bx, by + hh / 2 + 7, bx - 11, by + hh / 2 + 3], '#ffffff'); g.txt(v, bx + L / 2, by + hh / 2, { s: sz, c: PAL.encre, m: L - 24 }); }
  }
  chrono(x: number, y: number, ms: number) { const g = this.g, s = Math.ceil(ms / 1000); if (s > 10) { g.txt(String(s), x, y, { f: 'titre', s: 30, c: PAL.creme, o: PAL.encre }); return; } g.hote('bip', x - 26, y + 24, { s: 0.8, parle: true }); g.txt(String(Math.max(0, s)), x + 22, y, { f: 'logo', s: 22, c: PAL.or, o: PAL.rideau }); }
}
export type { TxtO };

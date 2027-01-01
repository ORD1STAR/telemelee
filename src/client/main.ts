// Point d'entrée. Phaser tient la boucle, la taille et la texture ; l'App dessine dans son canvas à chaque image.
import Phaser from 'phaser';
import '@fontsource/press-start-2p/latin-400.css';
import '@fontsource/press-start-2p/latin-ext-400.css';
import '@fontsource/jersey-15/latin-400.css';
import '@fontsource/jersey-15/latin-ext-400.css';
import '@fontsource/rubik/latin-500.css';
import '@fontsource/rubik/latin-600.css';
import '@fontsource/rubik/latin-ext-600.css';
import '@fontsource/rubik/arabic-500.css';
import '@fontsource/rubik/arabic-600.css';
import '@fontsource/handjet/arabic-700.css';
import { App } from './app.ts';

const a = new App(location.origin), dpr = () => Math.min(nets[net], window.devicePixelRatio || 1);
/** Un téléphone qui peine dessine moins fin : on perd des détails, jamais la fluidité. */
const nets = [3, 2, 1.5, 1]; let net = 0, avant = 0; const ecarts: number[] = []; try { net = Math.min(3, Math.max(0, +(sessionStorage.getItem('tm-net') ?? 0) || 0)); } catch { /* privé */ }
let dernier = 0, fige = false;
const mesure = (t: number) => {
  const e = t - avant; avant = t; if (fige || e > 250 || e <= 0) return false; ecarts.push(e); if (ecarts.length < 120) return false;
  const m = ecarts.sort((a, b) => a - b)[72], d = dpr(), n0 = net; ecarts.length = 0;
  // Économie d'énergie : le navigateur bride à 30 images, dessiner moins fin n'y change rien. On remonte d'un cran et on n'y touche plus.
  if (dernier && m > dernier * 0.92) { net = Math.max(0, net - 1); fige = true; }
  else if (m >= 27 && net < 3) { while (net < 3 && dpr() >= d) net++; dernier = m; } else return false;
  try { sessionStorage.setItem('tm-net', String(net)); } catch { /* privé */ } return net !== n0;
};
const taille = () => ({ w: Math.max(1, Math.round(window.innerWidth * dpr())), h: Math.max(1, Math.round(window.innerHeight * dpr())) });
document.documentElement.lang = a.prefs.lang; document.documentElement.dir = a.prefs.lang === 'ar' ? 'rtl' : 'ltr';

if (/^(localhost|127\.|\[::1)/.test(location.hostname)) fetch('/api/reseau').then(r => r.json()).then(r => { if (r.ip) a.urlPub = `${location.protocol}//${r.ip}${location.port ? ':' + location.port : ''}`; }).catch(() => {});

class Scene extends Phaser.Scene {
  preload() { this.load.image('atlas', '/sprites/atlas.png'); this.load.json('atlas', '/sprites/atlas.json'); }
  create() {
    a.g.atlas = this.textures.get('atlas').getSourceImage() as any; a.g.pos = this.cache.json.get('atlas');
    const r = this.game.renderer as Phaser.Renderer.Canvas.CanvasRenderer, ctx = (this.game.canvas.getContext('2d') ?? r.gameContext) as CanvasRenderingContext2D;
    this.game.events.on('postrender', () => { try { a.image(ctx, this.game.canvas.width, this.game.canvas.height, performance.now(), dpr()); if (mesure(performance.now())) this.ajuste(); } catch (e) { if (!(window as any).__err) { (window as any).__err = e; console.error(e); } } });
    this.branche(this.game.canvas); this.reprise();
  }
  /** Multi-touch sans intermédiaire : l'heure du contact compte. */
  private branche(c: HTMLCanvasElement) {
    const on = (t: string, f: (e: PointerEvent) => void) => c.addEventListener(t, e => { f(e as PointerEvent); e.preventDefault(); }, { passive: false });
    on('pointerdown', e => { try { c.setPointerCapture(e.pointerId); } catch { /* ancien navigateur */ } (document.activeElement as HTMLElement | null)?.blur?.(); a.bas(e.pointerId, e.clientX, e.clientY); });
    on('pointermove', e => { const L = (e as any).getCoalescedEvents?.() ?? [e]; for (const q of L.length ? L : [e]) a.bouge(e.pointerId, q.clientX, q.clientY); });
    on('pointerup', e => a.haut(e.pointerId)); on('pointercancel', e => a.haut(e.pointerId, true)); c.addEventListener('touchstart', e => e.preventDefault(), { passive: false }); c.addEventListener('contextmenu', e => e.preventDefault()); c.addEventListener('wheel', e => { a.defile = Math.max(0, Math.min(a.defileMax, a.defile + e.deltaY * 0.5)); }, { passive: true });
    const T: Record<string, string> = { ArrowLeft: 'a', ArrowRight: 'b', ArrowUp: 'a', ArrowDown: 'b', ' ': 'a', Enter: 'b' }; for (const [ev, s] of [['keydown', 'd'], ['keyup', 'u']] as const) addEventListener(ev, e => { const k = T[(e as KeyboardEvent).key]; if (k && a.S.ph === 'jeu' && !(e as KeyboardEvent).repeat && !(document.activeElement instanceof HTMLInputElement)) a.pad({ b: k, e: s }); });
    addEventListener('popstate', () => a.retourTel()); document.addEventListener('visibilitychange', () => a.cache(document.hidden)); addEventListener('resize', () => this.ajuste()); addEventListener('orientationchange', () => setTimeout(() => this.ajuste(), 250)); addEventListener('pagehide', () => a.cache(true));
  }
  private ajuste() { const t = taille(); this.scale.resize(t.w, t.h); const c = this.game.canvas; c.style.width = window.innerWidth + 'px'; c.style.height = window.innerHeight + 'px'; }
  /** Une page rechargée en pleine partie revient à sa place toute seule. */
  private reprise() { this.ajuste(); let avant = ''; try { avant = sessionStorage.getItem('tm-salon') ?? ''; } catch { /* privé */ } if (a.code0 && new URLSearchParams(location.search).get('ecran') === '1') a.rejoins(a.code0, true); else if (a.code0 && a.code0 === avant && a.prefs.nom) a.rejoins(a.code0).then(ok => { if (ok) a.code0 = ''; }); }
}
const polices = Promise.all(["400 20px 'Press Start 2P'", "400 20px 'Jersey 15'", "600 20px Rubik", "500 20px Rubik", "700 20px Handjet"].map(f => document.fonts.load(f, f.includes('Handjet') ? 'تلفاز' : 'Télémêlée').catch(() => {}))); Promise.race([polices, new Promise(r => setTimeout(r, 2500))]).then(() => {
  const t = taille(); new Phaser.Game({ type: Phaser.CANVAS, parent: 'jeu', width: t.w, height: t.h, backgroundColor: '#1b1030', pixelArt: true, banner: false, audio: { noAudio: true }, input: { mouse: false, touch: false, keyboard: false }, scale: { mode: Phaser.Scale.NONE }, scene: Scene });
});

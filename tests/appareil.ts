// De faux téléphones qui font tourner le vrai client : même code, même réseau, vraies images.
// jsdom fournit la page et @napi-rs/canvas le dessin. Ce n'est pas un navigateur : ni son, ni capteurs.
import { JSDOM } from 'jsdom';
import { createCanvas, GlobalFonts, loadImage, type Canvas } from '@napi-rs/canvas';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const dom = new JSDOM('<!doctype html><html><body><div id="lecture"></div></body></html>', { url: 'http://localhost:2567/', pretendToBeVisual: true }), W = dom.window as any;
const vraie = W.document.createElement.bind(W.document); W.document.createElement = (t: string, ...r: any[]) => (t === 'canvas' ? createCanvas(1, 1) : vraie(t, ...r));
for (const k of ['document', 'localStorage', 'sessionStorage', 'location', 'history', 'HTMLInputElement']) Object.defineProperty(globalThis, k, { value: W[k], configurable: true, writable: true });
const F = (p: string, n: string) => GlobalFonts.registerFromPath(`node_modules/@fontsource/${p}`, n);
F('press-start-2p/files/press-start-2p-latin-400-normal.woff2', 'Press Start 2P'); F('press-start-2p/files/press-start-2p-latin-ext-400-normal.woff2', 'Press Start 2P'); F('jersey-15/files/jersey-15-latin-400-normal.woff2', 'Jersey 15'); F('jersey-15/files/jersey-15-latin-ext-400-normal.woff2', 'Jersey 15');
for (const q of ['latin-500', 'latin-600', 'latin-ext-600', 'arabic-500', 'arabic-600']) F(`rubik/files/rubik-${q}-normal.woff2`, 'Rubik'); F('handjet/files/handjet-arabic-700-normal.woff2', 'Handjet');
const atlas = await loadImage(readFileSync('src/client/public/sprites/atlas.png')), pos = JSON.parse(readFileSync('src/client/public/sprites/atlas.json', 'utf8'));
const { App } = await import('../src/client/app.ts');
export type A = InstanceType<typeof App>;
export const dors = (ms: number) => new Promise(r => setTimeout(r, ms));
export const TAILLES = { petit: [320, 568], normal: [390, 844], large: [430, 932], android: [360, 740], tablette: [768, 1024], pc: [1280, 720] } as const;
export class Appareil {
  a: A; cv: Canvas; erreurs: string[] = []; w: number; h: number; dpr: number;
  constructor(public url: string, public nom: string, c: number, langue = 'fr', taille: readonly [number, number] | readonly number[] = TAILLES.normal, dpr = 1) {
    W.localStorage.clear(); this.a = new App(url, langue) as A; this.a.g.atlas = atlas as any; this.a.g.pos = pos; this.a.prefs.nom = nom; this.a.prefs.c = c; this.a.code0 = ''; this.a.page = 'accueil'; [this.w, this.h] = taille as any; this.dpr = dpr; this.cv = createCanvas(this.w * dpr, this.h * dpr);
  }
  image(t = performance.now()) { try { this.a.image(this.cv.getContext('2d') as any, this.cv.width, this.cv.height, t, this.dpr); } catch (e: any) { const m = String(e?.stack ?? e).split('\n').slice(0, 4).join(' | '); if (!this.erreurs.includes(m)) { this.erreurs.push(m); console.error('IMAGE', this.nom, this.a.S.ph, this.a.S.jid, m); } } }
  photo(f: string) { this.image(); mkdirSync(f.slice(0, f.lastIndexOf('/')), { recursive: true }); writeFileSync(f, this.cv.toBuffer('image/png')); }
  /** Appuie au milieu d'une zone dessinée, comme un doigt. */
  doigt(id: string | RegExp, p = 1, ms = 30): boolean { const z = this.zone(id); if (!z) return false; const x = (z.x + z.w / 2) / this.dpr, y = (z.y + z.h / 2) / this.dpr; this.a.bas(p, x, y); if (ms >= 0) setTimeout(() => this.a.haut(p), ms); return true; }
  zone(id: string | RegExp) { return this.a.zonesVues.slice().reverse().find(z => (typeof id === 'string' ? z.id === id : id.test(z.id))); }
}
/** Le robot joue à la place d'une personne : il touche ce que la personne verrait. */
export { createCanvas, loadImage };
/** Assemble plusieurs écrans sur une seule planche. */
export function planche(f: string, L: Appareil[], h = 620, rend = true) { if (rend) L.forEach(x => x.image()); const ws = L.map(x => Math.round(x.cv.width * h / x.cv.height)), cv = createCanvas(ws.reduce((a, b) => a + b + 10, 10), h + 20), q = cv.getContext('2d'); q.fillStyle = '#444'; q.fillRect(0, 0, cv.width, cv.height); let x = 10; L.forEach((z, i) => { q.drawImage(z.cv, x, 10, ws[i], h); x += ws[i] + 10; }); mkdirSync(f.slice(0, f.lastIndexOf('/')), { recursive: true }); writeFileSync(f, cv.toBuffer('image/png')); }

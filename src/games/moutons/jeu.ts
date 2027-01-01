import { Jeu, type Env } from '../../server/jeu.ts';
import type { Evt } from '../../shared/types.ts';
interface M { id: number; d: number; x: number; y: number; vx: number; vy: number; noir: boolean; saut: number; dx: number; dy: number }
/** Réglé sur des centaines de parties : les sièges du milieu et du bord finissent à égalité. */
const K = (n: number) => (n === 3 ? 1.2 : 0.9);
/** Les moutons : ils fuient le doigt, et passent d'un téléphone à l'autre. */
export class MoutonsJeu extends Jeu {
  M: M[] = []; bip = 0;
  constructor(e: Env) { super('moutons', e); for (let i = 0; i < this.n * 3 + 1; i++) this.M.push({ id: i, d: i % this.n, x: this.rng.r(80, 280), y: this.rng.r(160, 540), vx: 0, vy: 0, noir: i === this.n * 3, saut: 0, dx: 0, dy: 0 }); }
  debut() {}
  compte() { const s = Array(this.n).fill(0); for (const m of this.M) s[m.d] += m.noir ? -2 : 1; return s; }
  tick(dt: number) {
    if (this.gt >= this.secs * 1000) { this.score = this.compte(); this.fx('tous', { s: 'sifflet' }); return this.fin(); } const s = dt / 1000;
    for (const m of this.M) { if (this.gt < m.saut) continue; const k = Math.exp(-1.7 * s); m.vx *= k; m.vy *= k; if (Math.hypot(m.vx, m.vy) < 24 && this.rng.b(0.012)) { const a = this.rng.r(0, 6.28); m.vx += Math.cos(a) * 46; m.vy += Math.sin(a) * 46; } for (const o of this.M) if (o !== m && o.d === m.d) { const dx = m.x - o.x, dy = m.y - o.y, q = Math.hypot(dx, dy) || 1; if (q < 46) { m.vx += dx / q * 90 * s * 3; m.vy += dy / q * 90 * s * 3; } } m.x += m.vx * s; m.y += m.vy * s; if (m.x < 34 || m.x > 326 || m.y < 96 || m.y > 606) this.bord(m); }
  }
  /** Un enclos entouré de voisins se ferait piller : une partie de ses moutons blancs bute sur la barrière, selon le nombre de voisins en trop. */
  retenu(m: M) { if (m.noir) return false; const N = this.plan.voisins.map(v => v.length), mi = Math.min(...N); return this.rng.f() < K(this.n) * (1 - mi / N[m.d]); }
  /** Au bord : un voisin en face, et le mouton bondit. Sinon il rebondit. */
  bord(m: M) {
    const p = this.plan.places[m.d], r = p.rot ? -1 : 1, hx = m.x < 34 ? -1 : m.x > 326 ? 1 : 0, hy = hx ? 0 : m.y < 96 ? -1 : 1, tx = hx * r, ty = hy * r, v = this.plan.voisins[m.d].filter(v => (tx ? v.dir === (tx > 0 ? 'E' : 'O') : v.dir === (ty > 0 ? 'S' : 'N')) && !this.hors[v.d]); const e = Math.hypot(m.vx, m.vy);
    if (v.length && e > 55 && !this.retenu(m)) { const X = p.x + (m.x - 180) * r, z = v.sort((a, b) => Math.abs(this.plan.places[a.d].x - X) - Math.abs(this.plan.places[b.d].x - X))[0], q = this.plan.places[z.d], rr = q.rot ? -1 : 1, tvx = m.vx * r, tvy = m.vy * r; const ly = m.y * 1; this.fx(m.d, { s: 'mouton' }); m.d = z.d; m.vx = tvx * rr; m.vy = tvy * rr; if (tx) { m.x = tx * rr > 0 ? 50 : 310; m.y = r === rr ? ly : 640 - ly + 62; } else { m.x = Math.max(60, Math.min(300, 180 + (X - q.x) * rr)); m.y = ty * rr > 0 ? 112 : 590; } m.saut = this.gt + 260; m.dx = -Math.sign(m.vx) * (tx ? 1 : 0); m.dy = -Math.sign(m.vy) * (tx ? 0 : 1); this.fx(m.d, { s: 'saut' }); return; }
    if (hx) { m.vx = -hx * Math.abs(m.vx) * 0.6; m.x = hx < 0 ? 34 : 326; } else { m.vy = -hy * Math.abs(m.vy) * 0.6; m.y = hy < 0 ? 96 : 606; }
  }
  touche(d: number, e: Evt) { if (e.e !== 'd' || e.id !== 'pre') return; let n = 0; for (const m of this.M) { if (m.d !== d || this.gt < m.saut) continue; const dx = m.x - e.x, dy = m.y - e.y, q = Math.hypot(dx, dy); if (q < 130) { const f = (1 - q / 150) * 620 + 90, a = q < 8 ? this.rng.r(0, 6.28) : Math.atan2(dy, dx); m.vx = Math.cos(a) * f; m.vy = Math.sin(a) * f; n++; } } this.fx(d, { s: n ? 'mouton' : 'pose', eclat: { x: e.x, y: e.y, c: '#c4f58a', n: 5 } }); }
  vue(d: number) { return { n: this.compte()[d], M: this.M.filter(m => m.d === d).map(m => [m.id, Math.round(m.x), Math.round(m.y), m.vx > 8 ? 1 : m.vx < -8 ? -1 : 0, m.noir ? 1 : 0, this.gt < m.saut ? Math.round(m.saut) : 0, m.dx, m.dy, Math.hypot(m.vx, m.vy) > 60 ? 1 : 0]) }; }
  robot(i: number) { if (!this.rng.b(0.3)) return; const V = this.plan.voisins[i].filter(v => !this.hors[v.d]); const noir = this.M.find(m => m.noir && m.d === i); const c = noir ?? (V.length ? this.rng.pick(this.M.filter(m => !m.noir && V.some(v => v.d === m.d)).concat([])) : undefined); if (!c) return; const v = noir ? (V.length ? this.rng.pick(V) : null) : V.find(v => v.d === c.d); if (!v) return; const P = this.plan.places[c.d], r = P.rot ? -1 : 1, a = noir ? v.a : v.a + Math.PI; const X = c.x - Math.cos(a) * r * 40, Y = c.y - Math.sin(a) * r * 40; this.touche(c.d, { e: 'd', id: 'pre', p: 0, x: X, y: Y, t: this.gt }); }
}

// Hasard reproductible : le défi du jour donne les mêmes jeux à tout le monde.
export class Rng {
  private s: number;
  constructor(seed: number | string = Math.floor(Math.random() * 2 ** 31)) {
    let h = 2166136261; for (const c of String(seed)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    this.s = h >>> 0;
  }
  f(): number { this.s = (this.s + 0x6d2b79f5) >>> 0; let t = this.s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  r(a: number, b: number) { return a + this.f() * (b - a); }
  i(n: number) { return Math.floor(this.f() * n); }
  b(p = 0.5) { return this.f() < p; }
  pick<T>(a: readonly T[]): T { return a[this.i(a.length)]; }
  shuffle<T>(a: readonly T[]): T[] { const o = a.slice(); for (let i = o.length - 1; i > 0; i--) { const j = this.i(i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; }
  sample<T>(a: readonly T[], n: number): T[] { return this.shuffle(a).slice(0, n); }
}
